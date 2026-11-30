// IVAVALA DOCUMENTS — plantillas. Todo sale como HTML completo desde el Worker:
// sin JS de cliente para leer (solo el beacon de analitica), sin dependencias.
import DOCS_CSS from "./documents.css";
import { ICONS, ICON_NAMES } from "./icons.mjs";
import { CATEGORIES, docPath, pad } from "./model.mjs";

export const ORIGIN = "https://ivavala.com";
const SECTION = "IVAVALA DOCUMENTS";
const TAGLINE = "Historias de internet y de cómo se construye, para entender lo que hay detrás de cada web.";
const AUTHOR = "Ignacio Vavala";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const strip = (html) => String(html ?? "").replace(/<[^>]*>/g, " ");
const slugify = (s) =>
  String(s)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const abs = (u) => (/^https?:\/\//.test(u) ? u : ORIGIN + u);
const ext = (u) => /^https?:\/\//.test(u) && !u.startsWith(ORIGIN);
const linkAttrs = (u) => (ext(u) ? ' target="_blank" rel="noopener"' : "");
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

const MONTHS = {
  es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
export function fmtDate(iso, lang = "es") {
  const [y, m, d] = iso.split("-").map(Number);
  const mo = (MONTHS[lang] || MONTHS.es)[m - 1];
  return lang === "en" ? `${mo} ${d}, ${y}` : `${d} ${mo} ${y}`;
}
const catLabel = (d) => {
  const c = CATEGORIES[d.category];
  return d.lang === "en" ? c.en : c.label;
};

function readingMinutes(d) {
  const parts = [d.intro];
  for (const b of d.body || []) parts.push(b.html, b.text, b.caption, b.code, ...(b.items || []));
  const words = strip(parts.filter(Boolean).join(" ")).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// ── esqueleto ───────────────────────────────────────────────────────────────
// La analitica es la misma que en el resto del sitio (gtag + beacon propio a
// /api/e), asi Documents entra en los mismos reportes.
const ANALYTICS = `<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'AW-18493149456');
  gtag('config', 'G-7QGFPLEEK1');
  (function(){
    var cargado = 0;
    function cargar(){
      if (cargado) return;
      cargado = 1;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=AW-18493149456';
      document.head.appendChild(s);
    }
    if (document.readyState === 'complete') setTimeout(cargar, 1200);
    else addEventListener('load', function(){ setTimeout(cargar, 1200) }, { once: true });
    ['pointerdown','keydown','wheel','touchstart'].forEach(function (e) {
      addEventListener(e, cargar, { once: true, passive: true });
    });
    setTimeout(cargar, 4000);
  })();
</script>`;
const BEACON = `<script>(function(){var b=JSON.stringify({n:'view',p:location.pathname,l:document.documentElement.lang==='en'?'en':'es',r:document.referrer});try{if(navigator.sendBeacon&&navigator.sendBeacon('/api/e',new Blob([b],{type:'application/json'})))return}catch(e){}try{fetch('/api/e',{method:'POST',body:b,headers:{'content-type':'application/json'},keepalive:true})}catch(e){}})();</script>`;

function page({ lang = "es", title, description, path, ogType = "website", ogImage, robots, published, modified, jsonld = [], body, current }) {
  const url = ORIGIN + path;
  const img = abs(ogImage || "/og.png?v=2");
  // Sin analitica solo en borradores (nofollow): un noindex publico se mide igual.
  const track = !/nofollow/.test(robots || "");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">\n` : ""}<link rel="canonical" href="${url}">
<link rel="preload" href="/fonts/space-grotesk-300-700-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/geist-mono-100-900-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<style>${DOCS_CSS}</style>
<link rel="alternate" type="application/atom+xml" title="${SECTION}" href="${ORIGIN}/documents/feed.xml">
<meta name="theme-color" content="#e4e0d9">
<meta property="og:site_name" content="IVAVALA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_AR"}">
${published ? `<meta property="article:published_time" content="${published}">\n` : ""}${modified ? `<meta property="article:modified_time" content="${modified}">\n` : ""}<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${jsonld.map(ld).join("\n")}
${track ? ANALYTICS : ""}
</head>
<body class="dc">
<a class="dc-skip" href="#contenido">${lang === "en" ? "Skip to content" : "Saltar al contenido"}</a>
<header class="dc-bar">
<div class="dc-wrap dc-bar-in">
<a class="dc-home" href="/" aria-label="IVAVALA — inicio"><span class="dc-mk" aria-hidden="true">IV</span><span class="dc-home-nm">IVAVALA</span></a>
<span class="dc-slash" aria-hidden="true">/</span>
<a class="dc-section" href="/documents/"${current === "index" ? ' aria-current="page"' : ""}>Documents</a>
<nav class="dc-bar-links" aria-label="IVAVALA"><a href="/proyectos/">Proyectos</a><a href="/#contacto">Contacto</a></nav>
</div>
</header>
<main id="contenido">
${body}
</main>
<footer class="dc-foot">
<nav class="dc-wrap dc-foot-links" aria-label="Pie"><a href="/documents/">Archivo</a><a href="/">ivavala.com</a><a href="/proyectos/">Proyectos</a><a href="/#contacto">Contacto</a></nav>
</footer>
${track ? BEACON : ""}
</body>
</html>`;
}

// ── archivo (/documents/) ─────────────────────────────────────────────────
function metaLine(d, { minutes = false } = {}) {
  const bits = [
    `<span class="dc-no">${esc(d.theme || (d.lang === "en" ? "Document" : "Documento") + " " + pad(d.number))}</span>`,
    `<span>${esc(catLabel(d))}</span>`,
    `<time datetime="${d.date}">${fmtDate(d.date, d.lang)}</time>`,
  ];
  if (minutes) bits.push(`<span>${readingMinutes(d)} min</span>`);
  if (d.independent) bits.push(`<span class="dc-flag">${d.lang === "en" ? "Independent study" : "Estudio independiente"}</span>`);
  if (d.status === "draft") bits.push(`<span class="dc-flag dc-flag--draft">Borrador · solo local</span>`);
  return bits.join('<span class="dc-dot" aria-hidden="true">·</span>');
}

function row(d) {
  return `<li class="dc-row">
<a class="dc-row-a" href="${docPath(d)}"${d.lang !== "es" ? ` hreflang="${d.lang}"` : ""}>
<span class="dc-row-theme">${esc(d.theme || catLabel(d))}</span>
<span class="dc-row-meta"><span class="dc-row-cat">${esc(catLabel(d))}</span><time datetime="${d.date}">${fmtDate(d.date, d.lang)}</time>${d.independent ? '<span class="dc-flag">Independiente</span>' : ""}${d.status === "draft" ? '<span class="dc-flag dc-flag--draft">Borrador</span>' : ""}</span>
<span class="dc-row-main"><span class="dc-row-t"${d.lang !== "es" ? ` lang="${d.lang}"` : ""}>${esc(d.title)}</span><span class="dc-row-ab"${d.lang !== "es" ? ` lang="${d.lang}"` : ""}>${esc(d.abstract)}</span></span>
<span class="dc-row-arr" aria-hidden="true">&#8594;</span>
</a>
</li>`;
}

// Ilustraciones de portada, en CSS: no pesan nada y se ven nítidas en
// cualquier pantalla. "layers" son las cuatro capas de la web apiladas como
// hojas; en el archivo se abren al pasar el puntero.
function posterArt(d) {
  const art = d.poster && d.poster.art;
  if (art === "layers")
    return `<span class="dc-art dc-art--layers" aria-hidden="true"><span class="dc-sh dc-sh1" style="--i:0"><b class="dc-sh-l">HTML · 1991</b><i class="dc-sh-g"><span>World Wide <u>Web</u></span></i></span><span class="dc-sh dc-sh2" style="--i:1"><b class="dc-sh-l">CSS · 1996</b><i class="dc-sh-g">Aa</i></span><span class="dc-sh dc-sh3" style="--i:2"><b class="dc-sh-l">JavaScript · 1995</b><i class="dc-sh-g"><span>onclick()</span></i></span><span class="dc-sh dc-sh4" style="--i:3"><b class="dc-sh-l">Frameworks · 2010</b><i class="dc-sh-g">&lt;App /&gt;</i></span></span>`;
  return `<span class="dc-art dc-art--num" aria-hidden="true"><span>${pad(d.number)}</span></span>`;
}

function card(d, { big = false } = {}) {
  const en = d.lang === "en";
  const hook = d.poster && d.poster.hook;
  return `<li class="dc-card${big ? " dc-card--big" : ""}">
<a class="dc-card-a" href="${docPath(d)}"${d.lang !== "es" ? ` hreflang="${d.lang}"` : ""}>
<span class="dc-card-art">${posterArt(d)}</span>
<span class="dc-card-body"${d.lang !== "es" ? ` lang="${d.lang}"` : ""}>
<span class="dc-card-meta"><span class="dc-no">${esc(d.theme || catLabel(d))}</span><span>${readingMinutes(d)} min</span>${d.independent ? `<span class="dc-flag">${en ? "Independent" : "Independiente"}</span>` : ""}${d.status === "draft" ? '<span class="dc-flag dc-flag--draft">Borrador</span>' : ""}</span>
${hook ? `<span class="dc-card-hook">${esc(hook)}</span><span class="dc-card-t">${esc(d.title)}</span>` : `<span class="dc-card-hook">${esc(d.title)}</span>`}
<span class="dc-card-ab">${esc(d.abstract)}</span>
<span class="dc-card-go">${en ? "Read it" : "Leelo"} <span aria-hidden="true">&#8594;</span></span>
</span>
</a>
</li>`;
}

// Destreza, solo en el archivo. Sin "reducir movimiento" y con mouse:
// - el canto de "Documents" se proyecta lejos del cursor, como si el cursor
//   fuera la luz (con inercia, y vuelve a su lugar al salir de la ventana);
// - las descripciones de la banda entran palabra por palabra una vez;
// - los titulos de la banda se parten en letras para la onda del hover.
const INDEX_FX = `<script>(function(){
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var d=document;
[].forEach.call(d.querySelectorAll('.dc-line h2'),function(h){var t=h.textContent;h.setAttribute('aria-label',t);var i=0;h.innerHTML='<span aria-hidden="true">'+t.split(' ').map(function(w){return '<span style="white-space:nowrap">'+w.split('').map(function(c){return '<span class="l" style="--i:'+(i++)+'">'+c+'</span>'}).join('')+'</span>'}).join(' ')+'</span>'});
d.documentElement.classList.add('fx');
[].forEach.call(d.querySelectorAll('.dc-line'),function(el,k){var p=el.querySelector('p');p.innerHTML=p.textContent.split(/(\\s+)/).map(function(w,i){return /^\\s+$/.test(w)?w:'<span class="w" style="--i:'+i+'">'+w+'</span>'}).join('');p.style.setProperty('--d0',(k*160)+'ms')});
var t=d.querySelector('.dc-mast-t');if(!t||!matchMedia('(pointer: fine)').matches)return;
var ux=1,uy=1,tx=1,ty=1,raf=0;
function step(){ux+=(tx-ux)*.08;uy+=(ty-uy)*.08;t.style.setProperty('--ux',ux.toFixed(3));t.style.setProperty('--uy',uy.toFixed(3));raf=(Math.abs(tx-ux)>.002||Math.abs(ty-uy)>.002)?requestAnimationFrame(step):0}
function aim(x,y){var r=t.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=cx-x,dy=cy-y,m=Math.max(Math.abs(dx),Math.abs(dy),1);tx=Math.max(-1,Math.min(1,dx/m))*Math.min(1,Math.hypot(dx,dy)/260+.35);ty=Math.max(-1,Math.min(1,dy/m))*Math.min(1,Math.hypot(dx,dy)/260+.35);if(!raf)raf=requestAnimationFrame(step)}
addEventListener('pointermove',function(e){aim(e.clientX,e.clientY)},{passive:true});
d.addEventListener('pointerleave',function(){tx=1;ty=1;if(!raf)raf=requestAnimationFrame(step)});
})();</script>`;

// Abrir un documento desde el archivo cuesta un viaje completo (latencia + HTML
// + CSS). Con Speculation Rules el navegador lo prefetchea cuando el puntero se
// apoya en la fila o cuando la fila lleva un rato a la vista, y el toque abre
// instantaneo. Si el navegador no soporta la API, no pasa nada: los <a> siguen
// siendo <a>.
const SPECULATION = `<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/documents/*"},"eagerness":"moderate"}]}</script>`;

export function renderIndex(docs, { filter, dev }) {
  const inUse = [...new Set(docs.map((d) => d.category))];
  const list = filter ? docs.filter((d) => d.category === filter) : docs;
  const published = docs.filter((d) => d.status === "published");

  const filters =
    inUse.length > 1
      ? `<nav class="dc-filters" aria-label="Filtrar por tipo"><a href="/documents/"${!filter ? ' aria-current="page"' : ""}>Todos</a>${Object.keys(CATEGORIES)
          .filter((k) => inUse.includes(k))
          .map((k) => `<a href="/documents/?tipo=${k}"${filter === k ? ' aria-current="page"' : ""}>${esc(CATEGORIES[k].label)}</a>`)
          .join("")}</nav>`
      : "";

  // Sin documentos publicados todavia: la primera fila es el lugar reservado
  // del 001, para que el archivo se lea como archivo y no como pagina vacia.
  const empty = `<li class="dc-row dc-row--empty">
<div class="dc-row-a">
<span class="dc-row-main"><span class="dc-row-t">El primer documento está en preparación.</span><span class="dc-row-ab">Mientras tanto, los trabajos en producción están en <a href="/proyectos/">proyectos</a>. Si querés enterarte cuando salga, el <a href="/documents/feed.xml">feed</a> ya está activo.</span></span>
</div>
</li>`;

  const body = `<div class="dc-wrap">
<header class="dc-mast">
<p class="dc-kick"><span class="dc-pip" aria-hidden="true"></span> Cultura de internet · ${published.length ? `${published.length} ${published.length === 1 ? "documento" : "documentos"}` : "en preparación"}</p>
<h1 class="dc-mast-t"><span class="dc-vh">IVAVALA </span>Documents</h1>
<div class="dc-mast-body">
<p class="dc-mast-lede">${TAGLINE}</p>
<p class="dc-mast-intro">Cada documento explica una idea con la misma tecnología de la que habla: se puede tocar, no solo leer. Los escribe Ignacio Vavala, el desarrollador detrás de IVAVALA.</p>
</div>

</header>
${dev && docs.some((d) => d.status === "draft") ? `<p class="dc-devnote">Vista local: los borradores aparecen marcados y no salen en producción. <a href="/documents/?vista=publica">Ver como producción</a></p>` : ""}
<section class="dc-archive" aria-labelledby="dc-archive-h">
<div class="dc-archive-head">
<h2 id="dc-archive-h" class="dc-archive-t">${filter ? esc(CATEGORIES[filter].label) : "Para leer y tocar"}</h2>
${filters}
</div>
${list.length ? `<ol class="dc-cards" reversed>${list.map((d, i) => card(d, { big: i === 0 && !filter })).join("\n")}</ol>` : filter ? `<ol class="dc-list"><li class="dc-row dc-row--empty"><div class="dc-row-a"><span class="dc-row-main"><span class="dc-row-ab">No hay documentos de este tipo todavía. <a href="/documents/">Ver todos</a></span></span></div></li></ol>` : `<ol class="dc-list">${empty}</ol>`}
</section>
<aside class="dc-bridge">
<p class="dc-bridge-k">¿Y esto de qué te sirve?</p>
<p class="dc-bridge-t">Lo que se cuenta acá es lo que uso para construir los sitios de mis clientes: rápidos, tuyos y hechos para durar.</p>
<p class="dc-bridge-go"><a class="dc-btn" href="/#precios">Ver planes y precios <span aria-hidden="true">&#8594;</span></a><a class="dc-btn dc-btn--ghost" href="/proyectos/">Ver proyectos</a></p>
</aside>
<p class="dc-colophon">Cálido y resistente, como nuestras ideas.</p>
</div>
${INDEX_FX}
<script>document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.dc-bridge a')){var b=JSON.stringify({n:'cta:documents',p:location.pathname,l:'es',r:document.referrer});try{navigator.sendBeacon('/api/e',new Blob([b],{type:'application/json'}))}catch(err){}}})</script>
${SPECULATION}`;

  return page({
    title: `${SECTION} — Archivo editorial | IVAVALA`,
    description: "Historias de internet y de cómo se construye, para entender lo que hay detrás de cada web, con demos que se pueden tocar. Por Ignacio Vavala, desarrollador web.",
    path: "/documents/",
    current: "index",
    // Las vistas filtradas canonizan al archivo entero y no se indexan solas.
    // Sin documentos publicados el archivo es casi vacio: fuera del indice
    // hasta que salga el primero (se activa solo, no hay que tocar nada).
    robots: filter || !published.length ? "noindex, follow" : null,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: SECTION,
        description: TAGLINE,
        url: `${ORIGIN}/documents/`,
        inLanguage: "es",
        isPartOf: { "@type": "WebSite", name: "IVAVALA", url: ORIGIN + "/" },
        publisher: { "@type": "Organization", name: "IVAVALA", url: ORIGIN + "/", logo: ORIGIN + "/apple-touch-icon.png" },
        ...(published.length
          ? {
              mainEntity: {
                "@type": "ItemList",
                itemListElement: published.map((d, i) => ({ "@type": "ListItem", position: i + 1, url: ORIGIN + docPath(d), name: d.title })),
              },
            }
          : {}),
      },
    ],
    body,
  });
}

// ── bloques ───────────────────────────────────────────────────────────────
function img(b, { priority = false } = {}) {
  return `<img src="${esc(b.src)}" alt="${esc(b.alt)}" width="${b.width}" height="${b.height}"${b.srcset ? ` srcset="${esc(b.srcset)}" sizes="${esc(b.sizes || "(min-width:760px) 680px, 100vw")}"` : ""} ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function caption(n, b, lang) {
  if (!b.caption && !b.credit) return "";
  const lab = lang === "en" ? "Fig." : "Fig.";
  return `<figcaption><span class="dc-fig-n">${lab} ${n}</span>${b.caption ? ` ${b.caption}` : ""}${b.credit ? ` <span class="dc-credit">${esc(b.credit)}</span>` : ""}</figcaption>`;
}

// Llamadas a referencias: <sup><a href="#ref-N">N</a></sup> recibe un id
// (la primera vez que aparece cada N) para que la referencia tenga un "volver".
function citer() {
  const seen = new Set();
  return (html) =>
    String(html)
      // La llamada a la referencia va antes del signo, no detras: "...Language." +
      // sup queda como un 1 pegado al punto vacio. Se mueve adelante.
      .replace(/([.,;:!?])\s*(<sup><a href="#ref-\d+">\d+<\/a><\/sup>)/g, "$2$1")
      .replace(/<sup><a href="#ref-(\d+)">/g, (m, n) => {
        if (seen.has(n)) return m;
        seen.add(n);
        return `<sup><a id="cite-${n}" href="#ref-${n}" aria-label="Referencia ${n}">`;
      });
}

// ── demo de capas ──────────────────────────────────────────────────────────
// Una misma pagina chica (una panaderia de barrio) en tres estados: solo HTML,
// HTML + CSS, y HTML + CSS + JavaScript. Va en un iframe con srcdoc: en la capa
// 1 el navegador la dibuja con sus estilos de fabrica, como en 1991, sin que la
// hoja del sitio se meta. sandbox sin allow-same-origin: el demo no ve la pagina.
const LAYER_HTML = `<header><h1>Panadería del Barrio</h1><p>Pan de masa madre, todos los días desde las 7.</p></header>
<h2>Hoy en el mostrador</h2>
<ul>
<li><span>Hogaza de masa madre</span> <b>$4.500</b> <button type="button">Agregar</button></li>
<li><span>Medialunas, la docena</span> <b>$6.000</b> <button type="button">Agregar</button></li>
<li><span>Pan de campo</span> <b>$3.800</b> <button type="button">Agregar</button></li>
</ul>
<p id="pedido">Tu pedido está vacío.</p>`;
const LAYER_CSS = `body{margin:0;padding:22px;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;background:#f6efe4;color:#2a2018}
header{background:#2547f5;color:#fff;border-radius:14px;padding:18px 20px;margin-bottom:18px}
h1{margin:0;font-size:22px;letter-spacing:-.02em}
header p{margin:4px 0 0;opacity:.85;font-size:14px}
h2{margin:0 0 8px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#8a7560}
ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
li{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:10px;background:#fff;box-shadow:0 1px 0 rgba(42,32,24,.08)}
li span{flex:1}
b{font-variant-numeric:tabular-nums}
button{border:0;border-radius:999px;background:#2a2018;color:#fff;font:600 13px system-ui,sans-serif;padding:7px 13px;cursor:pointer;transition:background .2s}
button:hover{background:#2547f5}
#pedido{margin:16px 0 0;padding:10px 12px;border:1px dashed #c9b8a3;border-radius:10px;font-size:14px;color:#5b4a3a}`;
const LAYER_JS = `var n=0,t=0,el=document.getElementById('pedido');
document.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){
var li=b.parentNode;n++;t+=+li.querySelector('b').textContent.replace(/\\D/g,'');
el.textContent='Tu pedido: '+n+(n===1?' producto':' productos')+' · $'+t.toLocaleString('es-AR');
b.textContent='Sumado';setTimeout(function(){b.textContent='Agregar'},900);
parent.postMessage('dc-layers','*');});});`;
const layerDoc = (l) =>
  `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${l >= 2 ? `<style>${LAYER_CSS}</style>` : ""}</head><body>${LAYER_HTML}${l >= 3 ? `<script>${LAYER_JS}</script>` : ""}</body></html>`;
const LAYER_STEPS = [
  { k: "HTML", txt: "Solo HTML: el navegador ya sabe qué es un título, una lista y un botón. Se ve como en 1991, pero se entiende. El botón todavía no hace nada." },
  { k: "+ CSS", txt: "Con CSS: el mismo documento, vestido. No cambió ni una línea del HTML; cambió cómo se ve." },
  { k: "+ JavaScript", txt: "Con JavaScript: ahora el botón suma al pedido. La lógica va solo donde hace falta." },
];

function layersBlock(b) {
  const data = JSON.stringify(LAYER_STEPS.map((x, i) => ({ ...x, doc: layerDoc(i + 1) }))).replace(/</g, "\\u003c");
  return `<figure class="dc-layers dc-wide" data-l="3">
<div class="dc-layers-head"><p class="dc-layers-k">Probalo</p><p class="dc-layers-t">Una página web se arma por capas. Tocá cada botón y mirá cómo cambia:</p>
<div class="dc-layers-ctl" role="group" aria-label="Capas de la página">${LAYER_STEPS.map((x, i) => `<button type="button" data-l="${i + 1}" aria-pressed="${i === 2}"><span>${i + 1}</span>${esc(x.k)}</button>`).join("")}</div></div>
<div class="dc-layers-stage"><iframe title="Demo: una página con sus capas" sandbox="allow-scripts" loading="lazy" srcdoc="${esc(layerDoc(3))}"></iframe></div>
<figcaption class="dc-layers-cap" aria-live="polite">${esc(LAYER_STEPS[2].txt)}</figcaption>
<script type="application/json" class="dc-layers-data">${data}</script>
</figure>`;
}

// ── vida de cada tecnologia ───────────────────────────────────────────────
function lifespanBlock(b, lang) {
  const from = b.from, to = b.to, span = to - from;
  const pct = (y) => (((y - from) / span) * 100).toFixed(2);
  const ticks = [];
  for (let y = Math.ceil(from / 10) * 10; y <= to; y += 10) ticks.push(`<span style="left:${pct(y)}%">${y}</span>`);
  const now = lang === "en" ? "today" : "hoy";
  return `<figure class="dc-life dc-wide">
<ol class="dc-life-rows">${b.items
    .map((it) => {
      const alive = !it.end;
      const end = it.end || to;
      return `<li class="dc-life-row${alive ? " is-alive" : " is-dead"}"><span class="dc-life-n">${esc(it.name)}<small>${it.start}${alive ? ` &#8594; ${now}` : `–${it.end}`}</small></span><span class="dc-life-track"><span class="dc-life-bar" style="left:${pct(it.start)}%;width:${(((end - it.start) / span) * 100).toFixed(2)}%"></span></span></li>`;
    })
    .join("")}</ol>
<div class="dc-life-axis" aria-hidden="true"><span class="dc-life-pad"></span><span class="dc-life-ticks">${ticks.join("")}</span></div>
${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}
</figure>`;
}

// ── cierre que lleva a contratar ──────────────────────────────────────────
function ctaBlock(b) {
  const a = (x, cls) => `<a class="${cls}" href="${esc(x.href)}"${linkAttrs(x.href)}>${esc(x.label)}${cls === "dc-btn" ? ' <span aria-hidden="true">&#8594;</span>' : ""}</a>`;
  return `<aside class="dc-cta dc-wide"><p class="dc-cta-k"><span class="dc-mk" aria-hidden="true">IV</span> Ignacio Vavala · desarrollo web</p><p class="dc-cta-t">${esc(b.title)}</p><p class="dc-cta-p">${b.html}</p><p class="dc-cta-go">${a(b.primary, "dc-btn")}${b.secondary ? a(b.secondary, "dc-btn dc-btn--ghost") : ""}</p></aside>`;
}

function renderBlocks(blocks, lang) {
  const cite = citer();
  let fig = 0;
  const ids = new Set();
  const toc = [];
  const html = blocks
    .map((b) => {
      switch (b.t) {
        case "p":
          return `<p>${cite(b.html)}</p>`;
        case "h2":
        case "h3": {
          let id = b.id || slugify(b.text);
          while (ids.has(id)) id += "-2";
          ids.add(id);
          if (b.t === "h2") toc.push({ id, text: b.text });
          // Capitulo: el año grande arriba y el titulo con el aspecto de su capa.
          if (b.t === "h2" && (b.year || b.era))
            return `<h2 id="${id}" class="dc-ch"${b.era ? ` data-era="${esc(b.era)}"` : ""}>${b.year ? `<span class="dc-ch-y">${esc(b.year)}</span>` : ""}<span class="dc-ch-t">${esc(b.text)}</span></h2>`;
          return `<${b.t} id="${id}">${esc(b.text)}</${b.t}>`;
        }
        case "figure":
          fig++;
          return `<figure class="dc-fig${b.wide ? " dc-wide" : ""}">${img(b)}${caption(fig, b, lang)}</figure>`;
        case "video": {
          fig++;
          const attrs = [
            "controls",
            "playsinline",
            'preload="none"',
            `width="${b.width}"`,
            `height="${b.height}"`,
            b.poster ? `poster="${esc(b.poster)}"` : "",
            b.loop ? "loop" : "",
            b.muted ? "muted" : "",
          ].filter(Boolean);
          const srcs = (b.sources || []).map((s) => `<source src="${esc(s.src)}" type="${esc(s.type)}">`).join("");
          return `<figure class="dc-fig dc-video${b.wide ? " dc-wide" : ""}"><video ${attrs.join(" ")}>${srcs}<a href="${esc((b.sources || [])[0]?.src || "")}">${lang === "en" ? "Download video" : "Descargar el video"}</a></video>${caption(fig, b, lang)}</figure>`;
        }
        case "embed": {
          fig++;
          const src =
            b.provider === "vimeo"
              ? `https://player.vimeo.com/video/${encodeURIComponent(b.id)}?dnt=1`
              : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.id)}`;
          return `<figure class="dc-fig dc-embed${b.wide ? " dc-wide" : ""}"><div class="dc-embed-box" style="aspect-ratio:${esc(b.ratio || "16/9")}"><iframe src="${src}" title="${esc(b.title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>${caption(fig, b, lang)}</figure>`;
        }
        case "quote":
          return `<figure class="dc-quote"><blockquote${b.url ? ` cite="${esc(b.url)}"` : ""}><p>${b.html}</p></blockquote>${b.cite ? `<figcaption>${b.url ? `<a href="${esc(b.url)}"${linkAttrs(b.url)}>${esc(b.cite)}</a>` : esc(b.cite)}</figcaption>` : ""}</figure>`;
        case "pull":
          return `<p class="dc-pull" aria-hidden="true">${esc(b.text)}</p>`;
        case "ul":
        case "ol":
          return `<${b.t} class="dc-${b.t}">${b.items.map((i, j) => `<li>${cite(i)}</li>`).join("")}</${b.t}>`;
        case "code":
          return `<figure class="dc-code">${b.lang ? `<span class="dc-code-lang">${esc(b.lang)}</span>` : ""}<pre><code${b.lang ? ` class="language-${esc(b.lang)}"` : ""}>${esc(b.code)}</code></pre>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}</figure>`;
        case "note":
          return `<aside class="dc-note"><span class="dc-note-l">${esc(b.label || (lang === "en" ? "Note" : "Nota"))}</span>${b.html}</aside>`;
        case "stack":
          // Marcas de las tecnologias del tramo: suma contexto sin robar lectura.
          return `<ul class="dc-stack">${b.items
            .map((it) => {
              const key = typeof it === "string" ? it : it.icon || it.name;
              const name = typeof it === "string" ? ICON_NAMES[key] || it : it.name;
              const icon = ICONS[key];
              return `<li>${icon ? `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="fill:${icon.color}"><path d="${icon.path}"/></svg>` : ""}<span>${esc(name)}</span></li>`;
            })
            .join("")}</ul>`;
        case "hr":
          return `<hr class="dc-hr">`;
        case "layers":
          return layersBlock(b);
        case "lifespan":
          return lifespanBlock(b, lang);
        case "cta":
          return ctaBlock(b);
        default:
          return "";
      }
    })
    .join("\n");
  return { html, toc };
}

// ── documento (/documents/NNN-slug) ───────────────────────────────────────
export function renderDocument(d, all, { dev }) {
  const lang = d.lang || "es";
  const en = lang === "en";
  const { html, toc } = renderBlocks(d.body || [], lang);
  const cited = new Set([...html.matchAll(/id="cite-(\d+)"/g)].map((m) => m[1]));
  const others = all.filter((x) => x !== d);
  let related = (d.related || []).map((n) => others.find((x) => x.number === n)).filter(Boolean);
  if (!related.length) related = others.filter((x) => x.category === d.category).slice(0, 2);
  const older = all.find((x) => x.number < d.number);
  const newer = [...all].reverse().find((x) => x.number > d.number);
  const subject = d.independent && esc(d.independent.subject);
  const pub = d.status === "published";

  const header = `<header class="dc-dhead${d.poster ? " dc-dhead--art" : ""}">
<div class="dc-dhead-tx">
<p class="dc-meta">${metaLine(d, { minutes: true })}</p>
${d.poster && d.poster.hook ? `<p class="dc-hook">${esc(d.poster.hook)}</p>` : ""}
<h1 class="dc-title">${esc(d.title)}</h1>
${d.subtitle ? `<p class="dc-thesis">${esc(d.subtitle)}</p>` : ""}
${d.project ? `<p class="dc-project">${en ? "Project" : "Proyecto"}: <a href="${esc(d.project.url)}"${linkAttrs(d.project.url)}>${esc(d.project.name)} &#8599;</a></p>` : ""}
${
  d.independent
    ? `<p class="dc-disclaimer" role="note"><strong>${en ? "Independent conceptual study." : "Estudio conceptual independiente."}</strong> ${
        en
          ? `Not commissioned, affiliated with or endorsed by ${subject}. Trademarks belong to their respective owners.`
          : `No fue encargado por ${subject} ni está asociado ni avalado por ${subject}. Las marcas mencionadas pertenecen a sus titulares.`
      }</p>`
    : ""
}
</div>
${d.poster ? `<div class="dc-dhead-art">${posterArt(d)}</div>` : ""}
</header>`;


  const cover = d.cover
    ? `<figure class="dc-cover">${img(d.cover, { priority: true })}${d.cover.caption ? `<figcaption>${d.cover.caption}</figcaption>` : ""}</figure>`
    : "";

  const tocHtml =
    toc.length >= 3
      ? `<nav class="dc-toc" aria-label="${en ? "Contents" : "Índice"}"><p class="dc-h-small">${en ? "Contents" : "Índice"}</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>`
      : "";

  // Marca en el indice la seccion que se esta leyendo (solo si hay indice).
  // Lo que se mueve en el documento esta atado a la lectura, nada ambiental:
  // - barra de progreso arriba;
  // - el demo de capas (botones que cambian el srcdoc del iframe);
  // - las barras de "vida" crecen cuando entran a la vista;
  // - una llamada a referencia abre la fuente ahi mismo, sin saltar al pie;
  // - los clics del cierre se miden (beacon propio + conversion de WhatsApp).
  const docJs = `<script>(function(){
var d=document,rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ev(n){var b=JSON.stringify({n:n,p:location.pathname,l:d.documentElement.lang==='en'?'en':'es',r:d.referrer});try{if(navigator.sendBeacon&&navigator.sendBeacon('/api/e',new Blob([b],{type:'application/json'})))return}catch(e){}try{fetch('/api/e',{method:'POST',body:b,headers:{'content-type':'application/json'},keepalive:true})}catch(e){}}
var bar=d.createElement('div');bar.className='dc-prog';bar.setAttribute('aria-hidden','true');d.body.appendChild(bar);
var art=d.querySelector('.dc-doc'),raf=0;function prog(){raf=0;var r=art.getBoundingClientRect(),h=r.height-innerHeight;bar.style.transform='scaleX('+Math.max(0,Math.min(1,h>0?-r.top/h:1))+')'}
addEventListener('scroll',function(){if(!raf)raf=requestAnimationFrame(prog)},{passive:true});prog();
[].forEach.call(d.querySelectorAll('.dc-layers'),function(f){var data=JSON.parse(f.querySelector('.dc-layers-data').textContent),fr=f.querySelector('iframe'),cap=f.querySelector('.dc-layers-cap'),bs=f.querySelectorAll('.dc-layers-ctl button'),used=0;
f.classList.add('is-live');
[].forEach.call(bs,function(b){b.addEventListener('click',function(){var l=+b.getAttribute('data-l');if(+f.getAttribute('data-l')===l)return;f.setAttribute('data-l',l);[].forEach.call(bs,function(x){x.setAttribute('aria-pressed',x===b)});fr.srcdoc=data[l-1].doc;cap.textContent=data[l-1].txt;if(!used){used=1;ev('doc:layers')}})})});
addEventListener('message',function(e){if(e.data==='dc-layers'&&!window.__dcl){window.__dcl=1;ev('doc:layers:js')}});
var lifes=d.querySelectorAll('.dc-life');if(lifes.length&&'IntersectionObserver' in window&&!rm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -20% 0px'});[].forEach.call(lifes,function(l){l.classList.add('arm');io.observe(l)})}
var pop=d.createElement('div');pop.className='dc-pop';pop.setAttribute('role','dialog');pop.hidden=true;d.body.appendChild(pop);var cur=null;
function close(){pop.hidden=true;if(cur)cur.setAttribute('aria-expanded','false');cur=null}
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('sup a[href^="#ref-"]');if(a){var li=d.getElementById(a.getAttribute('href').slice(1));if(!li)return;e.preventDefault();if(cur===a){close();return}close();cur=a;a.setAttribute('aria-expanded','true');var c=li.cloneNode(true);var bk=c.querySelector('.dc-ref-back');if(bk)bk.remove();pop.innerHTML='<span class="dc-pop-n">['+a.textContent+']</span>'+c.innerHTML;pop.hidden=false;var r=a.getBoundingClientRect(),w=Math.min(340,innerWidth-24);pop.style.width=w+'px';pop.style.left=Math.max(12,Math.min(r.left+scrollX-w/2,scrollX+innerWidth-w-12))+'px';pop.style.top=(r.bottom+scrollY+10)+'px';return}if(cur&&!pop.contains(e.target))close();
var ct=e.target.closest&&e.target.closest('.dc-cta a');if(ct){if(/wa\.me/.test(ct.href)){ev('whatsapp_click:documents');try{gtag('event','conversion',{send_to:'AW-18493149456/27xPCOGooJkdEJCinPJE'});gtag('event','whatsapp_click')}catch(err){}}else ev('cta:documents')}
var br=e.target.closest&&e.target.closest('.dc-bridge a');if(br)ev('cta:documents')});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&cur){var a=cur;close();a.focus()}});
})();</script>`;

  const tocJs = tocHtml
    ? `<script>(function(){if(!('IntersectionObserver' in window))return;var links={};[].forEach.call(document.querySelectorAll('.dc-toc a'),function(a){links[a.getAttribute('href').slice(1)]=a});var cur;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(cur)cur.removeAttribute('aria-current');cur=links[e.target.id];if(cur)cur.setAttribute('aria-current','true')}})},{rootMargin:'0px 0px -70% 0px'});[].forEach.call(document.querySelectorAll('.dc-text h2[id]'),function(h){if(links[h.id])io.observe(h)})})();</script>`
    : "";

  const refs = d.references?.length
    ? `<section class="dc-refs" aria-labelledby="dc-refs-h"><h2 id="dc-refs-h" class="dc-h-small">${en ? "References" : "Referencias y fuentes"}</h2><ol>${d.references
        .map(
          (r, i) =>
            `<li id="ref-${i + 1}">${r.url ? `<a href="${esc(r.url)}"${linkAttrs(r.url)}>${esc(r.title)}</a>` : `<span>${esc(r.title)}</span>`}${r.publisher ? `<span class="dc-ref-src">${esc(r.publisher)}${r.date ? `, ${esc(r.date)}` : ""}</span>` : ""}${cited.has(String(i + 1)) ? ` <a class="dc-ref-back" href="#cite-${i + 1}" aria-label="${en ? "Back to text" : "Volver al texto"}">&#8617;</a>` : ""}</li>`,
        )
        .join("")}</ol></section>`
    : "";

  const projects = d.relatedProjects?.length
    ? `<section class="dc-rproj" aria-labelledby="dc-rproj-h"><h2 id="dc-rproj-h" class="dc-h-small">${en ? "Related projects" : "Proyectos relacionados"}</h2><ul>${d.relatedProjects
        .map((p) => `<li><a href="${esc(p.url)}"${linkAttrs(p.url)}>${esc(p.name)}${ext(p.url) ? " &#8599;" : ""}</a>${p.note ? `<span>${esc(p.note)}</span>` : ""}</li>`)
        .join("")}</ul></section>`
    : "";

  // Cierre: solo el dato de archivo. La marca ya esta en la barra y el pie.
  const signature = `<p class="dc-sign">${en ? "Document" : "Documento"} ${pad(d.number)}, ${en ? "published" : "publicado el"} <time datetime="${d.date}">${fmtDate(d.date, lang)}</time>${d.updated ? `, ${en ? "updated" : "actualizado el"} <time datetime="${d.updated}">${fmtDate(d.updated, lang)}</time>` : ""}.</p>`;

  const relatedHtml = related.length
    ? `<section class="dc-related" aria-labelledby="dc-rel-h"><h2 id="dc-rel-h" class="dc-h-small">${en ? "Related documents" : "Documentos relacionados"}</h2><ol class="dc-list">${related.map(row).join("")}</ol></section>`
    : "";

  const pager = `<nav class="dc-pager" aria-label="${en ? "More documents" : "Más documentos"}">
${older ? `<a class="dc-pager-a" href="${docPath(older)}" rel="prev"><span class="dc-h-small">&#8592; ${pad(older.number)}</span><span>${esc(older.title)}</span></a>` : "<span></span>"}
<a class="dc-pager-back" href="/documents/">${en ? "Archive" : "Volver al archivo"}</a>
${newer ? `<a class="dc-pager-a dc-pager-a--next" href="${docPath(newer)}" rel="next"><span class="dc-h-small">${pad(newer.number)} &#8594;</span><span>${esc(newer.title)}</span></a>` : "<span></span>"}
</nav>`;

  const body = `${!pub && dev ? `<div class="dc-wrap"><p class="dc-devnote">Borrador: se ve solo en local (ENV=dev). En producción esta URL da 404.</p></div>` : ""}
<article class="dc-doc" lang="${lang}">
<div class="dc-wrap dc-text dc-headgrid">
${header}
</div>
${cover}
<div class="dc-wrap dc-text">
${d.intro ? `<p class="dc-intro">${d.intro}</p>` : ""}
${tocHtml}
${html}
${refs}
${projects}
${signature}
</div>
</article>
<div class="dc-wrap">
${relatedHtml}
${pager}
</div>
${tocJs}
${docJs}`;

  const url = ORIGIN + docPath(d);
  return page({
    lang,
    title: `${d.title} — ${SECTION} ${pad(d.number)}`,
    description: d.abstract,
    path: docPath(d),
    ogType: "article",
    ogImage: d.ogImage || d.cover?.src,
    robots: pub ? null : "noindex, nofollow",
    published: d.date,
    modified: d.updated,
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": d.category === "case-studies" || d.category === "research" ? "Article" : "BlogPosting",
        headline: d.title,
        ...(d.subtitle ? { alternativeHeadline: d.subtitle } : {}),
        description: d.abstract,
        inLanguage: lang,
        datePublished: d.date,
        dateModified: d.updated || d.date,
        url,
        mainEntityOfPage: url,
        articleSection: CATEGORIES[d.category].en,
        image: abs(d.ogImage || d.cover?.src || "/og.png?v=2"),
        author: { "@type": "Person", name: AUTHOR, url: ORIGIN + "/" },
        publisher: { "@type": "Organization", name: "IVAVALA", url: ORIGIN + "/", logo: ORIGIN + "/apple-touch-icon.png" },
        isPartOf: { "@type": "CollectionPage", name: SECTION, url: `${ORIGIN}/documents/` },
        ...(d.project ? { about: { "@type": "CreativeWork", name: d.project.name, url: d.project.url } } : {}),
        ...(d.references?.length ? { citation: d.references.map((r) => r.url || r.title) } : {}),
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "IVAVALA", item: ORIGIN + "/" },
          { "@type": "ListItem", position: 2, name: "Documents", item: `${ORIGIN}/documents/` },
          { "@type": "ListItem", position: 3, name: d.title, item: url },
        ],
      },
    ],
    body,
  });
}

export function renderNotFound() {
  return page({
    title: `Documento no encontrado — ${SECTION}`,
    description: "Este documento no existe o todavía no se publicó.",
    path: "/documents/",
    robots: "noindex, follow",
    body: `<div class="dc-wrap dc-404"><p class="dc-kick">Error 404</p><h1 class="dc-title">Este documento no existe, o todavía no se publicó.</h1><p><a href="/documents/">Volver al archivo &#8594;</a></p></div>`,
  });
}

// ── feed Atom (/documents/feed.xml) ─────────────────────────────────────────
export function renderFeed(docs) {
  const x = (s) => esc(s);
  const updated = docs.length ? `${docs.map((d) => d.updated || d.date).sort().pop()}T00:00:00Z` : "2026-11-29T00:00:00Z";
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="es">
<title>${SECTION}</title>
<subtitle>${x(TAGLINE)}</subtitle>
<link href="${ORIGIN}/documents/"/>
<link rel="self" href="${ORIGIN}/documents/feed.xml"/>
<id>${ORIGIN}/documents/</id>
<updated>${updated}</updated>
<author><name>${AUTHOR}</name><uri>${ORIGIN}/</uri></author>
${docs
  .map(
    (d) => `<entry>
<title>${x(`${pad(d.number)} — ${d.title}`)}</title>
<link href="${ORIGIN}${docPath(d)}"/>
<id>${ORIGIN}${docPath(d)}</id>
<published>${d.date}T00:00:00Z</published>
<updated>${d.updated || d.date}T00:00:00Z</updated>
<category term="${d.category}" label="${x(CATEGORIES[d.category].label)}"/>
<summary>${x(d.abstract)}</summary>
</entry>`,
  )
  .join("\n")}
</feed>
`;
}

