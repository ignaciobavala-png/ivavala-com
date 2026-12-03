// Portal de clientes en /clientes.
//
//   GET  /clientes                    login, o la lista de proyectos
//   POST /clientes/ingresar           pide el link magico por mail
//   GET  /clientes/entrar?t=          pantalla con boton (no entra solo)
//   POST /clientes/entrar             canjea el link y abre la sesion
//   POST /clientes/salir
//   GET  /clientes/p/<id>             el proyecto: etapas, material, hilo
//   POST /clientes/p/<id>/aprobar     cliente: aprueba la etapa actual
//   POST /clientes/p/<id>/cambios     cliente: pide cambios en la etapa actual
//   POST /clientes/p/<id>/mensaje
//   POST /clientes/p/<id>/archivos    multipart, campo files (varios) + item
//   GET  /clientes/archivo/<id>       descarga (siempre como adjunto)
//   POST /clientes/archivo/<id>/borrar
//   GET  /clientes/admin              mis proyectos + alta
//   POST /clientes/admin/proyectos    alta de proyecto (queda en borrador)
//   POST /clientes/p/<id>/invitar     admin: manda la invitacion y arranca
//   POST /clientes/p/<id>/etapa       admin: terminar | pausar | reanudar |
//                                     reenviar | aprobar | plazo
//
// Sin RLS: cada consulta de un cliente pasa por cargarProyecto(), que filtra
// por client_id. Los ids que manda el navegador nunca deciden de quien es algo.

import { STAGES, PAQUETES, DIAS_CAMBIOS, checklistOf, turno } from "./paquetes.mjs";
import { hoyAR, sumarHabiles, habilesEntre, esFecha, corta } from "./fechas.mjs";
import * as R from "./render.mjs";

const BASE = "/clientes";
const COOKIE = "ivv_portal";
const SESSION_DAYS = 30;
const LOGIN_TTL = 30 * 60; // link de ingreso: 30 minutos
const INVITE_TTL = 7 * 24 * 60 * 60; // link de la invitacion: 7 dias
const MAX_FILE = 25 * 1024 * 1024;
const MAX_BODY = 95 * 1024 * 1024; // el Worker acepta hasta 100 MB por pedido
const MAX_FILES = 10;
const MAX_MSG = 4000;

// Por extension: el mime que declara el navegador no se usa para nada. Todo
// se descarga como adjunto con CSP sandbox, asi que un SVG o HTML con script
// no corre en ivavala.com aunque se cuele.
const EXT = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif",
  avif: "image/avif", heic: "image/heic", svg: "image/svg+xml", pdf: "application/pdf",
  ai: "application/postscript", eps: "application/postscript", psd: "image/vnd.adobe.photoshop",
  doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  odt: "application/vnd.oasis.opendocument.text", ods: "application/vnd.oasis.opendocument.spreadsheet",
  csv: "text/csv", txt: "text/plain", zip: "application/zip", mp4: "video/mp4", mov: "video/quicktime",
  ttf: "font/ttf", otf: "font/otf", woff: "font/woff", woff2: "font/woff2", fig: "application/octet-stream",
};

export const isPortalPath = (p) => p === BASE || p.startsWith(BASE + "/");

// ── utilidades ───────────────────────────────────────────────────────────

const enc = new TextEncoder();

async function sha256(s) {
  const buf = new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken(bytes = 32) {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  let bin = "";
  for (const x of b) bin += String.fromCharCode(x);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// Ids de proyecto cortos para la URL, sin caracteres que se confundan.
function shortId(n = 10) {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(n));
  return [...b].map((x) => abc[x % abc.length]).join("");
}

const now = () => Math.floor(Date.now() / 1000);

const HTML_HEADERS = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow",
  "referrer-policy": "same-origin",
  "content-security-policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; script-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
};

const page = (body, status = 200, extra = {}) =>
  new Response(body, { status, headers: { ...HTML_HEADERS, ...extra } });

const redirect = (loc, extra = {}) =>
  new Response(null, { status: 303, headers: { location: loc, "cache-control": "no-store", ...extra } });

function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return part.slice(i + 1);
  }
  return "";
}

function sessionCookie(url, value, maxAge) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

// CSRF: SameSite=Lax deja pasar un POST de formulario desde otro sitio en
// algunos navegadores viejos; el Origin no se puede falsificar desde el navegador.
function sameOrigin(request, url) {
  const o = request.headers.get("origin");
  if (o) return o === url.origin;
  return request.headers.get("sec-fetch-site") === "same-origin";
}

const adminEmails = (env, DEST) =>
  String(env.PORTAL_ADMINS || DEST).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

// ── sesion ───────────────────────────────────────────────────────────────

async function currentUser(request, db, env, deps) {
  const tok = readCookie(request, COOKIE);
  if (!tok) return null;
  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.name FROM portal_sessions s JOIN portal_users u ON u.id = s.user_id
       WHERE s.hash = ? AND s.expires_at > ?`
    )
    .bind(await sha256(tok), now())
    .first();
  if (!row) return null;
  row.admin = adminEmails(env, deps.DEST).includes(row.email.toLowerCase());
  return row;
}

async function emitirToken(db, userId, ttl) {
  const tok = randomToken();
  await db
    .prepare("INSERT INTO portal_tokens (hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(tok), userId, now() + ttl)
    .run();
  return tok;
}

function limpiar(db, ctx) {
  if (!ctx || Math.random() > 0.05) return;
  const t = now();
  ctx.waitUntil(
    db.batch([
      db.prepare("DELETE FROM portal_tokens WHERE expires_at < ?").bind(t - 86400),
      db.prepare("DELETE FROM portal_sessions WHERE expires_at < ?").bind(t),
    ]).catch(() => {})
  );
}

// ── proyectos y etapas ───────────────────────────────────────────────────

async function cargarProyecto(db, id, user) {
  const p = await db
    .prepare(
      `SELECT p.*, u.name AS client_name, u.email AS client_email
       FROM portal_projects p JOIN portal_users u ON u.id = p.client_id WHERE p.id = ?`
    )
    .bind(id)
    .first();
  if (!p) return null;
  if (user.admin) return p;
  if (p.client_id !== user.id || p.status === "borrador") return null;
  return p;
}

const etapasDe = async (db, pid) =>
  (await db.prepare("SELECT * FROM portal_stages WHERE project_id = ? ORDER BY pos").bind(pid).all()).results;

const actual = (stages) => stages.find((s) => s.status !== "hecho") || null;

const arrancar = (db, pid, stage, today) =>
  db
    .prepare(
      `UPDATE portal_stages SET status = 'en_curso', started_at = ?, due_at = ?, paused_at = NULL, pause_reason = NULL
       WHERE project_id = ? AND pos = ?`
    )
    .bind(today, sumarHabiles(today, stage.days), pid, stage.pos);

const sistema = (db, pid, userId, body) =>
  db.prepare("INSERT INTO portal_messages (project_id, user_id, kind, body) VALUES (?, ?, 'sistema', ?)").bind(pid, userId, body);

// Cierra la etapa `stage` (si sigue en uno de `from`) y arranca la siguiente.
// El UPDATE condicionado al estado evita que un doble clic apruebe dos veces.
async function cerrarEtapa(db, project, stages, stage, from, userId, nota) {
  const today = hoyAR();
  const res = await db
    .prepare(
      `UPDATE portal_stages SET status = 'hecho', done_at = ?, paused_at = NULL
       WHERE project_id = ? AND pos = ? AND status IN (${from.map(() => "?").join(",")})`
    )
    .bind(today, project.id, stage.pos, ...from)
    .run();
  if (!res.meta.changes) return null;
  const next = stages.find((s) => s.pos > stage.pos) || null;
  const ops = [sistema(db, project.id, userId, nota)];
  if (next) ops.push(arrancar(db, project.id, next, today));
  else ops.push(db.prepare("UPDATE portal_projects SET status = 'entregado' WHERE id = ?").bind(project.id));
  await db.batch(ops);
  return { next };
}

// ── mails ────────────────────────────────────────────────────────────────

function avisarCliente(deps, ctx, project, subject, lines) {
  ctx.waitUntil(
    deps
      .enviarResend({ to: project.client_email, subject, text: [...lines, "", "Ignacio Vavala", "https://ivavala.com"].join("\n"), replyTo: deps.DEST })
      .catch((e) => console.error("portal mail cliente", e))
  );
}

function avisarme(deps, ctx, subject, lines) {
  ctx.waitUntil(
    deps.notifyMe({ subject: `[Portal] ${subject}`, body: lines.join("\n"), from: "Portal ivavala.com" }).catch((e) => console.error("portal mail mio", e))
  );
}

// ── rutas ────────────────────────────────────────────────────────────────

export async function handlePortal(request, env, ctx, deps) {
  const url = new URL(request.url);
  const db = env.portafolio_db;
  if (!db) return page(R.mensaje("Portal no disponible", "Probá de nuevo en un rato."), 503);
  const path = url.pathname.replace(/\/+$/, "") || BASE;
  const method = request.method;

  if (method === "POST" && !sameOrigin(request, url)) return page(R.mensaje("Pedido rechazado", "Volvé a abrir el portal e intentá de nuevo."), 403);
  if (method !== "GET" && method !== "HEAD" && method !== "POST") return page("", 405);
  limpiar(db, ctx);

  // Rutas sin sesion
  if (path === `${BASE}/ingresar` && method === "POST") return ingresar(request, env, ctx, deps, db, url);
  if (path === `${BASE}/entrar`) return entrar(request, db, url);

  const user = await currentUser(request, db, env, deps);

  if (path === `${BASE}/salir` && method === "POST") {
    const tok = readCookie(request, COOKIE);
    if (tok) await db.prepare("DELETE FROM portal_sessions WHERE hash = ?").bind(await sha256(tok)).run();
    return redirect(BASE, { "set-cookie": sessionCookie(url, "", 0) });
  }

  if (!user) {
    if (method !== "GET") return redirect(BASE);
    return page(R.login({ estado: url.searchParams.get("e") }));
  }

  if (path === BASE) {
    if (user.admin) return redirect(`${BASE}/admin`);
    const rows = (
      await db.prepare("SELECT * FROM portal_projects WHERE client_id = ? AND status != 'borrador' ORDER BY created_at DESC").bind(user.id).all()
    ).results;
    if (rows.length === 1) return redirect(`${BASE}/p/${rows[0].id}`);
    const list = await Promise.all(rows.map(async (p) => ({ ...p, stages: await etapasDe(db, p.id) })));
    return page(R.misProyectos(user, list));
  }

  if (path === `${BASE}/admin` || path.startsWith(`${BASE}/admin/`)) {
    if (!user.admin) return page(R.mensaje("No encontrado", ""), 404);
    if (path === `${BASE}/admin` && method === "GET") return adminHome(db, user, url);
    if (path === `${BASE}/admin/proyectos` && method === "POST") return crearProyecto(request, db, user);
    return page(R.mensaje("No encontrado", ""), 404);
  }

  let m = path.match(/^\/clientes\/p\/([a-z0-9]{6,20})(?:\/([a-z]+))?$/);
  if (m) {
    const project = await cargarProyecto(db, m[1], user);
    if (!project) return page(R.mensaje("No encontrado", "Este proyecto no existe o no es tuyo."), 404);
    const action = m[2] || "";
    if (!action && method === "GET") return verProyecto(db, project, user, url);
    if (method !== "POST") return page("", 405);
    if (project.status === "entregado" && action !== "mensaje" && action !== "archivos") return redirect(`${BASE}/p/${project.id}`);
    switch (action) {
      case "aprobar": return aprobar(db, ctx, deps, project, user);
      case "cambios": return pedirCambios(request, db, ctx, deps, project, user);
      case "mensaje": return mensaje(request, db, ctx, deps, project, user);
      case "archivos": return subir(request, env, db, ctx, deps, project, user);
      case "invitar": return user.admin ? invitar(db, ctx, deps, project, user, url) : page("", 404);
      case "etapa": return user.admin ? accionEtapa(request, db, ctx, deps, project, user) : page("", 404);
    }
    return page(R.mensaje("No encontrado", ""), 404);
  }

  m = path.match(/^\/clientes\/archivo\/([0-9a-f-]{36})(\/borrar)?$/);
  if (m) {
    const a = await db.prepare("SELECT * FROM portal_assets WHERE id = ?").bind(m[1]).first();
    const project = a && (await cargarProyecto(db, a.project_id, user));
    if (!project) return page(R.mensaje("No encontrado", ""), 404);
    if (m[2]) {
      if (method !== "POST") return page("", 405);
      if (!user.admin && a.uploaded_by !== user.id) return page(R.mensaje("No permitido", "Solo podés borrar los archivos que subiste vos."), 403);
      await db.prepare("DELETE FROM portal_assets WHERE id = ?").bind(a.id).run();
      ctx.waitUntil(env.PORTAL.delete(`p/${a.project_id}/${a.id}`).catch(() => {}));
      return redirect(`${BASE}/p/${a.project_id}#material`);
    }
    return descargar(env, a);
  }

  return page(R.mensaje("No encontrado", ""), 404);
}

// ── ingreso ──────────────────────────────────────────────────────────────

async function ingresar(request, env, ctx, deps, db, url) {
  const form = await request.formData().catch(() => null);
  const email = deps.oneLine(form?.get("email"), 200).toLowerCase();
  if (!deps.isEmail(email)) return redirect(`${BASE}?e=mail`);

  const ip = deps.ipOf(request);
  const r1 = await deps.allowRate(db, ip, "portal_login");
  const r2 = await deps.allowRate(db, "mail:" + email, "portal_mail");
  if (!r1.ok || !r2.ok) return redirect(`${BASE}?e=espera`);

  // La respuesta es la misma exista o no el mail: no se puede usar para
  // averiguar quien es cliente.
  const admins = adminEmails(env, deps.DEST);
  let user = await db.prepare("SELECT * FROM portal_users WHERE email = ?").bind(email).first();
  if (!user && admins.includes(email)) {
    user = await db.prepare("INSERT INTO portal_users (email, name) VALUES (?, 'Ignacio') RETURNING *").bind(email).first();
  }
  let puede = !!user && admins.includes(email);
  if (user && !puede) {
    puede = !!(await db.prepare("SELECT 1 FROM portal_projects WHERE client_id = ? AND status != 'borrador' LIMIT 1").bind(user.id).first());
  }
  if (puede) {
    const tok = await emitirToken(db, user.id, LOGIN_TTL);
    const link = `${url.origin}${BASE}/entrar?t=${tok}`;
    ctx.waitUntil(
      deps
        .enviarResend({
          to: email,
          subject: "Tu link para entrar al portal de ivavala.com",
          text: [
            `Hola ${user.name},`,
            "",
            "Entrá a tu portal con este link (vale 30 minutos y sirve una sola vez):",
            link,
            "",
            "Si no lo pediste vos, ignorá este mail.",
            "",
            "Ignacio Vavala",
          ].join("\n"),
          replyTo: deps.DEST,
        })
        .catch((e) => console.error("portal login mail", e))
    );
  }
  return redirect(`${BASE}?e=enviado`);
}

// GET solo muestra un boton: los antivirus y las vistas previas de links abren
// las URLs de los mails solos, y gastarian el link antes que la persona.
async function entrar(request, db, url) {
  if (request.method === "GET") {
    const t = url.searchParams.get("t") || "";
    if (!/^[A-Za-z0-9_-]{20,100}$/.test(t)) return page(R.mensaje("Link inválido", "Pedí uno nuevo desde el portal."), 400);
    return page(R.entrar(t));
  }
  const form = await request.formData().catch(() => null);
  const t = String(form?.get("t") || "");
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(t)) return redirect(`${BASE}?e=vencido`);
  const row = await db
    .prepare("UPDATE portal_tokens SET used_at = ? WHERE hash = ? AND used_at IS NULL AND expires_at > ? RETURNING user_id")
    .bind(now(), await sha256(t), now())
    .first();
  if (!row) return redirect(`${BASE}?e=vencido`);
  const sess = randomToken();
  await db
    .prepare("INSERT INTO portal_sessions (hash, user_id, expires_at) VALUES (?, ?, ?)")
    .bind(await sha256(sess), row.user_id, now() + SESSION_DAYS * 86400)
    .run();
  return redirect(BASE, { "set-cookie": sessionCookie(url, sess, SESSION_DAYS * 86400) });
}

// ── vistas ───────────────────────────────────────────────────────────────

async function verProyecto(db, project, user, url) {
  const [stages, assets, messages] = await Promise.all([
    etapasDe(db, project.id),
    db.prepare("SELECT a.*, u.name AS by_name FROM portal_assets a JOIN portal_users u ON u.id = a.uploaded_by WHERE a.project_id = ? ORDER BY a.created_at").bind(project.id).all(),
    db.prepare("SELECT m.*, u.name AS by_name FROM portal_messages m LEFT JOIN portal_users u ON u.id = m.user_id WHERE m.project_id = ? ORDER BY m.id").bind(project.id).all(),
  ]);
  return page(
    R.proyecto({
      user,
      project,
      stages,
      current: actual(stages),
      checklist: checklistOf(project.package),
      assets: assets.results,
      messages: messages.results,
      today: hoyAR(),
      ok: url.searchParams.get("ok"),
    })
  );
}

async function adminHome(db, user, url) {
  const rows = (
    await db
      .prepare(
        `SELECT p.*, u.name AS client_name, u.email AS client_email FROM portal_projects p
         JOIN portal_users u ON u.id = p.client_id ORDER BY (p.status = 'entregado'), p.created_at DESC`
      )
      .all()
  ).results;
  const stages = (await db.prepare("SELECT * FROM portal_stages ORDER BY project_id, pos").all()).results;
  const list = rows.map((p) => {
    const st = stages.filter((s) => s.project_id === p.id);
    return { ...p, stages: st, current: actual(st) };
  });
  return page(R.admin({ user, list, today: hoyAR(), ok: url.searchParams.get("ok") }));
}

// ── acciones del cliente ─────────────────────────────────────────────────

async function aprobar(db, ctx, deps, project, user) {
  const stages = await etapasDe(db, project.id);
  const cur = actual(stages);
  if (!cur || STAGES[cur.key].kind !== "aprobacion" || cur.status !== "en_curso") return redirect(`${BASE}/p/${project.id}`);
  const r = await cerrarEtapa(db, project, stages, cur, ["en_curso"], user.id, `${user.name} aprobó ${STAGES[cur.key].what}.`);
  if (r && !user.admin) {
    avisarme(deps, ctx, `${project.name}: aprobó ${STAGES[cur.key].what}`, [
      `${user.name} aprobó ${STAGES[cur.key].what} de ${project.name}.`,
      r.next ? `Arranca «${STAGES[r.next.key].label}», vence ${corta(sumarHabiles(hoyAR(), r.next.days))}.` : "",
      "",
      `${deps.origin}${BASE}/p/${project.id}`,
    ]);
  }
  return redirect(`${BASE}/p/${project.id}?ok=aprobado`);
}

async function pedirCambios(request, db, ctx, deps, project, user) {
  const form = await request.formData().catch(() => null);
  const body = String(form?.get("body") || "").trim().slice(0, MAX_MSG);
  if (!body) return redirect(`${BASE}/p/${project.id}?ok=vacio`);
  const stages = await etapasDe(db, project.id);
  const cur = actual(stages);
  if (!cur || STAGES[cur.key].kind !== "aprobacion" || cur.status !== "en_curso") return redirect(`${BASE}/p/${project.id}`);
  const today = hoyAR();
  const res = await db
    .prepare("UPDATE portal_stages SET status = 'cambios', due_at = ? WHERE project_id = ? AND pos = ? AND status = 'en_curso'")
    .bind(sumarHabiles(today, DIAS_CAMBIOS), project.id, cur.pos)
    .run();
  if (!res.meta.changes) return redirect(`${BASE}/p/${project.id}`);
  await db.batch([
    sistema(db, project.id, user.id, `${user.name} pidió cambios en ${STAGES[cur.key].what}.`),
    db.prepare("INSERT INTO portal_messages (project_id, user_id, body) VALUES (?, ?, ?)").bind(project.id, user.id, body),
  ]);
  avisarme(deps, ctx, `${project.name}: pide cambios en ${STAGES[cur.key].what}`, [
    `${user.name} pidió cambios en ${STAGES[cur.key].what}:`,
    "",
    body,
    "",
    `Tenés hasta el ${corta(sumarHabiles(today, DIAS_CAMBIOS))}.`,
    `${deps.origin}${BASE}/p/${project.id}`,
  ]);
  return redirect(`${BASE}/p/${project.id}?ok=cambios`);
}

async function mensaje(request, db, ctx, deps, project, user) {
  const form = await request.formData().catch(() => null);
  const body = String(form?.get("body") || "").trim().slice(0, MAX_MSG);
  if (!body) return redirect(`${BASE}/p/${project.id}#hilo`);
  await db.prepare("INSERT INTO portal_messages (project_id, user_id, body) VALUES (?, ?, ?)").bind(project.id, user.id, body).run();
  if (user.admin) {
    if (project.status !== "borrador") {
      avisarCliente(deps, ctx, project, `Mensaje nuevo en ${project.name}`, [
        `Hola ${project.client_name},`,
        "",
        "Te dejé un mensaje en el portal:",
        `${deps.origin}${BASE}/p/${project.id}#hilo`,
      ]);
    }
  } else {
    avisarme(deps, ctx, `${project.name}: mensaje de ${user.name}`, [body, "", `${deps.origin}${BASE}/p/${project.id}#hilo`]);
  }
  return redirect(`${BASE}/p/${project.id}#hilo`);
}

async function subir(request, env, db, ctx, deps, project, user) {
  const back = `${BASE}/p/${project.id}`;
  const len = Number(request.headers.get("content-length") || 0);
  if (len > MAX_BODY) return redirect(`${back}?ok=pesado#material`);
  if (!env.PORTAL) return page(R.mensaje("No se pudo subir", "El almacenamiento no está disponible."), 503);
  const form = await request.formData().catch(() => null);
  if (!form) return redirect(`${back}?ok=error#material`);
  const valid = new Set(checklistOf(project.package).map((i) => i.key));
  const item = String(form.get("item") || "otro");
  if (!valid.has(item)) return redirect(`${back}?ok=error#material`);
  const files = form.getAll("files").filter((f) => f && typeof f === "object" && f.size > 0).slice(0, MAX_FILES);
  if (!files.length) return redirect(`${back}?ok=vacio#material`);

  const ok = [];
  for (const f of files) {
    const name = String(f.name || "archivo").replace(/[\\/\x00-\x1f]/g, "_").slice(-150);
    const ext = (name.match(/\.([A-Za-z0-9]{1,5})$/) || [])[1]?.toLowerCase();
    if (!ext || !EXT[ext] || f.size > MAX_FILE) continue;
    const id = crypto.randomUUID();
    await env.PORTAL.put(`p/${project.id}/${id}`, f.stream(), { httpMetadata: { contentType: EXT[ext] } });
    ok.push({ id, name, size: f.size, type: EXT[ext] });
  }
  const skipped = files.length - ok.length;
  if (!ok.length) return redirect(`${back}?ok=rechazado#material`);

  try {
    await db.batch(
      ok.map((a) =>
        db
          .prepare("INSERT INTO portal_assets (id, project_id, item, name, size, type, uploaded_by) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .bind(a.id, project.id, item, a.name, a.size, a.type, user.id)
      )
    );
  } catch (e) {
    // Sin la fila el archivo queda huerfano en R2: se borra.
    await Promise.all(ok.map((a) => env.PORTAL.delete(`p/${project.id}/${a.id}`).catch(() => {})));
    throw e;
  }

  const label = checklistOf(project.package).find((i) => i.key === item)?.label || item;
  if (user.admin) {
    if (project.status !== "borrador") {
      avisarCliente(deps, ctx, project, `Archivos nuevos en ${project.name}`, [
        `Hola ${project.client_name},`,
        "",
        `Subí ${ok.length === 1 ? "un archivo" : ok.length + " archivos"} al portal (${label}):`,
        `${deps.origin}${back}#material`,
      ]);
    }
  } else {
    avisarme(deps, ctx, `${project.name}: ${user.name} subió ${ok.length} archivo(s)`, [
      `${label}:`,
      ...ok.map((a) => `- ${a.name} (${Math.round(a.size / 1024)} KB)`),
      "",
      `${deps.origin}${back}#material`,
    ]);
  }
  return redirect(`${back}?ok=${skipped ? "parcial" : "subido"}#material`);
}

async function descargar(env, a) {
  const obj = env.PORTAL && (await env.PORTAL.get(`p/${a.project_id}/${a.id}`));
  if (!obj) return page(R.mensaje("Archivo no disponible", ""), 404);
  const ascii = a.name.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
  return new Response(obj.body, {
    headers: {
      "content-type": a.type || "application/octet-stream",
      "content-length": String(a.size),
      "content-disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(a.name)}`,
      "x-content-type-options": "nosniff",
      "content-security-policy": "sandbox",
      "cache-control": "private, no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

// ── acciones mias ────────────────────────────────────────────────────────

async function crearProyecto(request, db, user) {
  const form = await request.formData().catch(() => null);
  const name = String(form?.get("name") || "").trim().slice(0, 120);
  const clientName = String(form?.get("client_name") || "").trim().slice(0, 120);
  const email = String(form?.get("email") || "").trim().toLowerCase().slice(0, 200);
  const pkg = String(form?.get("package") || "");
  if (!name || !clientName || !/^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(email) || !PAQUETES[pkg]) {
    return redirect(`${BASE}/admin?ok=faltan`);
  }
  // Si el mail ya existe se respeta el nombre que tenia (puede tener otro proyecto).
  const client =
    (await db.prepare("SELECT * FROM portal_users WHERE email = ?").bind(email).first()) ||
    (await db.prepare("INSERT INTO portal_users (email, name) VALUES (?, ?) RETURNING *").bind(email, clientName).first());
  const id = shortId();
  await db.batch([
    db.prepare("INSERT INTO portal_projects (id, name, package, client_id) VALUES (?, ?, ?, ?)").bind(id, name, pkg, client.id),
    ...PAQUETES[pkg].stages.map(([key, days], pos) =>
      db.prepare("INSERT INTO portal_stages (project_id, pos, key, days) VALUES (?, ?, ?, ?)").bind(id, pos, key, days)
    ),
    sistema(db, id, user.id, `Proyecto creado: ${PAQUETES[pkg].label}.`),
  ]);
  return redirect(`${BASE}/p/${id}?ok=creado`);
}

// La invitacion arranca la primera etapa: el plazo del presupuesto corre
// desde que el cliente puede verlo, no desde que cargue el proyecto.
async function invitar(db, ctx, deps, project, user, url) {
  const stages = await etapasDe(db, project.id);
  if (project.status === "borrador") {
    const today = hoyAR();
    const res = await db
      .prepare("UPDATE portal_projects SET status = 'activo', invited_at = datetime('now') WHERE id = ? AND status = 'borrador'")
      .bind(project.id)
      .run();
    if (res.meta.changes) {
      await db.batch([arrancar(db, project.id, stages[0], today), sistema(db, project.id, user.id, `Ignacio invitó a ${project.client_name} al portal.`)]);
    }
  } else {
    await db.prepare("UPDATE portal_projects SET invited_at = datetime('now') WHERE id = ?").bind(project.id).run();
  }
  const tok = await emitirToken(db, project.client_id, INVITE_TTL);
  avisarCliente(deps, ctx, project, `Tu proyecto ${project.name} en ivavala.com`, [
    `Hola ${project.client_name},`,
    "",
    `Armé un espacio para ${project.name}. Ahí vas a ver en qué etapa estamos, los plazos de cada una, y vas a poder subir tu material y aprobar cada paso.`,
    "",
    "Entrá con este link (vale 7 días; después podés pedir uno nuevo con tu mail):",
    `${url.origin}${BASE}/entrar?t=${tok}`,
  ]);
  return redirect(`${BASE}/p/${project.id}?ok=invitado`);
}

async function accionEtapa(request, db, ctx, deps, project, user) {
  const form = await request.formData().catch(() => null);
  const action = String(form?.get("action") || "");
  const back = `${BASE}/p/${project.id}`;
  const stages = await etapasDe(db, project.id);
  const cur = actual(stages);
  if (!cur || project.status === "borrador") return redirect(back);
  const label = STAGES[cur.key].label;
  const kind = STAGES[cur.key].kind;
  const today = hoyAR();

  if (action === "terminar" && kind === "trabajo") {
    const r = await cerrarEtapa(db, project, stages, cur, ["en_curso", "en_pausa"], user.id, `Terminada: «${label}».`);
    if (r) {
      if (r.next && STAGES[r.next.key].kind === "aprobacion") {
        avisarCliente(deps, ctx, project, `Te toca: ${STAGES[r.next.key].label}`, [
          `Hola ${project.client_name},`,
          "",
          `Terminé «${label}». Ahora te toca revisar y aprobar «${STAGES[r.next.key].label}».`,
          `Tenés hasta el ${corta(sumarHabiles(today, r.next.days))}.`,
          "",
          `${deps.origin}${back}`,
        ]);
      } else if (r.next) {
        avisarCliente(deps, ctx, project, `${project.name}: arrancó ${STAGES[r.next.key].label}`, [
          `Hola ${project.client_name},`,
          "",
          `Terminé «${label}» y arranqué «${STAGES[r.next.key].label}». La fecha estimada es el ${corta(sumarHabiles(today, r.next.days))}.`,
          "",
          `${deps.origin}${back}`,
        ]);
      } else {
        avisarCliente(deps, ctx, project, `${project.name} está publicado`, [
          `Hola ${project.client_name},`,
          "",
          "El proyecto quedó terminado y publicado. El portal sigue abierto para consultas y archivos.",
          "",
          `${deps.origin}${back}`,
        ]);
      }
    }
    return redirect(`${back}?ok=etapa`);
  }

  if (action === "pausar" && kind === "trabajo" && cur.status === "en_curso") {
    const reason = deps.oneLine(form.get("reason"), 200);
    if (!reason) return redirect(`${back}?ok=motivo`);
    await db.batch([
      db.prepare("UPDATE portal_stages SET status = 'en_pausa', paused_at = ?, pause_reason = ? WHERE project_id = ? AND pos = ? AND status = 'en_curso'").bind(today, reason, project.id, cur.pos),
      sistema(db, project.id, user.id, `«${label}» en pausa: ${reason}. El plazo no corre hasta que se resuelva.`),
    ]);
    avisarCliente(deps, ctx, project, `${project.name}: necesito algo de tu parte`, [
      `Hola ${project.client_name},`,
      "",
      `Frené «${label}» hasta tener esto: ${reason}`,
      "Mientras tanto el plazo queda en pausa.",
      "",
      `${deps.origin}${back}`,
    ]);
    return redirect(`${back}?ok=etapa`);
  }

  if (action === "reanudar" && cur.status === "en_pausa") {
    const extra = habilesEntre(cur.paused_at, today);
    const due = sumarHabiles(cur.due_at, extra);
    await db.batch([
      db.prepare("UPDATE portal_stages SET status = 'en_curso', due_at = ?, paused_at = NULL, pause_reason = NULL WHERE project_id = ? AND pos = ? AND status = 'en_pausa'").bind(due, project.id, cur.pos),
      sistema(db, project.id, user.id, `«${label}» sigue. ${extra ? `El plazo se corrió ${extra} día${extra === 1 ? "" : "s"} hábil${extra === 1 ? "" : "es"}: ahora vence el ${corta(due)}.` : "El plazo no cambia."}`),
    ]);
    return redirect(`${back}?ok=etapa`);
  }

  if (action === "reenviar" && kind === "aprobacion" && cur.status === "cambios") {
    await db.batch([
      arrancar(db, project.id, cur, today),
      sistema(db, project.id, user.id, `Cambios hechos: ${STAGES[cur.key].what} vuelve a revisión.`),
    ]);
    avisarCliente(deps, ctx, project, `Te toca: ${label}`, [
      `Hola ${project.client_name},`,
      "",
      `Hice los cambios que pediste. Revisá y aprobá «${label}» cuando puedas (hasta el ${corta(sumarHabiles(today, cur.days))}).`,
      "",
      `${deps.origin}${back}`,
    ]);
    return redirect(`${back}?ok=etapa`);
  }

  // Aprobaciones que llegaron por otro lado (WhatsApp, llamada): quedan
  // registradas a mi nombre, no a nombre del cliente.
  if (action === "aprobar" && kind === "aprobacion") {
    const nota = deps.oneLine(form.get("reason"), 200);
    await cerrarEtapa(db, project, stages, cur, ["en_curso", "cambios"], user.id, `Ignacio registró la aprobación de ${STAGES[cur.key].what}${nota ? ` (${nota})` : ""}.`);
    return redirect(`${back}?ok=etapa`);
  }

  if (action === "plazo") {
    const due = String(form.get("due") || "");
    if (!esFecha(due)) return redirect(`${back}?ok=fecha`);
    const reason = deps.oneLine(form.get("reason"), 200);
    await db.batch([
      db.prepare("UPDATE portal_stages SET due_at = ? WHERE project_id = ? AND pos = ?").bind(due, project.id, cur.pos),
      sistema(db, project.id, user.id, `Nuevo plazo para «${label}»: ${corta(due)}${reason ? ` (${reason})` : ""}.`),
    ]);
    return redirect(`${back}?ok=etapa`);
  }

  return redirect(back);
}
