// HTML del portal. Sin JavaScript: formularios comunes y POST -> redirect.
// Todo lo que escribio una persona (nombres, mensajes, archivos) pasa por esc()
// y se muestra literal, sin cambiarle mayusculas.

import CSS from "./portal.css";
import { STAGES, PAQUETES, turno } from "./paquetes.mjs";
import { corta, cuando, sumarHabiles, habilesEntre } from "./fechas.mjs";

const B = "/clientes";

export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function layout(title, body, user) {
  const top = user
    ? `<header class="top"><a class="brand" href="${B}">IVAVALA<span>/clientes</span></a>
<form method="post" action="${B}/salir"><span class="who">${esc(user.name)}</span><button class="link" type="submit">Salir</button></form></header>`
    : `<header class="top"><a class="brand" href="/">IVAVALA<span>/clientes</span></a></header>`;
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(title)} · IVAVALA</title>
<link rel="icon" href="/favicon.png"><style>${CSS}</style></head>
<body>${top}<main>${body}</main></body></html>`;
}

export const mensaje = (title, text) =>
  layout(title, `<section class="narrow"><h1>${esc(title)}</h1>${text ? `<p class="dim">${esc(text)}</p>` : ""}<p><a href="${B}">Volver al portal</a></p></section>`);

// ── ingreso ──────────────────────────────────────────────────────────────

const LOGIN_ESTADOS = {
  enviado: ["ok", "Si tu mail tiene un proyecto activo, te llegó un link para entrar. Revisá también spam."],
  mail: ["err", "Ese mail no parece válido."],
  espera: ["err", "Demasiados intentos. Esperá unos minutos."],
  vencido: ["err", "El link venció o ya se usó. Pedí uno nuevo."],
};

export function login({ estado }) {
  const e = LOGIN_ESTADOS[estado];
  return layout(
    "Portal de clientes",
    `<section class="narrow">
<p class="kicker">Portal de clientes</p>
<h1>Tu proyecto, etapa por etapa</h1>
<p class="dim">Entrá con el mail con el que trabajamos. Te mando un link, sin contraseñas.</p>
${e ? `<p class="flash ${e[0]}">${esc(e[1])}</p>` : ""}
<form method="post" action="${B}/ingresar" class="stack">
<label>Mail<input type="email" name="email" required autocomplete="email" inputmode="email"></label>
<button type="submit">Enviame el link</button>
</form>
<p class="dim small">El portal es solo para clientes con un proyecto en curso. ¿Querés empezar uno? <a href="/">Escribime desde la web</a>.</p>
</section>`
  );
}

export const entrar = (t) =>
  layout(
    "Entrar",
    `<section class="narrow"><h1>Entrar al portal</h1>
<form method="post" action="${B}/entrar"><input type="hidden" name="t" value="${esc(t)}"><button type="submit">Entrar</button></form></section>`
  );

// ── piezas ───────────────────────────────────────────────────────────────

// Fecha de fin estimada de cada etapa: las hechas tienen la real, la actual su
// plazo (corrido por la pausa si la hay) y las que siguen se encadenan.
function proyectar(stages, today) {
  const out = {};
  let cursor = today;
  for (const s of stages) {
    if (s.status === "hecho") {
      out[s.pos] = s.done_at;
      cursor = s.done_at;
    } else if (s.status === "pendiente") {
      cursor = sumarHabiles(cursor, s.days);
      out[s.pos] = cursor;
    } else {
      let due = s.due_at || sumarHabiles(today, s.days);
      if (s.status === "en_pausa") due = sumarHabiles(due, habilesEntre(s.paused_at, today));
      // Pidieron cambios: mis dias de cambios y despues el plazo de la aprobacion.
      if (s.status === "cambios") due = sumarHabiles(due, s.days);
      if (due < today) due = today;
      out[s.pos] = due;
      cursor = due;
    }
  }
  return out;
}

const STATUS_TXT = {
  pendiente: "Pendiente",
  en_curso: "En curso",
  en_pausa: "En pausa",
  cambios: "Con cambios",
  hecho: "Hecha",
};

function chipTurno(stage, admin) {
  const t = turno(stage);
  if (!t) return "";
  if (t === "cliente") return `<span class="chip you">${admin ? "Turno del cliente" : "Te toca a vos"}</span>`;
  return `<span class="chip me">${admin ? "Te toca a vos" : "Turno de Ignacio"}</span>`;
}

function lineaEtapa(s, current, proj, today, admin) {
  const def = STAGES[s.key];
  const isCur = current && s.pos === current.pos;
  let fecha = "";
  if (s.status === "hecho") fecha = `Terminada ${corta(s.done_at)}`;
  else if (s.status === "en_pausa") fecha = `En pausa desde ${corta(s.paused_at)}: ${esc(s.pause_reason)}`;
  else if (s.status === "cambios") fecha = `Cambios para el ${corta(s.due_at)}`;
  else if (s.status === "en_curso") {
    const late = s.due_at < today;
    fecha = `${def.kind === "aprobacion" ? "Respuesta hasta" : "Vence"} ${corta(s.due_at)}${late ? ` <strong class="late">· vencida</strong>` : ""}`;
  } else fecha = `Estimada ${corta(proj[s.pos])} · ${s.days} día${s.days === 1 ? "" : "s"} hábil${s.days === 1 ? "" : "es"}`;
  return `<li class="stage ${s.status}${isCur ? " current" : ""}">
<span class="n">${String(s.pos + 1).padStart(2, "0")}</span>
<div><p class="sl">${esc(def.label)} ${def.kind === "aprobacion" ? `<span class="tag">aprobación</span>` : ""}</p>
<p class="sd">${fecha}</p>${isCur ? `<p class="about">${esc(def.about)}</p>` : ""}</div>
<span class="st">${isCur ? chipTurno(s, admin) : STATUS_TXT[s.status]}</span>
</li>`;
}

const OK = {
  aprobado: ["ok", "Listo, quedó aprobado."],
  cambios: ["ok", "Recibí tu pedido de cambios. Te aviso cuando estén."],
  subido: ["ok", "Archivos subidos."],
  parcial: ["err", "Se subieron algunos archivos. Los demás eran de un tipo no permitido o pasaban los 25 MB."],
  rechazado: ["err", "No se subió nada: el tipo de archivo no está permitido o pasa los 25 MB."],
  pesado: ["err", "Es demasiado para una sola subida. Probá con menos archivos por vez."],
  vacio: ["err", "No había nada para enviar."],
  error: ["err", "No se pudo procesar. Probá de nuevo."],
  creado: ["ok", "Proyecto creado. Subí el presupuesto y mandá la invitación."],
  invitado: ["ok", "Invitación enviada."],
  etapa: ["ok", "Etapa actualizada."],
  motivo: ["err", "Para pausar hace falta decir qué estás esperando."],
  fecha: ["err", "Fecha inválida."],
  faltan: ["err", "Faltan datos o el mail no es válido."],
};
const flash = (ok) => (OK[ok] ? `<p class="flash ${OK[ok][0]}">${esc(OK[ok][1])}</p>` : "");

const kb = (n) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

// ── proyecto ─────────────────────────────────────────────────────────────

function accionCliente(project, current) {
  if (!current || project.status !== "activo") return "";
  const def = STAGES[current.key];
  const t = turno(current);
  if (t === "cliente" && current.status === "en_pausa") {
    return `<div class="call you"><p class="kicker">Te toca a vos</p><h2>Necesito esto para seguir</h2>
<p>${esc(current.pause_reason)}</p><p class="dim small">Mientras tanto el plazo de «${esc(def.label)}» no corre. Subí lo que falta en <a href="#material">Material</a> o contestame en el <a href="#hilo">hilo</a>.</p></div>`;
  }
  if (t === "cliente") {
    return `<div class="call you"><p class="kicker">Te toca a vos · hasta el ${corta(current.due_at)}</p><h2>${esc(def.label)}</h2>
<p>${esc(def.about)}</p>
<form method="post" action="${B}/p/${project.id}/aprobar"><button type="submit">${esc(def.approve)}</button></form>
<details class="changes"><summary>Pedir cambios</summary>
<form method="post" action="${B}/p/${project.id}/cambios" class="stack">
<label>Qué querés cambiar<textarea name="body" rows="5" required maxlength="4000"></textarea></label>
<button type="submit" class="ghost">Enviar pedido de cambios</button></form></details></div>`;
  }
  return `<div class="call me"><p class="kicker">Turno de Ignacio</p><h2>${esc(def.label)}</h2>
<p>${current.status === "cambios" ? `Estoy haciendo los cambios que pediste. Fecha: ${corta(current.due_at)}.` : `${esc(def.about)} Fecha: ${corta(current.due_at)}.`}</p></div>`;
}

function accionAdmin(project, current, today) {
  if (project.status === "borrador") {
    return `<div class="call admin"><p class="kicker">Borrador · el cliente todavía no lo ve</p><h2>Mandar invitación</h2>
<p>Subí el presupuesto en Material antes de invitar. Al invitar arranca el plazo de «${esc(STAGES[current.key].label)}» y le llega un mail a ${esc(project.client_email)}.</p>
<form method="post" action="${B}/p/${project.id}/invitar"><button type="submit">Invitar y arrancar</button></form></div>`;
  }
  const reinvite = `<form method="post" action="${B}/p/${project.id}/invitar" class="inline"><button class="link" type="submit">Reenviar invitación</button></form>`;
  if (!current) return `<div class="call admin"><p class="kicker">Entregado</p><h2>Proyecto terminado</h2>${reinvite}</div>`;
  const def = STAGES[current.key];
  const act = (action, label, cls = "", extra = "") =>
    `<form method="post" action="${B}/p/${project.id}/etapa" class="stack"><input type="hidden" name="action" value="${action}">${extra}<button type="submit" class="${cls}">${label}</button></form>`;
  const parts = [];
  if (def.kind === "trabajo") {
    parts.push(act("terminar", `Terminar «${esc(def.label)}»`));
    if (current.status === "en_curso")
      parts.push(act("pausar", "Pausar: espero al cliente", "ghost", `<label>Qué estás esperando<input name="reason" required maxlength="200" placeholder="Las fotos de los productos"></label>`));
    if (current.status === "en_pausa") parts.push(act("reanudar", "Reanudar (corre el plazo)", "ghost"));
  } else {
    if (current.status === "cambios") parts.push(act("reenviar", "Cambios hechos: volver a revisión"));
    parts.push(act("aprobar", "Registrar aprobación (llegó por otro lado)", "ghost", `<label>Cómo llegó<input name="reason" maxlength="200" placeholder="Por WhatsApp"></label>`));
  }
  parts.push(
    act("plazo", "Mover plazo", "ghost", `<label>Nueva fecha<input type="date" name="due" required value="${esc(current.due_at || today)}"></label><label>Motivo (lo ve el cliente)<input name="reason" maxlength="200"></label>`)
  );
  return `<div class="call admin"><p class="kicker">${turno(current) === "yo" ? "Te toca a vos" : "Turno del cliente"} · ${esc(STATUS_TXT[current.status])}</p>
<h2>${esc(def.label)}</h2><div class="actions">${parts.join("")}</div>
<div class="meta">${project.invited_at ? `Invitado ${cuando(project.invited_at)} · ` : ""}${reinvite}</div></div>`;
}

function material(project, checklist, assets, user) {
  const rows = checklist
    .map((it) => {
      const files = assets.filter((a) => a.item === it.key);
      const state = files.length ? `<span class="chip ok">Recibido</span>` : it.key === "otro" ? "" : `<span class="chip miss">Falta</span>`;
      const list = files
        .map(
          (a) => `<li><a href="${B}/archivo/${a.id}">${esc(a.name)}</a> <span class="dim small">${kb(a.size)} · ${esc(a.by_name)} · ${cuando(a.created_at)}</span>
${user.admin || a.uploaded_by === user.id ? `<form method="post" action="${B}/archivo/${a.id}/borrar" class="inline"><button class="link danger" type="submit">Borrar</button></form>` : ""}</li>`
        )
        .join("");
      return `<li class="item"><div class="ih"><div><p class="sl">${esc(it.label)}</p>${it.hint ? `<p class="dim small">${esc(it.hint)}</p>` : ""}</div>${state}</div>
${list ? `<ul class="files">${list}</ul>` : ""}
<form method="post" action="${B}/p/${project.id}/archivos" enctype="multipart/form-data" class="up">
<input type="hidden" name="item" value="${it.key}"><input type="file" name="files" multiple required aria-label="Archivos para ${esc(it.label)}"><button type="submit" class="ghost">Subir</button></form></li>`;
    })
    .join("");
  return `<section id="material"><h2>Material</h2><p class="dim small">Hasta 25 MB por archivo y 10 por vez. Imágenes, PDF, Office, ZIP, fuentes y video.</p><ul class="checklist">${rows}</ul></section>`;
}

function hilo(project, messages) {
  const items = messages
    .map((m) =>
      m.kind === "sistema"
        ? `<li class="sys"><span>${esc(m.body)}</span> <span class="dim small">${cuando(m.created_at)}</span></li>`
        : `<li class="msg"><p class="mh"><strong>${esc(m.by_name || "")}</strong> <span class="dim small">${cuando(m.created_at)}</span></p><p class="mb">${esc(m.body)}</p></li>`
    )
    .join("");
  return `<section id="hilo"><h2>Conversación</h2><ol class="thread">${items}</ol>
<form method="post" action="${B}/p/${project.id}/mensaje" class="stack"><label>Mensaje<textarea name="body" rows="4" required maxlength="4000"></textarea></label><button type="submit">Enviar</button></form></section>`;
}

export function proyecto({ user, project, stages, current, checklist, assets, messages, today, ok }) {
  const proj = proyectar(stages, today);
  const last = stages[stages.length - 1];
  const entrega = last ? proj[last.pos] : null;
  const pkg = PAQUETES[project.package]?.label || project.package;
  const body = `${user.admin ? `<p class="crumb"><a href="${B}/admin">← Proyectos</a></p>` : ""}
<header class="ph"><p class="kicker">${esc(pkg)}${user.admin ? ` · ${esc(project.client_name)} &lt;${esc(project.client_email)}&gt;` : ""}</p>
<h1>${esc(project.name)}</h1>
<p class="dim">${project.status === "entregado" ? `Entregado el ${corta(last.done_at)}` : `Entrega estimada: <strong>${corta(entrega)}</strong>`}</p></header>
${flash(ok)}
${user.admin ? accionAdmin(project, current, today) : accionCliente(project, current)}
<section><h2>Etapas</h2><ol class="stages">${stages.map((s) => lineaEtapa(s, current, proj, today, user.admin)).join("")}</ol>
<p class="dim small">Plazos en días hábiles. Cuando una etapa espera algo tuyo, mi plazo queda en pausa.</p></section>
${material(project, checklist, assets, user)}
${hilo(project, messages)}`;
  return layout(project.name, body, user);
}

export function misProyectos(user, list) {
  const rows = list
    .map((p) => {
      const cur = p.stages.find((s) => s.status !== "hecho");
      return `<li><a href="${B}/p/${p.id}"><span class="sl">${esc(p.name)}</span>
<span class="dim small">${cur ? `${esc(STAGES[cur.key].label)}` : "Entregado"}</span>${cur ? chipTurno(cur, false) : ""}</a></li>`;
    })
    .join("");
  return layout(
    "Mis proyectos",
    `<h1>Tus proyectos</h1>${rows ? `<ul class="plist">${rows}</ul>` : `<p class="dim">Todavía no hay proyectos activos.</p>`}`,
    user
  );
}

// ── admin ────────────────────────────────────────────────────────────────

export function admin({ user, list, today, ok }) {
  const rows = list
    .map((p) => {
      const c = p.current;
      const late = c && turno(c) === "yo" && c.due_at && c.due_at < today;
      const state =
        p.status === "borrador" ? `<span class="chip miss">Borrador</span>` : !c ? `<span class="chip ok">Entregado</span>` : chipTurno(c, true);
      return `<tr${late ? ` class="late-row"` : ""}><td><a href="${B}/p/${p.id}">${esc(p.name)}</a><br><span class="dim small">${esc(p.client_name)}</span></td>
<td>${esc(PAQUETES[p.package]?.label || p.package)}</td>
<td>${c ? `${String(c.pos + 1).padStart(2, "0")} ${esc(STAGES[c.key].label)}` : "—"}</td>
<td>${state}</td>
<td>${c && c.due_at ? `${corta(c.due_at)}${late ? ` <strong class="late">vencida</strong>` : ""}${c.status === "en_pausa" ? ` <span class="dim small">(pausa)</span>` : ""}` : "—"}</td></tr>`;
    })
    .join("");
  const opts = Object.entries(PAQUETES)
    .map(([k, v]) => `<option value="${k}">${esc(v.label)} · ${v.stages.reduce((n, [, d]) => n + d, 0)} días hábiles</option>`)
    .join("");
  return layout(
    "Proyectos",
    `<h1>Proyectos</h1>${flash(ok)}
${rows ? `<div class="tablewrap"><table><thead><tr><th>Proyecto</th><th>Paquete</th><th>Etapa</th><th>Turno</th><th>Plazo</th></tr></thead><tbody>${rows}</tbody></table></div>` : `<p class="dim">Todavía no hay proyectos.</p>`}
<section><h2>Nuevo proyecto</h2>
<form method="post" action="${B}/admin/proyectos" class="stack grid2">
<label>Proyecto<input name="name" required maxlength="120" placeholder="Web de Panadería Sol"></label>
<label>Paquete<select name="package" required>${opts}</select></label>
<label>Nombre del cliente<input name="client_name" required maxlength="120"></label>
<label>Mail del cliente<input type="email" name="email" required maxlength="200"></label>
<button type="submit">Crear (queda en borrador)</button>
</form></section>`,
    user
  );
}
