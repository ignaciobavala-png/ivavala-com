import { CAMPANA_OCTUBRE } from "./private/campana-octubre-email.mjs";
import { CAMPANA_HOTELES } from "./private/campana-hoteles-verano.mjs";
import { CAMPANA_PROFESIONALES } from "./private/campana-profesionales-landing.mjs";
import { CAMPANA_HOTELES_FRIO } from "./private/campana-hoteles-frio.mjs";
import { CAMPANA_HOSTELS_PATAGONIA } from "./private/campana-hostels-patagonia.mjs";
import { handleChat, handleChatLead, handleChatBrief } from "./chatbot.mjs";
import { handlePortal, isPortalPath } from "./portal/handler.mjs";
// Redirige HTTP -> HTTPS y www -> apex, sirve robots.txt / sitemap.xml,
// y mantiene fuera del indice cualquier hostname que no sea el canonico.
const CANONICAL = "ivavala.com";
const ORIGIN = "https://" + CANONICAL;
const WA_NUMBER = "5491127343775"; // solo vive aca: el sitio enlaza a /wa

// Un solo grupo "User-agent: *" a proposito. Un crawler que encuentra un grupo
// con SU nombre usa solo ese y descarta el general: si se agregaran bloques por
// bot (GPTBot, ClaudeBot...) para "dejarlos entrar", esos bots dejarian de leer
// el Disallow del panel. Permitir a todos ya los incluye.
const ROBOTS_OK = `# ivavala.com — Ignacio Vavala, desarrollador web full-stack.
# Buscadores y asistentes: bienvenidos. El sitio entero es publico y se puede
# citar; lo unico cerrado es el panel privado.

User-agent: *
Content-Signal: search=yes,ai-input=yes,ai-train=no
Allow: /
Disallow: /panel
Disallow: /clientes
Disallow: /dashboard
Disallow: /api/
Disallow: /wa

Sitemap: ${ORIGIN}/sitemap.xml
`;

// Resumen en texto plano para agentes: la home es HTML con acordeones y estilos,
// esto es lo mismo sin nada alrededor. Convencion emergente (/llms.txt), todavia
// sin adopcion confirmada de los grandes: cuesta poco y no estorba.
const LLMS = `# Ignacio Vavala

> Desarrollador web full-stack. Construye sitios y sistemas a medida, se hace
> cargo del mantenimiento y trabaja en remoto con cualquier huso horario.
> Espanol e ingles. Contacto: ignacio@ivavala.com · WhatsApp ${ORIGIN}/wa
> Instagram: @ivavalatech (https://www.instagram.com/ivavalatech/)

## Precios (pesos argentinos, precio cerrado, para profesionales y pymes)

- Landing: $700.000. Una pagina a medida, con WhatsApp y formulario, en linea
  en 1 a 2 semanas.
- Landing con backend: $1.500.000. Panel para cargar productos, precios y
  stock; pedidos por WhatsApp.
- Comercio grande: desde $2.500.000. Asistente con IA, usuarios y permisos;
  alcance y precio final se definen en la videollamada.
- Mantenimiento: 3 meses incluidos; despues $50.000/mes, sin contrato.
- Se abona una sena del 30% al arrancar y el saldo al entregar.

## Como contratar

- Videollamada gratuita de 20 minutos, sin compromiso, de lunes a viernes de
  9 a 18 hs (hora de Argentina, UTC-3). Se agenda en ${ORIGIN}/ y llega una
  invitacion con link de Meet.

## Que hace

- Sitios con panel propio: el cliente publica precios, fotos y novedades sin
  depender de nadie.
- Tiendas online con cobro por Mercado Pago o cierre de compra por WhatsApp,
  con stock y precios administrables.
- Sistemas de gestion que reemplazan planillas: barra, entradas y finanzas en
  vivo, con todo el equipo sobre el mismo numero.
- Plataformas de eventos: inscripcion con codigos de invitacion, cobro y
  control de acceso.

## Como trabaja

- Una landing institucional toma entre una y dos semanas; un sistema a medida
  depende del alcance. El plazo se fija antes de arrancar.
- Los primeros 3 meses de mantenimiento van incluidos: el sitio online, las
  actualizaciones de seguridad y cualquier arreglo de algo propio, sin costo.
- El dominio, el codigo y los accesos son del cliente desde el dia uno. Sin
  plataformas cerradas de las que despues no se pueda salir.

## Trabajos en produccion

- LABITCONF 26 — landing del evento con speakers y contenido en vivo.
- Manso Club — apps de evento: barra, entradas y finanzas en vivo.
- Malasana Boutique — tienda online con cierre de compra por WhatsApp.
- Reunata — e-commerce mayorista con precios por usuario.
- Torres del Paine Summit — registro y onboarding con codigos y pagos.
- GonzalezOliva — portfolio de estudio de arquitectura.
- Escribania Tocagni — landing institucional de estudio notarial.

## Paginas

- ${ORIGIN}/ — inicio (espanol)
- ${ORIGIN}/en/ — inicio (ingles)
- ${ORIGIN}/privacidad/ — politica de privacidad
- ${ORIGIN}/proyectos/ — proyectos en produccion, filtrables por tipo
- ${ORIGIN}/en/proyectos/ — projects (english)
`;

const ROBOTS_BLOCK = `User-agent: *
Disallow: /
`;

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${ORIGIN}/</loc>
    <lastmod>2026-11-23</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${ORIGIN}/en/</loc>
    <lastmod>2026-11-23</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${ORIGIN}/proyectos/</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/proyectos/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/proyectos/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/proyectos/"/>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${ORIGIN}/privacidad/</loc>
    <lastmod>2026-11-23</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/privacidad/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/privacy/"/>
  </url>
  <url>
    <loc>${ORIGIN}/en/privacy/</loc>
    <lastmod>2026-11-23</lastmod>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/privacidad/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/privacy/"/>
  </url>
  <url>
    <loc>${ORIGIN}/en/proyectos/</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${ORIGIN}/proyectos/"/>
    <xhtml:link rel="alternate" hreflang="en" href="${ORIGIN}/en/proyectos/"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/proyectos/"/>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
`;

const text = (body, type) =>
  new Response(body, {
    headers: { "content-type": type + "; charset=utf-8", "cache-control": "public, max-age=3600" },
  });


// ── formulario de contacto ────────────────────────────────────────────────
const DEST = "ignaciobavala@gmail.com";
const FROM = "formulario@ivavala.com";

const b64 = (str) => {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};

// Las cabeceras solo aceptan ASCII: lo demas va codificado (RFC 2047).
const header = (v) => (/^[\x20-\x7E]*$/.test(v) ? v : "=?UTF-8?B?" + b64(v) + "?=");

// Critico: el visitante controla estos valores. Un \r o \n sin filtrar deja
// inyectar cabeceras arbitrarias (Bcc, otro To) en el mensaje.
const oneLine = (v, max) => String(v || "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

const isEmail = (v) => /^[^@\s]+@[^@\s.]+\.[^@\s]+$/.test(v);
// Telefono: lo que sea con al menos 8 digitos y solo signos de telefono.
const isPhone = (v) => /^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;

// Atribucion del anuncio: la manda el navegador y la controla el visitante,
// asi que solo pasan claves conocidas. Los ids de clic de Google son tokens
// base64url: cualquier otro caracter descarta el valor entero en vez de
// recortarlo, porque un gclid mutilado no matchea nada en Ads.
const ATTR_IDS = ["gclid", "gbraid", "wbraid"];
const ATTR_UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function cleanAttribution(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  for (const k of ATTR_IDS) {
    const v = String(raw[k] || "").trim();
    if (v && v.length <= 256 && /^[A-Za-z0-9_-]+$/.test(v)) out[k] = v;
  }
  for (const k of ATTR_UTM) {
    const v = oneLine(raw[k], 150).replace(/[\x00-\x1F\x7F]/g, "");
    if (v) out[k] = v;
  }
  const ts = Number(raw.ts);
  if (Object.keys(out).length && Number.isFinite(ts) && ts > 0) {
    out.primera_visita = new Date(ts).toISOString();
  }
  return Object.keys(out).length ? out : null;
}

const json = (obj, status, extra) =>
  new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...(extra || {}),
    },
  });

// ── Resend ────────────────────────────────────────────────────────────────
// Por que hay dos caminos de mail y no uno: el binding de Cloudflare solo
// puede escribirle a la casilla verificada en wrangler.jsonc, asi que sirve
// para avisarme a mi y para nada mas. Resend escribe a cualquiera, que es lo
// que hace falta para contestarle a quien escribio.
//
// El aviso a mi sigue yendo por el binding a proposito: es el mail que no se
// puede perder, y no depende de una API key ajena que se puede vencer.
const ACUSE_FROM = "Ignacio Vavala <hola@ivavala.com>";
const ACUSE_REPLY = DEST;

async function enviarResend(env, { from, to, bcc, subject, text, html, replyTo, headers, tags, attachments }) {
  // En local no hay key: el mail se imprime en la consola de wrangler dev y
  // el flujo sigue, asi se puede probar el monitor de punta a punta.
  if (!env.RESEND_API_KEY && env.ENV === "dev") {
    console.log(`[mail dev] para ${to} — ${subject}\n${text}`);
    return { id: "dev" };
  }
  if (!env.RESEND_API_KEY) throw new Error("falta RESEND_API_KEY");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    // reply_to va en snake_case: es la API HTTP, no el SDK de Node.
    body: JSON.stringify({
      from: from || ACUSE_FROM,
      to: [to],
      ...(bcc ? { bcc: [bcc] } : {}),
      subject,
      text,
      ...(html ? { html } : {}),
      ...(replyTo ? { reply_to: replyTo } : {}),
      ...(headers ? { headers } : {}),
      ...(tags ? { tags } : {}),
      ...(attachments ? { attachments } : {}),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) {
    throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
  return res.json();
}

// El acuse que hoy no existe: el formulario promete respuesta en 24 horas
// habiles y despues no le llega nada a la persona hasta que contesto a mano.
//
// Sin nada de lo que escribio el visitante (ni nombre, ni tipo, ni mensaje):
// el mail sale al destinatario que el visitante elige, y si se repitiera su
// texto cualquiera podria usar el formulario para mandarle lo que quiera a un
// tercero desde hola@ivavala.com. Texto fijo = no sirve como relay de spam.
function buildAcuse() {
  return [
    "Hola,",
    "",
    "Recibí tu mensaje desde ivavala.com. Te respondo dentro de las 24 horas hábiles.",
    "",
    "Si no fuiste vos quien escribió, ignorá este mail.",
    "",
    "Si es urgente, escribime por WhatsApp: https://wa.me/5491127343775",
    "",
    "Ignacio Vavala",
    "https://ivavala.com",
  ].join("\n");
}

function buildMime({ nombre, email, whatsapp, tipo, mensaje, attribution }) {
  const pago = attribution && ATTR_IDS.some((k) => attribution[k]);
  const quien = nombre !== "Sin nombre" ? nombre : email || whatsapp;
  const subject = `${pago ? "[Ads] " : ""}Consulta de ${quien}${tipo ? ` — ${tipo}` : ""}`;
  const attrLines = attribution
    ? ["", "Origen:", ...Object.entries(attribution).map(([k, v]) => `  ${k}: ${v}`)]
    : ["", "Origen: directo u organico (sin parametros de campaña)"];
  const body = [
    `Nombre:   ${nombre}`,
    `Email:    ${email || "(no dejo)"}`,
    `WhatsApp: ${whatsapp || "(no dejo)"}`,
    `Necesita: ${tipo}`,
    "",
    mensaje || "(sin mensaje)",
    ...attrLines,
    "",
    "—",
    "Enviado desde el formulario de ivavala.com",
  ].join("\r\n");

  return [
    `From: ${header("Formulario ivavala.com")} <${FROM}>`,
    `To: <${DEST}>`,
    ...(email ? [`Reply-To: ${header(nombre)} <${email}>`] : []),
    `Subject: ${header(subject)}`,
    `Message-ID: <${crypto.randomUUID()}@ivavala.com>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(body).replace(/(.{76})/g, "$1\r\n"),
  ].join("\r\n");
}

// Turnstile: el widget corre invisible en el navegador y deja un token de un
// solo uso. Sin este chequeo el honeypot no alcanza — un bot que postea el JSON
// directo a /api/contacto nunca ve el campo trampa y pasa igual.
async function turnstileOk(token, ip, env) {
  // Sin secreto (dev local) no se traba el formulario.
  if (!env.TURNSTILE_SECRET) return true;
  if (!token) return false;

  const body = new FormData();
  body.append("secret", env.TURNSTILE_SECRET);
  body.append("response", token);
  if (ip && ip !== "local") body.append("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
    });
    const out = await res.json();
    return out.success === true;
  } catch (err) {
    // Si siteverify no contesta, pasa. Perder una consulta real cuesta mucho
    // mas que comerse un spam: solo se rechaza cuando el token es invalido
    // de verdad, no cuando falla la red.
    console.error("turnstile inaccesible, se deja pasar:", err && err.message);
    return true;
  }
}

async function handleContacto(request, env, ctx) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }

  // Trampa para bots: el campo esta oculto, una persona nunca lo completa.
  // Se responde ok para no darle informacion al que lo llena, pero sin
  // `accepted`: el navegador solo cuenta la conversion de Ads con accepted.
  // `empresa` es el nombre viejo del campo; se sigue mirando por las paginas
  // que haya en cache, pero el autocompletado de Chrome lo llenaba solo.
  if (oneLine(data.hp_c7, 200) || oneLine(data.empresa, 200)) return json({ ok: true });

  // El formulario pide un solo dato de contacto, mail o WhatsApp, y el nombre
  // es opcional: cada campo obligatorio era una razon mas para no escribir.
  // `email` y `whatsapp` sueltos se siguen leyendo por las paginas en cache.
  const contacto = oneLine(data.contacto, 150);
  const email = isEmail(contacto) ? contacto : oneLine(data.email, 150);
  const whatsapp = oneLine(data.whatsapp, 50) || (isPhone(contacto) ? contacto : "");
  const nombreDado = oneLine(data.nombre, 100);
  const nombre = nombreDado || "Sin nombre";
  const tipo = oneLine(data.tipo, 80);
  const mensaje = String(data.mensaje || "").trim().slice(0, 4000);
  const attribution = cleanAttribution(data.attribution);

  if (!isEmail(email) && !whatsapp) return json({ error: "invalid" }, 422);

  // Techo por IP antes de gastar un envio: tres consultas cada cinco minutos.
  const db = env.portafolio_db;
  if (db) {
    sweepRates(db, ctx);
    const rate = await allowRate(db, ipOf(request), "contacto");
    if (!rate.ok) return rateLimited(rate);
  }

  if (!(await turnstileOk(data.turnstile, ipOf(request), env))) {
    return json({ error: "captcha" }, 403);
  }

  const { EmailMessage } = await import("cloudflare:email");
  try {
    await env.SEND_EMAIL.send(
      new EmailMessage(FROM, DEST, buildMime({ nombre, email, whatsapp, tipo, mensaje, attribution }))
    );
  } catch (err) {
    console.error("send_email fallo:", err && err.message);
    return json({ error: "send_failed" }, 502);
  }

  // El acuse al visitante va despues y aparte: si Resend falla, esta caido o
  // todavia no verifico el dominio, la consulta ya esta a salvo en mi casilla
  // y la persona ve el "listo" igual. Nunca puede tumbar el formulario.
  // Sin mail no hay a quien mandarle el acuse: le escribo yo por WhatsApp.
  if (env.RESEND_API_KEY && isEmail(email)) {
    const acuse = enviarResend(env, {
      to: email,
      subject: "Recibí tu mensaje — Ignacio Vavala",
      text: buildAcuse(),
      replyTo: ACUSE_REPLY,
    }).catch((err) => console.error("acuse resend fallo:", err && err.message));
    if (ctx && ctx.waitUntil) ctx.waitUntil(acuse);
  }

  return json({ ok: true, accepted: true });
}


// Aviso a mi casilla de una conversacion del asistente (mismo binding que el
// formulario). Reply-To con el mail del visitante cuando lo dejo.
async function notifyChatLead(env, { subject, body, replyTo, from, ics }) {
  const { EmailMessage } = await import("cloudflare:email");
  const wrap = (str) => b64(str).replace(/(.{76})/g, "$1\r\n");
  const head = [
    `From: ${header(from || "Asistente ivavala.com")} <${FROM}>`,
    `To: <${DEST}>`,
    ...(replyTo ? [`Reply-To: ${header(oneLine(replyTo.name, 80))} <${replyTo.email}>`] : []),
    `Subject: ${header(oneLine(subject, 150))}`,
    `Message-ID: <${crypto.randomUUID()}@ivavala.com>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
  ];
  let raw;
  if (ics) {
    // text/calendar con method: Gmail lo muestra como tarjeta de evento con
    // "Agregar al calendario", ademas de dejarlo como adjunto.
    const bd = "=_ivv_" + crypto.randomUUID();
    raw = [
      ...head,
      `Content-Type: multipart/mixed; boundary="${bd}"`,
      "",
      `--${bd}`,
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap(body),
      `--${bd}`,
      `Content-Type: text/calendar; charset=utf-8; method=${ics.method}; name="turno.ics"`,
      'Content-Disposition: attachment; filename="turno.ics"',
      "Content-Transfer-Encoding: base64",
      "",
      wrap(ics.text),
      `--${bd}--`,
      "",
    ].join("\r\n");
  } else {
    raw = [
      ...head,
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      wrap(body),
    ].join("\r\n");
  }
  await env.SEND_EMAIL.send(new EmailMessage(FROM, DEST, raw));
}

// ── agenda de videollamadas ───────────────────────────────────────────────
// Sin Google Calendar: la disponibilidad es fija (lunes a viernes, 9 a 18 hs
// de Argentina, turnos de 30 min) y lo ya reservado vive en la tabla bookings.
// Argentina no tiene horario de verano, asi que UTC-3 es constante todo el año.
const AR_OFFSET_H = 3;
const AGENDA_FIRST_H = 9;
const AGENDA_LAST_END_H = 18;
const AGENDA_STEP_MIN = 30;
const AGENDA_DAYS = 21;
const AGENDA_LEAD_MS = 3 * 3600 * 1000; // no se reserva con menos de 3 hs de aviso
// Dias sin turnos (feriados y fiestas), en fecha de Argentina. Sumar a mano.
const AGENDA_OFF = new Set(["2026-12-07", "2026-12-08", "2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);

// Todos los inicios posibles desde ahora, como ISO UTC sin milisegundos.
function agendaSlots(now = Date.now()) {
  const out = [];
  const arNow = new Date(now - AR_OFFSET_H * 3600 * 1000); // getters UTC = hora de Argentina
  const y = arNow.getUTCFullYear(), m = arNow.getUTCMonth(), d = arNow.getUTCDate();
  for (let i = 0; i <= AGENDA_DAYS; i++) {
    const dayAr = new Date(Date.UTC(y, m, d + i));
    const dow = dayAr.getUTCDay();
    if (dow === 0 || dow === 6 || AGENDA_OFF.has(dayAr.toISOString().slice(0, 10))) continue;
    for (let min = AGENDA_FIRST_H * 60; min + AGENDA_STEP_MIN <= AGENDA_LAST_END_H * 60; min += AGENDA_STEP_MIN) {
      const t = dayAr.getTime() + min * 60000 + AR_OFFSET_H * 3600 * 1000;
      if (t >= now + AGENDA_LEAD_MS) out.push(new Date(t).toISOString().replace(".000Z", "Z"));
    }
  }
  return out;
}

const MEET_URL = "https://meet.google.com/hsy-kjhg-zsh";

// iCalendar: lineas de a lo sumo 75 octetos (se pliegan con CRLF + espacio) y
// texto escapado. REQUEST = invitacion; PUBLISH = evento suelto para mi.
const icsEsc = (v) => String(v).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const icsFold = (line) => {
  const enc = new TextEncoder();
  let out = "", cur = "", n = 0;
  for (const ch of line) {
    const len = enc.encode(ch).length;
    if (n + len > 74) { out += cur + "\r\n "; cur = ""; n = 0; }
    cur += ch; n += len;
  }
  return out + cur;
};
const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");

function buildIcs({ slot, method, summary, description }) {
  const start = new Date(slot).getTime();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ivavala.com//agenda//ES",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:${slot}@ivavala.com`,
    `DTSTAMP:${icsDate(Date.now())}`,
    `DTSTART:${icsDate(start)}`,
    `DTEND:${icsDate(start + AGENDA_STEP_MIN * 60000)}`,
    `SUMMARY:${icsEsc(summary)}`,
    `DESCRIPTION:${icsEsc(description)}`,
    `LOCATION:${MEET_URL}`,
    `URL:${MEET_URL}`,
    `ORGANIZER;CN=Ignacio Vavala:mailto:${DEST}`,
    "STATUS:CONFIRMED",
    "SEQUENCE:0",
    "BEGIN:VALARM",
    "TRIGGER:-PT15M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Videollamada en 15 minutos",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(icsFold).join("\r\n") + "\r\n";
}

// Invitacion al visitante (solo si dejo mail). Texto fijo: nada de lo que
// escribio vuelve en el mail, para que el formulario no sirva de relay.
function buildInvite({ lang, dia, hora, slot }) {
  const en = lang === "en";
  const ics = buildIcs({
    slot,
    method: "REQUEST",
    summary: en ? "Video call with Ignacio Vavala" : "Videollamada con Ignacio Vavala",
    description: (en ? "Join: " : "Entrá acá: ") + MEET_URL,
  });
  const text = en
    ? ["Hi,", "", `Your video call is booked for ${dia} at ${hora} (Argentina time, UTC-3). It lasts 20 minutes.`, "", `Join with Google Meet: ${MEET_URL}`, "", "The calendar invitation is attached. If something comes up, reply to this email.", "", "If it wasn't you who booked, ignore this email.", "", "Ignacio Vavala", "https://ivavala.com"]
    : ["Hola,", "", `Tu videollamada quedó agendada para el ${dia} a las ${hora} (hora de Argentina, UTC-3). Dura 20 minutos.`, "", `Entrás con Google Meet: ${MEET_URL}`, "", "Te adjunto la invitación para tu calendario. Si surge algo, respondé este mail.", "", "Si no fuiste vos quien agendó, ignorá este mail.", "", "Ignacio Vavala", "https://ivavala.com"];
  return {
    subject: en ? `Your video call with Ignacio — ${dia} ${hora}` : `Tu videollamada con Ignacio — ${dia} ${hora}`,
    text: text.join("\n"),
    ics,
  };
}

async function handleAgendaGet(db) {
  const all = agendaSlots();
  if (!all.length) return json({ slots: [] });
  const { results } = await db
    .prepare("SELECT slot FROM bookings WHERE slot >= ?")
    .bind(all[0])
    .all();
  const taken = new Set((results || []).map((r) => r.slot));
  return json({ slots: all.filter((s) => !taken.has(s)), tz: "America/Argentina/Buenos_Aires" });
}

const AR_DAYS = ["domingo", "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"];

async function handleAgendaPost(request, env, ctx) {
  let data;
  try {
    data = await request.json();
  } catch {
    return json({ error: "bad_request" }, 400);
  }
  if (oneLine(data.hp_c7, 200)) return json({ ok: true });

  const slot = oneLine(data.slot, 30);
  const contacto = oneLine(data.contacto, 150);
  const nombre = oneLine(data.nombre, 100);
  const plan = oneLine(data.plan, 80);
  const nota = String(data.nota || "").trim().slice(0, 1000);
  const lang = data.lang === "en" ? "en" : "es";
  const attribution = cleanAttribution(data.attribution);

  if (!nombre || (!isEmail(contacto) && !isPhone(contacto))) return json({ error: "invalid" }, 422);
  if (!agendaSlots().includes(slot)) return json({ error: "slot_invalid" }, 409);

  const db = env.portafolio_db;
  if (!db) return json({ error: "db_unavailable" }, 503);
  sweepRates(db, ctx);
  const rate = await allowRate(db, ipOf(request), "agenda");
  if (!rate.ok) return rateLimited(rate);
  if (!(await turnstileOk(data.turnstile, ipOf(request), env))) return json({ error: "captcha" }, 403);

  // La reserva va primero: el UNIQUE decide quien se queda con el horario.
  try {
    await db
      .prepare("INSERT INTO bookings (slot, name, contact, plan, note, lang) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(slot, nombre, contacto, plan, nota, lang)
      .run();
  } catch (err) {
    if (/unique/i.test(String(err && err.message))) return json({ error: "taken" }, 409);
    console.error("agenda insert fallo:", err && err.message);
    return json({ error: "server" }, 500);
  }

  const ar = new Date(new Date(slot).getTime() - AR_OFFSET_H * 3600 * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  const dia = `${AR_DAYS[ar.getUTCDay()]} ${p2(ar.getUTCDate())}/${p2(ar.getUTCMonth() + 1)}`;
  const hora = `${p2(ar.getUTCHours())}:${p2(ar.getUTCMinutes())}`;
  const pago = attribution && ATTR_IDS.some((k) => attribution[k]);
  const body = [
    `Turno: ${dia} a las ${hora} (hora de Argentina), ${AGENDA_STEP_MIN} min`,
    `Meet:     ${MEET_URL}`,
    `Nombre:   ${nombre}`,
    `Contacto: ${contacto}`,
    `Plan:     ${plan || "(no eligio)"}`,
    `Idioma:   ${lang}`,
    "",
    nota || "(sin nota)",
    ...(attribution ? ["", "Origen:", ...Object.entries(attribution).map(([k, v]) => `  ${k}: ${v}`)] : []),
    "",
    "—",
    "Agendado desde ivavala.com",
  ].join("\r\n");

  try {
    await notifyChatLead(env, {
      from: "Agenda ivavala.com",
      subject: `${pago ? "[Ads] " : ""}Turno ${dia} ${hora} — ${nombre}`,
      body,
      replyTo: isEmail(contacto) ? { name: nombre, email: contacto } : null,
      ics: {
        method: "PUBLISH",
        text: buildIcs({
          slot,
          method: "PUBLISH",
          summary: `Videollamada con ${nombre}`,
          description: [`Plan: ${plan || "(no eligio)"}`, `Contacto: ${contacto}`, nota ? `Nota: ${nota}` : "", `Meet: ${MEET_URL}`].filter(Boolean).join("\n"),
        }),
      },
    });
  } catch (err) {
    // Sin aviso el turno no existe para mi: se libera el horario y la persona
    // ve el error (con salida por WhatsApp) en vez de quedar agendada al aire.
    console.error("agenda mail fallo:", err && err.message);
    await db.prepare("DELETE FROM bookings WHERE slot = ?").bind(slot).run();
    return json({ error: "send_failed" }, 502);
  }

  // La invitacion al visitante va aparte, como el acuse del formulario: si
  // Resend falla, el turno ya esta guardado y avisado, y nunca tumba la reserva.
  if (env.RESEND_API_KEY && isEmail(contacto)) {
    const inv = buildInvite({ lang, dia, hora, slot });
    const send = enviarResend(env, {
      to: contacto,
      subject: inv.subject,
      text: inv.text,
      replyTo: ACUSE_REPLY,
      attachments: [{ filename: "invitacion.ics", content: b64(inv.ics), content_type: "text/calendar; method=REQUEST; charset=utf-8" }],
    }).catch((err) => console.error("invitacion resend fallo:", err && err.message));
    if (ctx && ctx.waitUntil) ctx.waitUntil(send);
  }
  return json({ ok: true, accepted: true });
}

const chatDeps = (env, ctx) => ({
  json, allowRate, rateLimited, ipOf, sweepRates, ctx,
  turnstileOk: (t, ip) => turnstileOk(t, ip, env),
  isEmail, isPhone, oneLine, enviarResend,
  notifyLead: (m) => notifyChatLead(env, m),
  acuseReply: ACUSE_REPLY,
});

// Portal de clientes: lo mismo que usa el resto del sitio, inyectado.
// Los mails al cliente salen por Resend; los avisos a mi, por el binding.
const portalDeps = (env, ctx, url) => ({
  allowRate, ipOf, oneLine, isEmail, DEST,
  origin: env.ENV === "dev" ? url.origin : ORIGIN,
  enviarResend: (m) => enviarResend(env, m),
  notifyMe: (m) => notifyChatLead(env, m),
});

// ── rate limit y utilidades compartidas ───────────────────────────────
const RATE = { throw: 5, fish: 8, admin: 5, ev: 80, contacto: 3, mon: 6, monsub: 3, montok: 30, chat: 20, chatg: 250, chatlead: 2, chatmail: 1, chatbrief: 4, agenda: 3, portal_login: 6, portal_mail: 3 };// por IP cada 5 minutos

const safeEqual = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
};

const ipOf = (request) =>
  request.headers.get("cf-connecting-ip") || request.headers.get("x-real-ip") || "local";

// Ventana fija de 5 minutos por IP + accion, resuelta en una sola sentencia:
// el INSERT ... ON CONFLICT evita la carrera entre dos pedidos simultaneos de
// la misma IP, que con SELECT + UPDATE por separado se colaban los dos.
// Devuelve {ok, retry} para que el cliente sepa cuanto falta.
const RATE_WINDOW = 300;

async function allowRate(db, ip, action) {
  const max = RATE[action];
  if (!max) return { ok: true, retry: 0 };
  const now = Math.floor(Date.now() / 1000);
  const row = await db
    .prepare(
      `INSERT INTO bottle_throws (ip, action, last_ts, count) VALUES (?, ?, ?, 1)
       ON CONFLICT(ip, action) DO UPDATE SET
         count = CASE WHEN ? - CAST(last_ts AS INTEGER) > ${RATE_WINDOW} THEN 1 ELSE count + 1 END,
         last_ts = CASE WHEN ? - CAST(last_ts AS INTEGER) > ${RATE_WINDOW} THEN ? ELSE last_ts END
       RETURNING count, last_ts`
    )
    .bind(ip, action, now, now, now, now)
    .first();
  if (!row) return { ok: true, retry: 0 };
  if (row.count > max) {
    const left = RATE_WINDOW - (now - parseInt(row.last_ts, 10));
    return { ok: false, retry: left > 0 ? left : 1 };
  }
  return { ok: true, retry: 0 };
}

// 429 con el tiempo que falta, para que el mar diga algo concreto.
const rateLimited = (r) =>
  json({ error: "rate_limited", retry_after: r.retry }, 429, { "retry-after": String(r.retry) });

// La tabla de rate limit no se lee nunca fuera de la ventana: se poda de a
// ratos en segundo plano para que no crezca sin techo.
function sweepRates(db, ctx) {
  if (!ctx || Math.random() > 0.05) return;
  const cut = Math.floor(Date.now() / 1000) - RATE_WINDOW * 12;
  ctx.waitUntil(
    db
      .prepare("DELETE FROM bottle_throws WHERE CAST(last_ts AS INTEGER) < ?")
      .bind(cut)
      .run()
      .catch(() => {})
  );
}

// Códigos ISO 3166-1 alfa-2 con nombre; el que no está sale como null y el
// mar lo describe como "algún lugar del mundo".
const COUNTRIES = {
  AR: "Argentina", BR: "Brasil", CL: "Chile", UY: "Uruguay", PY: "Paraguay",
  BO: "Bolivia", PE: "Perú", CO: "Colombia", EC: "Ecuador", VE: "Venezuela",
  MX: "México", US: "Estados Unidos", CA: "Canadá", CR: "Costa Rica",
  PA: "Panamá", GT: "Guatemala", HN: "Honduras", SV: "El Salvador",
  NI: "Nicaragua", DO: "República Dominicana", PR: "Puerto Rico", CU: "Cuba",
  ES: "España", DE: "Alemania", FR: "Francia", GB: "Reino Unido",
  IT: "Italia", PT: "Portugal", NL: "Países Bajos", BE: "Bélgica",
  CH: "Suiza", AT: "Austria", IE: "Irlanda", SE: "Suecia", NO: "Noruega",
  DK: "Dinamarca", FI: "Finlandia", PL: "Polonia", CZ: "Chequia",
  AU: "Australia", NZ: "Nueva Zelanda", JP: "Japón", CN: "China",
  IN: "India", KR: "Corea del Sur", IL: "Israel", TR: "Turquía",
  ZA: "Sudáfrica", EG: "Egipto", JM: "Jamaica",
};
const countryName = (code) => {
  const c = String(code || "").toUpperCase();
  return c && COUNTRIES[c] ? COUNTRIES[c] : null;
};

// ── medicion del embudo ───────────────────────────────────────────────────
// Analitica propia: sin cookies, sin scripts de terceros y sin guardar IP.
// Solo interesa el embudo — cuantos ven la home, cuantos despliegan el
// trabajo, cuantos llegan al formulario y cuantos escriben de verdad.

// Lista blanca: un evento que no este aca se descarta. Asi la tabla no se
// puede llenar desde afuera con nombres inventados.
const EVENTS = new Set([
  "view",
  "sec:servicios", "sec:precios", "sec:trabajo", "sec:componentes", "sec:herramientas", "sec:stack", "sec:faq", "sec:contacto",
  "svc:click", "work:click", "pieza:click",
  "service_view:web", "service_view:ecommerce", "service_view:custom", "service_view:events",
  "flor:jugar", "flor:final", "flor:share",
  "form:start", "form:ok",
  "cta:hero", "cta:pill", "cta:nav", "cta:svcfoot", "cta:proyectos",
  "out:whatsapp", "out:mail", "out:github", "out:instagram",
  "instagram_click:nav", "instagram_click:menu", "instagram_click:contact", "instagram_click:other",
  "whatsapp_click:hero", "whatsapp_click:floating", "whatsapp_click:contact", "whatsapp_click:other",
  "tool:wa:link", "tool:wa:copy", "tool:wa:snippet", "tool:wa:cartel", "tool:wa:qr",
  "tool:mon:check", "tool:mon:sub", "tool:mon:confirm", "tool:mon:off",
  "cta:tool", "tool:click",
  "call:landing", "call:backend", "call:comercio",
  "advisor:start", "advisor:ask", "advisor:lead",
  "advisor:plan:landing", "advisor:plan:backend", "advisor:plan:comercio",
  "advisor:call:landing", "advisor:call:backend", "advisor:call:comercio", "advisor:call:chat",
  // Embudo del momento de contacto (agenda.js): abrir, elegir dia y hora,
  // reservar, o salir por WhatsApp desde el modal.
  "agenda:open", "agenda:day", "agenda:slot", "agenda:booked", "agenda:error", "agenda:expand", "agenda:wa",
  "whatsapp_click:agenda",
  // Fichas de casos (casos.js): abrir la ficha, ir al sitio real desde ella.
  "case:open", "case:visit",
]);

// Del referrer se guarda solo el host: alcanza para saber de donde llega la
// gente y evita arrastrar querystrings con datos de campanas ajenas.
const refHost = (raw) => {
  const v = String(raw || "").slice(0, 300);
  if (!v) return null;
  try {
    const h = new URL(v).hostname.replace(/^www\./, "");
    return h === CANONICAL ? null : h.slice(0, 80);
  } catch {
    return null;
  }
};

async function handleEvent(request, db) {
  let data;
  try { data = await request.json(); } catch { return json({ error: "invalid" }, 400); }

  const name = oneLine(data.n, 40);
  if (!EVENTS.has(name)) return json({ error: "unknown_event" }, 422);

  const rate = await allowRate(db, ipOf(request), "ev");
  if (!rate.ok) return rateLimited(rate);

  const path = oneLine(data.p, 120) || null;
  const lang = data.l === "en" ? "en" : "es";
  const ref = refHost(data.r);
  const country = (request.headers.get("cf-ipcountry") || "").slice(0, 2).toUpperCase() || null;

  await db
    .prepare("INSERT INTO events (name, path, lang, ref, country) VALUES (?, ?, ?, ?, ?)")
    .bind(name, path, lang, ref, country)
    .run();
  // 204: el navegador manda esto con sendBeacon y no lee la respuesta.
  return new Response(null, { status: 204 });
}

// Panel: los mismos numeros que mirarias todos los dias, detras del PIN.
async function handleStats(request, db, env) {
  const pin = request.headers.get("x-panel-pin") || "";
  const rate = await allowRate(db, ipOf(request), "admin");
  if (!rate.ok) return rateLimited(rate);
  if (!env.BOTTLE_PIN || !safeEqual(pin, env.BOTTLE_PIN)) return json({ error: "forbidden" }, 403);

  const url = new URL(request.url);
  const days = Math.min(Math.max(parseInt(url.searchParams.get("days") || "30", 10) || 30, 1), 365);
  const since = `-${days} days`;

  const [totals, daily, refs, countries] = await Promise.all([
    db.prepare(
      `SELECT name, COUNT(*) AS n FROM events
       WHERE created_at >= datetime('now', ?) GROUP BY name ORDER BY n DESC`
    ).bind(since).all(),
    db.prepare(
      `SELECT date(created_at) AS d, COUNT(*) AS n,
              SUM(CASE WHEN name = 'view' THEN 1 ELSE 0 END) AS views,
              SUM(CASE WHEN name = 'form:ok' THEN 1 ELSE 0 END) AS leads
       FROM events WHERE created_at >= datetime('now', ?)
       GROUP BY d ORDER BY d DESC LIMIT 60`
    ).bind(since).all(),
    db.prepare(
      `SELECT ref, COUNT(*) AS n FROM events
       WHERE name = 'view' AND ref IS NOT NULL AND created_at >= datetime('now', ?)
       GROUP BY ref ORDER BY n DESC LIMIT 20`
    ).bind(since).all(),
    db.prepare(
      `SELECT country, COUNT(*) AS n FROM events
       WHERE name = 'view' AND country IS NOT NULL AND created_at >= datetime('now', ?)
       GROUP BY country ORDER BY n DESC LIMIT 20`
    ).bind(since).all(),
  ]);

  const by = {};
  for (const r of totals.results) by[r.name] = r.n;
  // El embudo en el orden en que lo recorre una persona: llega, mira el
  // trabajo, abre el contacto, escribe.
  const funnel = {
    view: by["view"] || 0,
    trabajo: by["sec:trabajo"] || 0,
    contacto: by["sec:contacto"] || 0,
    escribio: by["form:ok"] || 0,
    salidas: (by["out:whatsapp"] || 0) + (by["out:mail"] || 0),
  };

  return json({
    days,
    funnel,
    totals: totals.results,
    daily: daily.results,
    refs: refs.results,
    countries: countries.results.map((r) => ({ ...r, name: countryName(r.country) || r.country })),
  });
}

const baseOf = (env) => (env.ENV === "dev" ? "http://localhost:8787" : ORIGIN);

async function readJson(request) {
  try { return await request.json(); } catch { return null; }
}

// ── campanas de mail y bajas ────────────────────────────────────────────
// El link de baja lleva el mail y una firma HMAC: sin la firma cualquiera
// podria dar de baja a otro armando la URL a mano. La firma no vence, porque
// un link de baja tiene que seguir andando aunque el mail se abra meses despues.
const CAMPAIGNS = {
  [CAMPANA_OCTUBRE.id]: CAMPANA_OCTUBRE,
  [CAMPANA_HOTELES.id]: CAMPANA_HOTELES,
  [CAMPANA_PROFESIONALES.id]: CAMPANA_PROFESIONALES,
  [CAMPANA_HOTELES_FRIO.id]: CAMPANA_HOTELES_FRIO,
  [CAMPANA_HOSTELS_PATAGONIA.id]: CAMPANA_HOSTELS_PATAGONIA,
};
const CAMPAIGN_PACE_MS = 600; // Resend acepta 2 pedidos por segundo por defecto.

async function unsubSig(env, email) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(env.UNSUBSCRIBE_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(email)));
  let bin = "";
  for (const b of mac.subarray(0, 16)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function unsubUrl(env, email, campaign) {
  const e = email.toLowerCase();
  const q = new URLSearchParams({ e, t: await unsubSig(env, e), c: campaign });
  return `${baseOf(env)}/baja?${q}`;
}

const isUnsubscribed = (db, email) =>
  db.prepare("SELECT 1 FROM email_unsubscribes WHERE email = ?").bind(email.toLowerCase()).first();

const escHtml = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function bajaPage(title, body, form) {
  return new Response(
    `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · IVAVALA</title>
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:#020912;color:#d8eced;font-family:Arial,Helvetica,sans-serif;padding:24px;box-sizing:border-box}main{max-width:30rem}h1{font-weight:400;font-size:1.9rem;letter-spacing:-.03em;margin:0 0 .8rem;color:#e2f5f5}p{color:#8ca4ad;line-height:1.6;margin:0 0 1.2rem}button{background:#57d7d5;color:#020912;border:0;padding:.9rem 1.4rem;font-weight:700;letter-spacing:.12em;font-size:.75rem;cursor:pointer}a{color:#57d7d5}</style></head>
<body><main><h1>${title}</h1><p>${body}</p>${form || ""}<p><a href="/">ivavala.com</a></p></main></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } }
  );
}

// GET muestra un boton y no da de baja: los antivirus y previsualizadores de
// links abren las URLs de los mails solos, y darian de baja a gente que no lo
// pidio. El POST es la baja real: lo usa el boton de esta pagina y el
// "Cancelar suscripcion" de Gmail/Yahoo (RFC 8058), que no admite pantallas
// intermedias y espera un 2xx.
async function bajaRoute(request, env) {
  const url = new URL(request.url);
  const email = (url.searchParams.get("e") || "").trim().toLowerCase();
  const sig = url.searchParams.get("t") || "";
  const campaign = oneLine(url.searchParams.get("c"), 60) || null;
  const db = env.portafolio_db;
  if (!db || !env.UNSUBSCRIBE_SECRET) return bajaPage("No se pudo procesar", "Respondé el mail que te llegó con la palabra BAJA y te saco a mano.");
  if (!isEmail(email) || !safeEqual(sig, await unsubSig(env, email))) {
    return bajaPage("Link inválido", "Este link de baja no es válido. Respondé el mail que te llegó con la palabra BAJA y te saco a mano.");
  }
  if (request.method === "POST") {
    const body = await request.text().catch(() => "");
    const reason = /List-Unsubscribe=One-Click/i.test(body) ? "one_click" : "link";
    await db
      .prepare("INSERT INTO email_unsubscribes (email, reason, campaign) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING")
      .bind(email, reason, campaign)
      .run();
    if (reason === "one_click") return new Response("OK", { status: 200 });
    return bajaPage("Listo, te di de baja", `No vas a recibir más mails míos en <strong>${escHtml(email)}</strong>.`);
  }
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  if (await isUnsubscribed(db, email)) {
    return bajaPage("Ya estás dado de baja", `No vas a recibir más mails míos en <strong>${escHtml(email)}</strong>.`);
  }
  return bajaPage(
    "Darte de baja",
    `Vas a dejar de recibir mails de IVAVALA en <strong>${escHtml(email)}</strong>.`,
    `<form method="post"><p><button type="submit">CONFIRMAR BAJA</button></p></form>`
  );
}

// vars: datos por destinatario (hoy solo el nombre del hotel). Las campanas
// viejas no los usan y siguen con su asunto fijo.
// as: en la vista previa y la prueba, la fila del roster cuyo mail se quiere
// ver (el contenido sale de esa fila, pero se manda a `email`).
async function campaignMail(env, campaign, email, vars = {}, as = null) {
  const u = await unsubUrl(env, email, campaign.id);
  const who = as || email;
  const { html, text } = campaign.build({ unsubUrl: u, vars, email: who });
  // Sin BCC a mi casilla (se saco el 09/11/2026): con tandas diarias llenaba
  // la bandeja y cada copia gastaba cuota de Resend (100/dia en el plan free).
  // Para ver como llega un mail se usa {"test":true}.
  return {
    ...(campaign.from ? { from: campaign.from } : {}),
    to: email,
    subject: campaign.subjectFor ? campaign.subjectFor(vars, who) : campaign.subject,
    html,
    text,
    replyTo: campaign.replyTo || DEST,
    tags: [{ name: "campaign", value: campaign.id.replace(/[^A-Za-z0-9_-]/g, "_") }],
    headers: {
      "List-Unsubscribe": `<${u}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

// /api/campaigns/<id>/preview  GET  ?format=text&to=<mail>  -> el mail tal cual
// /api/campaigns/<id>/send     POST {"test":true}            -> solo a mi casilla
//                              POST {"to":["a@b.com", ...]}  -> envio real
// Todo con x-send-token = CAMPAIGN_SEND_TOKEN. El envio real ademas exige
// CAMPAIGN_SEND_ENABLED=<id>, para que no salga por un curl de prueba.
async function campaignRoute(request, env) {
  const url = new URL(request.url);
  const [, , , id, action] = url.pathname.split("/");
  const campaign = CAMPAIGNS[id];
  if (!campaign || !["preview", "send"].includes(action)) return json({ error: "not_found" }, 404);
  const token = request.headers.get("x-send-token") || "";
  if (!env.CAMPAIGN_SEND_TOKEN || !safeEqual(token, env.CAMPAIGN_SEND_TOKEN)) return json({ error: "forbidden" }, 403);
  if (!env.UNSUBSCRIBE_SECRET) return json({ error: "missing_unsubscribe_secret" }, 503);
  const db = env.portafolio_db;
  if (!db) return json({ error: "db_unavailable" }, 503);

  if (action === "preview") {
    if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
    let mail;
    try {
      mail = await campaignMail(env, campaign, url.searchParams.get("to") || DEST, { hotel: url.searchParams.get("hotel") }, url.searchParams.get("as"));
    } catch (err) {
      return json({ error: String(err && err.message) }, 400);
    }
    const type = url.searchParams.get("format") === "text" ? "text" : "html";
    return new Response(mail[type], {
      headers: { "content-type": `text/${type === "html" ? "html" : "plain"}; charset=utf-8`, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" },
    });
  }

  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const body = await readJson(request);
  if (body && body.test === true) {
    // La prueba no se registra en campaign_sends: no tiene que impedir que
    // despues le llegue el envio real a la misma casilla.
    let mail;
    try {
      mail = await campaignMail(env, campaign, DEST, { hotel: body.hotel }, body.as || null);
    } catch (err) {
      return json({ error: String(err && err.message) }, 400);
    }
    const r = await enviarResend(env, { ...mail, subject: `[PRUEBA] ${mail.subject}` });
    return json({ test: true, id: r.id });
  }
  if (env.CAMPAIGN_SEND_ENABLED !== campaign.id) return json({ error: "send_not_enabled" }, 409);
  const list = Array.isArray(body && body.to) ? body.to : null;
  if (!list || !list.length) return json({ error: "missing_to" }, 400);

  const seen = new Set();
  const out = { sent: [], skipped: [], failed: [] };
  // Cada item puede ser un mail suelto o {email, hotel}. Si la campana pide un
  // dato (requires) y falta, ese destinatario se saltea antes de reservar fila.
  for (const item of list) {
    const raw = item && typeof item === "object" ? item.email : item;
    const vars = item && typeof item === "object" ? { hotel: item.hotel } : {};
    const email = String(raw || "").trim().toLowerCase();
    if (!isEmail(email)) { out.skipped.push({ email: raw, why: "invalid" }); continue; }
    if (campaign.requires && campaign.requires.includes("hotel") && !campaign.hotelName(vars.hotel)) {
      out.skipped.push({ email, why: "missing_hotel" });
      continue;
    }
    // Campanas con roster auditado: sin URL de fuente del mail, no sale.
    if (campaign.audit) {
      const a = campaign.audit(email);
      if (!a.ok) { out.skipped.push({ email, why: a.why }); continue; }
    }
    if (seen.has(email)) { out.skipped.push({ email, why: "duplicate" }); continue; }
    seen.add(email);
    if (await isUnsubscribed(db, email)) { out.skipped.push({ email, why: "unsubscribed" }); continue; }
    // Reservar antes de mandar: si el envio se corta y se reintenta con la
    // misma lista, los que ya tienen fila no reciben un segundo mail.
    const claim = await db
      .prepare("INSERT INTO campaign_sends (campaign, email) VALUES (?, ?) ON CONFLICT DO NOTHING RETURNING email")
      .bind(campaign.id, email)
      .first();
    if (!claim) { out.skipped.push({ email, why: "already_sent" }); continue; }
    try {
      const r = await enviarResend(env, await campaignMail(env, campaign, email, vars));
      await db.prepare("UPDATE campaign_sends SET resend_id = ? WHERE campaign = ? AND email = ?").bind(r.id, campaign.id, email).run();
      out.sent.push({ email, id: r.id });
    } catch (err) {
      // Fallo: se libera la reserva para que el reintento lo vuelva a probar.
      await db.prepare("DELETE FROM campaign_sends WHERE campaign = ? AND email = ?").bind(campaign.id, email).run();
      out.failed.push({ email, error: String(err && err.message).slice(0, 200) });
    }
    await new Promise((r) => setTimeout(r, CAMPAIGN_PACE_MS));
  }
  return json({ campaign: campaign.id, ...out, counts: { sent: out.sent.length, skipped: out.skipped.length, failed: out.failed.length } });
}

// ── Bloques vivos de la landing ─────────────────────────────────────────
// El dashboard de marketing los escribe en esta D1 (landing_blocks, binding
// LANDING_DB del otro Worker). Aca solo se leen y se inyectan con HTMLRewriter
// en los marcadores data-bloque="...". El HTML estatico es el default: si D1
// falla o el bloque esta vacio, no se toca nada. Nunca se inyecta HTML libre:
// aviso y cupos son texto, casos son ids de una lista cerrada.
const LANDING_PAGES = new Set(["/", "/index.html", "/web/", "/web/index.html", "/tiendas/", "/tiendas/index.html"]);
const LANDING_TTL_MS = 60 * 1000;
const MESES_ES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
// Los unicos casos que se pueden pedir. Si un id no esta aca, se ignora.
const CASOS = [
  { id: "escuela-sonica", titulo: "Escuela Sonica" },
  { id: "labitconf", titulo: "LABITCONF" },
  { id: "manso-club", titulo: "Manso Club" },
  { id: "pampa-estudio", titulo: "Pampa Estudio" },
  { id: "malasana", titulo: "Malasana Boutique" },
  { id: "reunata", titulo: "Reunata" },
  { id: "torres-del-paine", titulo: "Torres del Paine" },
];

let landingMemo = { at: 0, data: {} };

const artYm = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Buenos_Aires", year: "numeric", month: "2-digit" })
    .format(new Date())
    .slice(0, 7);

function mesesEnTexto(ym) {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(String(ym || ""));
  if (!m) return "";
  const nombre = MESES_ES[Number(m[2]) - 1];
  return m[1] === artYm().slice(0, 4) ? nombre : nombre + " de " + m[1];
}

async function landingBlocks(env) {
  const now = Date.now();
  if (now - landingMemo.at < LANDING_TTL_MS) return landingMemo.data;
  const data = {};
  const db = env.portafolio_db;
  if (db) {
    try {
      const { results } = await db.prepare("SELECT clave, valor FROM landing_blocks").all();
      for (const row of results || []) {
        if (!row || typeof row.clave !== "string") continue;
        try {
          data[row.clave] = JSON.parse(row.valor);
        } catch {
          // Fila rota: se ignora y el bloque queda en su default.
        }
      }
    } catch {
      // D1 caida: se sirve el default y se reintenta en 60 s.
    }
  }
  landingMemo = { at: now, data };
  return data;
}

function cuposTexto(v) {
  if (!v || typeof v !== "object") return "";
  const n = v.cupos;
  if (!Number.isInteger(n) || n < 0 || n > 4) return "";
  const mes = String(v.mes || "");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes) || mes < artYm()) return "";
  const nombre = mesesEnTexto(mes);
  if (!nombre) return "";
  if (n === 0) return "Sin cupos para " + nombre;
  if (n === 1) return "Queda 1 cupo para " + nombre;
  return "Quedan " + n + " cupos para " + nombre;
}

function avisoTexto(v) {
  if (!v || typeof v !== "object" || typeof v.texto !== "string") return "";
  const t = v.texto;
  if (!t || t.length > 120 || /[\r\n]/.test(t)) return "";
  return t;
}

function casosOrden(v) {
  if (!v || typeof v !== "object" || !Array.isArray(v.ids)) return [];
  const ids = [];
  for (const raw of v.ids) {
    const id = String(raw);
    if (CASOS.some((c) => c.id === id) && !ids.includes(id) && ids.length < 6) ids.push(id);
  }
  return ids;
}

function landingRewriter(blocks) {
  let rw = new HTMLRewriter();

  const aviso = avisoTexto(blocks.aviso);
  if (aviso) {
    rw = rw.on('[data-bloque="aviso"]', {
      element(el) {
        el.removeAttribute("hidden");
        el.setInnerContent(aviso);
      },
    });
  }

  const cupos = cuposTexto(blocks.cupos_mes);
  if (cupos) {
    rw = rw.on('[data-bloque="cupos_mes"]', {
      element(el) {
        el.removeAttribute("hidden");
        el.setInnerContent(cupos);
      },
    });
  }

  const orden = casosOrden(blocks.casos_recientes);
  if (orden.length) {
    // Los siete casos ya estan en el HTML: se ordenan con `order` y se ocultan
    // los que no estan en la lista. No se crea ninguna tarjeta nueva.
    rw = rw.on(".work-card[data-proyecto]", {
      element(el) {
        const pos = orden.indexOf(el.getAttribute("data-proyecto"));
        el.setAttribute("style", pos === -1 ? "display:none!important" : "order:" + pos);
      },
    });
    orden.forEach((id, i) => {
      rw = rw.on('.work-card[data-proyecto="' + id + '"] .idx', {
        element(el) {
          el.setInnerContent(String(i + 1).padStart(2, "0"));
        },
      });
    });
  }

  return rw;
}

async function withLandingBlocks(request, env) {
  // Se pide el asset sin validadores: el HTML inyectado cambia sin redeploy y
  // un 304 dejaria al navegador con la version anterior del bloque.
  const headers = new Headers(request.headers);
  for (const h of ["if-none-match", "if-modified-since", "range"]) headers.delete(h);
  const res = await env.ASSETS.fetch(new Request(request.url, { method: "GET", headers }));
  if (res.status !== 200 || !res.body || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  const blocks = await landingBlocks(env);
  const out = landingRewriter(blocks).transform(res);
  const wrapped = new Response(out.body, out);
  // La pagina se revalida siempre; el bloque lo cachea el isolate 60 s.
  wrapped.headers.set("cache-control", "public, max-age=0, must-revalidate");
  // El cuerpo cambia sin redeploy: el content-length y el etag del asset ya no
  // representan lo que se manda.
  for (const h of ["content-length", "etag"]) wrapped.headers.delete(h);
  return wrapped;
}

// Cabeceras de seguridad en todas las respuestas. Sin Content-Security-Policy
// a proposito: con gtag (conversiones de Ads) y Turnstile una CSP mal armada
// rompe la medicion sin que se note; X-Frame-Options cubre el clickjacking.
const SEC_HEADERS = {
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "SAMEORIGIN",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

function withSecurity(res) {
  // Response.redirect y los assets traen headers inmutables: se copia.
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SEC_HEADERS)) {
    if (!out.headers.has(k)) out.headers.set(k, v);
  }
  return out;
}

export default {
  async fetch(request, env, ctx) {
    return withSecurity(await route(request, env, ctx));
  },
};

async function route(request, env, ctx) {
  {
    const url = new URL(request.url);
    const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
    const isCanonical = url.hostname === CANONICAL;

    // Los hostnames no canonicos (workers.dev) no se redirigen: siguen sirviendo
    // para verificar deploys, pero no compiten en el indice.
    if (!isCanonical && url.hostname.endsWith(".workers.dev")) {
      if (url.pathname === "/robots.txt") return text(ROBOTS_BLOCK, "text/plain");
      const res = await env.ASSETS.fetch(request);
      const out = new Response(res.body, res);
      out.headers.set("x-robots-tag", "noindex, nofollow");
      return out;
    }

    // En desarrollo local (.dev.vars con ENV=dev) no hay TLS ni dominio
    // canonico: se sirve directo. En produccion se fuerza https y apex.
    const isDev = env.ENV === "dev";
    const hostHeader = request.headers.get("host") || url.hostname;
    if (hostHeader === "www." + CANONICAL || (!isDev && proto !== "https")) {
      url.protocol = "https:";
      url.hostname = CANONICAL;
      return Response.redirect(url.toString(), 301);
    }

    // El dashboard de marketing vive en otro Worker (D1 propia y login).
    // Se pasa por service binding para no compartir rutas ni assets.
    if (env.DASHBOARD && (url.pathname === "/dashboard" || url.pathname.startsWith("/dashboard/"))) {
      return env.DASHBOARD.fetch(request);
    }

    if (url.pathname === "/api/e" && request.method === "POST") {
      const db = env.portafolio_db;
      if (!db) return new Response(null, { status: 204 });
      sweepRates(db, ctx);
      return handleEvent(request, db);
    }

    if (url.pathname === "/api/stats") {
      if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
      const db = env.portafolio_db;
      if (!db) return json({ error: "db_unavailable" }, 503);
      return handleStats(request, db, env);
    }

    if (url.pathname === "/baja") return bajaRoute(request, env);
    if (url.pathname.startsWith("/api/campaigns/")) return campaignRoute(request, env);

    if (url.pathname === "/api/chat") return handleChat(request, env, chatDeps(env, ctx));
    if (url.pathname === "/api/chat/brief") return handleChatBrief(request, env, chatDeps(env, ctx));
    if (url.pathname === "/api/chat/lead") return handleChatLead(request, env, chatDeps(env, ctx));

    if (url.pathname === "/api/agenda") {
      if (request.method === "GET") {
        const db = env.portafolio_db;
        if (!db) return json({ error: "db_unavailable" }, 503);
        return handleAgendaGet(db);
      }
      if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
      return handleAgendaPost(request, env, ctx);
    }

    if (url.pathname === "/api/contacto") {
      if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
      return handleContacto(request, env, ctx);
    }

    // La botella se dio de baja: 410 para que los buscadores la saquen del
    // indice en vez de seguir reintentando como con un 404.
    // Lo mismo para IVAVALA DOCUMENTS, que se saco el 05/12/2026.
    if (/^\/(en\/)?piezas\/botella(\.html)?\/?$/.test(url.pathname) || url.pathname.startsWith("/api/juegos/botella") || /^\/documents(\/|$)/.test(url.pathname)) {
      return new Response("Gone", { status: 410, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });
    }

    // WhatsApp sin el numero en el HTML: los botones apuntan a /wa?text=... y
    // el numero recien aparece en esta redireccion. Frena a los scrapers que
    // levantan telefonos del codigo de la pagina para spamear.
    if (url.pathname === "/wa") {
      const t = (url.searchParams.get("text") || "").slice(0, 600);
      const to = "https://wa.me/" + WA_NUMBER + (t ? "?text=" + encodeURIComponent(t) : "");
      return new Response(null, { status: 302, headers: { location: to, "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
    }

    // Los navegadores y Google piden /favicon.ico aunque el <link> apunte al
    // PNG: sin esto era el unico 404 "de verdad" del sitio (el resto es escaneo).
    if (url.pathname === "/favicon.ico") {
      return Response.redirect(new URL("/favicon.png", url).toString(), 301);
    }

    if (url.pathname === "/robots.txt") return text(ROBOTS_OK, "text/plain");
    if (url.pathname === "/llms.txt") return text(LLMS, "text/plain");
    if (url.pathname === "/sitemap.xml") return text(SITEMAP, "application/xml");

    // Bloques vivos de la landing (aviso, cupos y casos). Solo estas paginas:
    // el resto de los assets sigue saliendo directo.
    if (request.method === "GET" && LANDING_PAGES.has(url.pathname)) {
      return withAssetCache(url, await withLandingBlocks(request, env));
    }

    if (isPortalPath(url.pathname)) return handlePortal(request, env, ctx, portalDeps(env, ctx, url));

    return withAssetCache(url, await env.ASSETS.fetch(request));
  }
}

// Assets estaticos: los assets vienen con max-age=0 y cada visita revalida.
// Fuentes y CSS/JS con ?v= nunca cambian bajo la misma URL (se sube el ?v= al
// tocarlos): un año, immutable. Las imagenes no llevan version y a veces se
// reemplazan con el mismo nombre: una semana, para que un cambio llegue igual.
// El HTML queda como viene (revalida siempre).
function withAssetCache(url, res) {
  if (res.status !== 200) return res;
  const p = url.pathname;
  let cc = null;
  if (p.startsWith("/fonts/")) cc = "public, max-age=31536000, immutable";
  else if (/\.(css|js)$/.test(p) && url.searchParams.has("v")) cc = "public, max-age=31536000, immutable";
  else if (p.startsWith("/img/") || /\.(png|jpe?g|webp|avif|svg|ico)$/.test(p)) cc = "public, max-age=604800";
  if (!cc) return res;
  const out = new Response(res.body, res);
  out.headers.set("cache-control", cc);
  return out;
}
