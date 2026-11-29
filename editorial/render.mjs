// IVAVALA DOCUMENTS — plantillas. Todo sale como HTML completo desde el Worker:
// sin JS de cliente para leer (solo el beacon de analitica), sin dependencias.
import { DOCUMENTS } from "./index.mjs";
import { CATEGORIES, docPath, pad } from "./model.mjs";
import { cueId } from "./narration.mjs";

export const ORIGIN = "https://ivavala.com";
const CSS = "/documents.css?v=29";
const SECTION = "IVAVALA DOCUMENTS";
const TAGLINE = "Un archivo de ideas, investigaciones, observaciones y cosas que construimos.";
const AUTHOR = "Ignacio Vavala";
// Hay podcast solo si algun documento tiene audio. Sin audio no se anuncia un
// feed vacio en el <head>.
const HAS_AUDIO = DOCUMENTS.some((d) => d.audio);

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
const ANALYTICS = `<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18493149456"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','AW-18493149456');gtag('config','G-7QGFPLEEK1');</script>`;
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
<link rel="stylesheet" href="${CSS}">
<link rel="alternate" type="application/atom+xml" title="${SECTION}" href="${ORIGIN}/documents/feed.xml">
${HAS_AUDIO ? `<link rel="alternate" type="application/rss+xml" title="${SECTION} (podcast)" href="${ORIGIN}/documents/podcast.xml">` : ""}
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
<nav class="dc-wrap dc-foot-links" aria-label="Pie"><a href="/documents/">Archivo</a><a href="/">ivavala.com</a><a href="/proyectos/">Proyectos</a><a href="/#contacto">Contacto</a><a href="/documents/feed.xml">Feed</a></nav>
</footer>
${track ? BEACON : ""}
</body>
</html>`;
}

// ── archivo (/documents/) ─────────────────────────────────────────────────
function metaLine(d, { minutes = false } = {}) {
  const bits = [
    `<span class="dc-no">${d.lang === "en" ? "Document" : "Documento"} ${pad(d.number)}</span>`,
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
<span class="dc-row-no" aria-hidden="true">${pad(d.number)}</span>
<span class="dc-row-meta"><span class="dc-row-cat">${esc(catLabel(d))}</span><time datetime="${d.date}">${fmtDate(d.date, d.lang)}</time>${d.independent ? '<span class="dc-flag">Independiente</span>' : ""}${d.status === "draft" ? '<span class="dc-flag dc-flag--draft">Borrador</span>' : ""}</span>
<span class="dc-row-main"><span class="dc-row-t"${d.lang !== "es" ? ` lang="${d.lang}"` : ""}>${esc(d.title)}</span><span class="dc-row-ab"${d.lang !== "es" ? ` lang="${d.lang}"` : ""}>${esc(d.abstract)}</span></span>
<span class="dc-row-arr" aria-hidden="true">&#8594;</span>
</a>
</li>`;
}

function featuredBlock(d) {
  const c = d.cover;
  return `<article class="dc-feat">
<a class="dc-feat-a" href="${docPath(d)}">
${c ? `<span class="dc-feat-img"><img src="${esc(c.src)}" alt="${esc(c.alt)}" width="${c.width}" height="${c.height}"${c.srcset ? ` srcset="${esc(c.srcset)}" sizes="${esc(c.sizes || "(min-width:1000px) 560px, 100vw")}"` : ""} decoding="async" fetchpriority="high"></span>` : ""}
<span class="dc-feat-body">
<span class="dc-kick">${d.lang === "en" ? "Featured" : "Destacado"}</span>
<span class="dc-feat-no" aria-hidden="true">${pad(d.number)}</span>
<span class="dc-meta">${metaLine(d)}</span>
<span class="dc-feat-t">${esc(d.title)}</span>
<span class="dc-feat-ab">${esc(d.subtitle || d.abstract)}</span>
<span class="dc-more">${d.lang === "en" ? "Read" : "Leer"} &#8594;</span>
</span>
</a>
</article>`;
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
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -12% 0px'});[].forEach.call(d.querySelectorAll('.dc-line'),function(el){io.observe(el)})}else{[].forEach.call(d.querySelectorAll('.dc-line'),function(el){el.classList.add('in')})}
var t=d.querySelector('.dc-mast-t');if(!t||!matchMedia('(pointer: fine)').matches)return;
var ux=1,uy=1,tx=1,ty=1,raf=0;
function step(){ux+=(tx-ux)*.08;uy+=(ty-uy)*.08;t.style.setProperty('--ux',ux.toFixed(3));t.style.setProperty('--uy',uy.toFixed(3));raf=(Math.abs(tx-ux)>.002||Math.abs(ty-uy)>.002)?requestAnimationFrame(step):0}
function aim(x,y){var r=t.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=cx-x,dy=cy-y,m=Math.max(Math.abs(dx),Math.abs(dy),1);tx=Math.max(-1,Math.min(1,dx/m))*Math.min(1,Math.hypot(dx,dy)/260+.35);ty=Math.max(-1,Math.min(1,dy/m))*Math.min(1,Math.hypot(dx,dy)/260+.35);if(!raf)raf=requestAnimationFrame(step)}
addEventListener('pointermove',function(e){aim(e.clientX,e.clientY)},{passive:true});
d.addEventListener('pointerleave',function(){tx=1;ty=1;if(!raf)raf=requestAnimationFrame(step)});
})();</script>`;

const PURPOSES = [
  ["Investigación y opinión", "Observaciones, ensayos y lecturas sobre tecnología, software, economía, IA, cripto e infraestructura digital."],
  ["Proyectos reales", "Casos de trabajos hechos por IVAVALA: el problema, el contexto, las decisiones de diseño y de código, y lo que se aprendió."],
  ["Diseño especulativo", "Estudios conceptuales independientes sobre marcas, productos e industrias. Ninguno es un encargo ni está avalado por la marca."],
];

export function renderIndex(docs, { filter, dev }) {
  const inUse = [...new Set(docs.map((d) => d.category))];
  const list = filter ? docs.filter((d) => d.category === filter) : docs;
  const featured = !filter && docs.length > 2 ? docs.find((d) => d.featured) : null;
  const rest = featured ? list.filter((d) => d !== featured) : list;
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
<p class="dc-kick"><span class="dc-pip" aria-hidden="true"></span> Archivo editorial · ${published.length ? `${published.length} ${published.length === 1 ? "documento" : "documentos"}` : "en preparación"}</p>
<h1 class="dc-mast-t"><span class="dc-vh">IVAVALA </span>Documents</h1>
<div class="dc-mast-body">
<p class="dc-mast-lede">${TAGLINE}</p>
<p class="dc-mast-intro">Investigaciones, ensayos, observaciones técnicas, revisiones de proyectos, casos y exploraciones de diseño especulativo. Textos largos, escritos para leerse con tiempo, numerados en el orden en que se publican.</p>
</div>

</header>
<section class="dc-lines" aria-label="Qué se publica">
${PURPOSES.map(([t, d]) => `<div class="dc-line"><h2>${t}</h2><p>${d}</p></div>`).join("\n")}
</section>
${dev && docs.some((d) => d.status === "draft") ? `<p class="dc-devnote">Vista local: los borradores aparecen marcados y no salen en producción. <a href="/documents/?vista=publica">Ver como producción</a></p>` : ""}
${featured ? featuredBlock(featured) : ""}
<section class="dc-archive" aria-labelledby="dc-archive-h">
<div class="dc-archive-head">
<h2 id="dc-archive-h" class="dc-archive-t">${filter ? esc(CATEGORIES[filter].label) : "Archivo"}</h2>
${filters}
</div>
<ol class="dc-list" reversed>
${rest.length ? rest.map(row).join("\n") : filter ? `<li class="dc-row dc-row--empty"><div class="dc-row-a"><span class="dc-row-main"><span class="dc-row-ab">No hay documentos de este tipo todavía. <a href="/documents/">Ver todos</a></span></span></div></li>` : empty}
</ol>
</section>
<p class="dc-colophon">Cálido y resistente, como nuestras ideas.</p>
</div>
${INDEX_FX}`;

  return page({
    title: `${SECTION} — Archivo editorial | IVAVALA`,
    description: "Archivo editorial de IVAVALA: investigaciones, ensayos, observaciones técnicas, casos de proyectos reales y exploraciones de diseño especulativo.",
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
    String(html).replace(/<sup><a href="#ref-(\d+)">/g, (m, n) => {
      if (seen.has(n)) return m;
      seen.add(n);
      return `<sup><a id="cite-${n}" href="#ref-${n}" aria-label="Referencia ${n}">`;
    });
}

function renderBlocks(blocks, lang) {
  const cite = citer();
  let fig = 0;
  const ids = new Set();
  const toc = [];
  const html = blocks
    .map((b, bi) => {
      switch (b.t) {
        case "p":
          return `<p data-say="${cueId.block(bi)}">${cite(b.html)}</p>`;
        case "h2":
        case "h3": {
          let id = b.id || slugify(b.text);
          while (ids.has(id)) id += "-2";
          ids.add(id);
          if (b.t === "h2") toc.push({ id, text: b.text });
          return `<${b.t} id="${id}" data-say="${cueId.block(bi)}">${esc(b.text)}</${b.t}>`;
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
          return `<figure class="dc-quote" data-say="${cueId.block(bi)}"><blockquote${b.url ? ` cite="${esc(b.url)}"` : ""}><p>${b.html}</p></blockquote>${b.cite ? `<figcaption>${b.url ? `<a href="${esc(b.url)}"${linkAttrs(b.url)}>${esc(b.cite)}</a>` : esc(b.cite)}</figcaption>` : ""}</figure>`;
        case "pull":
          return `<p class="dc-pull" aria-hidden="true">${esc(b.text)}</p>`;
        case "ul":
        case "ol":
          return `<${b.t} class="dc-${b.t}">${b.items.map((i, j) => `<li data-say="${cueId.item(bi, j)}">${cite(i)}</li>`).join("")}</${b.t}>`;
        case "code":
          return `<figure class="dc-code">${b.lang ? `<span class="dc-code-lang">${esc(b.lang)}</span>` : ""}<pre><code${b.lang ? ` class="language-${esc(b.lang)}"` : ""}>${esc(b.code)}</code></pre>${b.caption ? `<figcaption>${b.caption}</figcaption>` : ""}</figure>`;
        case "note":
          return `<aside class="dc-note" data-say="${cueId.block(bi)}"><span class="dc-note-l">${esc(b.label || (lang === "en" ? "Note" : "Nota"))}</span>${b.html}</aside>`;
        case "hr":
          return `<hr class="dc-hr">`;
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

  const header = `<header class="dc-dhead${d.audio ? "" : " dc-dhead--solo"}">
<p class="dc-meta">${metaLine(d, { minutes: true })}</p>
<h1 class="dc-title" data-say="${cueId.title}">${esc(d.title)}</h1>
${d.subtitle ? `<p class="dc-thesis" data-say="${cueId.subtitle}">${esc(d.subtitle)}</p>` : ""}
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
</header>`;

  // Escuchar: version en audio (Piper, voz es_AR). Sin JS queda el <audio>
  // nativo; con JS, un reproductor propio con velocidad y controles en la
  // pantalla bloqueada (Media Session), para escucharlo viajando.
  const mins = d.audio ? Math.max(1, Math.round(d.audio.seconds / 60)) : 0;
  const listen = d.audio
    ? `<div class="dc-listen" data-title="${esc(d.title)}">
<button class="dc-play" type="button" aria-label="${en ? "Listen" : "Escuchar el documento"}"><span class="dc-play-i" aria-hidden="true"></span></button>
<div class="dc-listen-body">
<p class="dc-listen-t">${en ? "Listen" : "Escuchar"} <span>· ${mins} min</span></p>
<input class="dc-seek" type="range" min="0" max="${d.audio.seconds}" value="0" step="1" aria-label="${en ? "Position" : "Posición"}">
<p class="dc-listen-meta"><span class="dc-clock"><span class="dc-time">0:00</span> / ${Math.floor(d.audio.seconds / 60)}:${String(d.audio.seconds % 60).padStart(2, "0")}</span><a href="/documents/podcast.xml">Podcast</a><a href="${esc(d.audio.src)}" download>MP3</a></p>
</div>
<button class="dc-speed" type="button" aria-label="${en ? "Speed" : "Velocidad"}">1×</button>
<audio class="dc-audio" controls preload="none" src="${esc(d.audio.src)}"></audio>
${d.audio.cues?.length ? `<script type="application/json" class="dc-cues">${JSON.stringify(d.audio.cues).replace(/</g, "\\u003c")}</script>` : ""}
</div>`
    : "";
  const listenJs = d.audio
    ? `<script>(function(){
var w=document.querySelector('.dc-listen');if(!w)return;
var a=w.querySelector('audio'),b=w.querySelector('.dc-play'),r=w.querySelector('.dc-seek'),t=w.querySelector('.dc-time'),v=w.querySelector('.dc-speed'),S=[1,1.25,1.5,.85],k=0;
var box=w.querySelector('.dc-cues'),cues=[];
try{cues=box?JSON.parse(box.textContent):[]}catch(e){}
var live=[],current=-1,activeEl=null,raf=0,built=0,hold=0;
w.classList.add('on');a.controls=false;
// El texto se prepara recien al primer play: partir 1.500 palabras en spans
// al cargar cuesta layout y no aporta nada a quien viene a leer. Hasta que
// se escucha, la pagina es texto plano y el scroll no carga con eso.
function ensure(){if(built)return;built=1;build()}
// El seguimiento no manda sobre el scroll. Si la persona movio la rueda, el
// dedo o el teclado, se respeta su posicion por unos segundos.
function holdOn(){hold=performance.now()+6000}
[['wheel',holdOn],['touchstart',holdOn],['touchmove',holdOn]].forEach(function(x){addEventListener(x[0],x[1],{passive:true})});
addEventListener('keydown',function(e){if(/^(ArrowDown|ArrowUp|PageDown|PageUp|Home|End| |Spacebar)$/.test(e.key||''))holdOn()},{passive:true});
function follow(el){
 if(performance.now()<hold)return;
 var r=el.getBoundingClientRect();if(r.top>0&&r.bottom<innerHeight)return;
 el.scrollIntoView({behavior:'smooth',block:'center'})
}
function f(x){x=Math.floor(x||0);return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')}
function sync(){w.classList.toggle('playing',!a.paused)}
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
function visible(el){var r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}
function wrap(el){
var full='',walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
if(!n.nodeValue)return NodeFilter.FILTER_REJECT;
if(n.parentElement&&n.parentElement.closest('sup,script,style'))return NodeFilter.FILTER_REJECT;
return NodeFilter.FILTER_ACCEPT;
}}),nodes=[],n;
while(n=walker.nextNode())nodes.push(n);
nodes.forEach(function(node){
full+=node.nodeValue;
if(!node.nodeValue.trim())return;
var parts=node.nodeValue.split(/(\\s+)/),frag=document.createDocumentFragment();
parts.forEach(function(part){
if(!part)return;
if(/^\\s+$/.test(part)){frag.appendChild(document.createTextNode(part));return}
var s=document.createElement('span');s.className='dc-say-w';s.textContent=part;frag.appendChild(s);
});
node.parentNode.replaceChild(frag,node);
});
var words=[],cursor=0;
[].forEach.call(el.querySelectorAll('.dc-say-w'),function(s){
var at=full.indexOf(s.textContent,cursor);if(at<0)at=cursor;
var len=s.textContent.length;
words.push({el:s,w:Math.max(1,s.textContent.replace(/[^\\p{L}\\p{N}]/gu,'').length),start:at,end:at+len});
cursor=at+len;
});
el.dcSayText=full;
return words;
}
function build(){
var byId={};
[].forEach.call(document.querySelectorAll('[data-say]'),function(el){byId[el.getAttribute('data-say')]=el});
cues.forEach(function(c){
var el=byId[c.id];if(!el)return;
var words=wrap(el);if(!words.length)return;
var entry={cue:c,el:el,words:words,parts:null};
if(c.parts&&c.parts.length){
var text=el.dcSayText||el.textContent||'',sent=[];
try{var seg=new Intl.Segmenter('es',{granularity:'sentence'});[].forEach.call(seg.segment(text),function(x){sent.push({start:x.index,end:x.index+x.segment.length})})}catch(e){}
if(sent.length===c.parts.length){
var ci=0;
entry.parts=c.parts.map(function(p,si){
var s=sent[si],list=[];
while(ci<words.length&&words[ci].start<s.end){list.push(words[ci]);ci++}
return {cue:p,words:list};
});
}
}
live.push(entry);
});
live.sort(function(x,y){return x.cue.start-y.cue.start});
}
function clear(){if(activeEl)activeEl.classList.remove('is-on');activeEl=null}
function setCue(i){if(current>=0&&live[current])live[current].el.classList.remove('is-live');current=i;if(i>=0)live[i].el.classList.add('is-live')}
function update(now){
if(!live.length)return;
var i=-1;
for(var j=0;j<live.length;j++){if(now>=live[j].cue.start&&now<live[j].cue.end){i=j;break}}
if(i<0){if(now<live[0].cue.start||now>=live[live.length-1].cue.end){clear();setCue(-1)}return}
if(i!==current){clear();setCue(i);if(!a.paused&&!visible(live[i].el))follow(live[i].el)}
var e=live[i],part=null;
if(e.parts){for(var p=0;p<e.parts.length;p++){if(now>=e.parts[p].cue.start&&now<e.parts[p].cue.end){part=e.parts[p];break}}if(!part)part=e.parts[e.parts.length-1];if(part&&!part.words.length)part=null}
var list=part?part.words:e.words,from=part?part.cue.start:e.cue.start,to=part?part.cue.end:e.cue.end;
if(!list.length)return;
var total=list.reduce(function(s,x){return s+x.w},0),target=clamp((now-from)/(to-from),0,.999)*total,acc=0,idx=0;
for(var q=0;q<list.length;q++){acc+=list[q].w;if(target<acc){idx=q;break}}
if(activeEl!==list[idx].el){clear();activeEl=list[idx].el;activeEl.classList.add('is-on')}
}
function tick(){raf=0;if(a.paused)return;update(a.currentTime);raf=requestAnimationFrame(tick)}
function start(){if(!raf)raf=requestAnimationFrame(tick)}
b.addEventListener('click',function(){if(a.paused){a.play();setTimeout(ensure,80)}else a.pause()});
a.addEventListener('play',function(){sync();start()});
a.addEventListener('pause',function(){sync();if(raf){cancelAnimationFrame(raf);raf=0}});
a.addEventListener('ended',function(){sync();clear();setCue(-1)});
a.addEventListener('timeupdate',function(){r.value=a.currentTime;t.textContent=f(a.currentTime);r.style.setProperty('--p',(a.currentTime/(a.duration||r.max)*100)+'%');if(built)update(a.currentTime)});
a.addEventListener('seeked',function(){if(built)update(a.currentTime)});
r.addEventListener('input',function(){ensure();a.currentTime=+r.value;update(a.currentTime)});
v.addEventListener('click',function(){k=(k+1)%S.length;a.playbackRate=S[k];v.textContent=String(S[k]).replace('.',',')+'×'});
if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:w.dataset.title,artist:'IVAVALA',album:'IVAVALA Documents'});
[['play',function(){a.play()}],['pause',function(){a.pause()}],['seekbackward',function(){a.currentTime=Math.max(0,a.currentTime-15)}],['seekforward',function(){a.currentTime=a.currentTime+15}]].forEach(function(x){try{navigator.mediaSession.setActionHandler(x[0],x[1])}catch(e){}})}
})();</script>`
    : "";

  const cover = d.cover
    ? `<figure class="dc-cover">${img(d.cover, { priority: true })}${d.cover.caption ? `<figcaption>${d.cover.caption}</figcaption>` : ""}</figure>`
    : "";

  const tocHtml =
    toc.length >= 3
      ? `<nav class="dc-toc" aria-label="${en ? "Contents" : "Índice"}"><p class="dc-h-small">${en ? "Contents" : "Índice"}</p><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join("")}</ol></nav>`
      : "";

  // Marca en el indice la seccion que se esta leyendo (solo si hay indice).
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
<p class="dc-crumb"><a href="/documents/">${SECTION}</a> <span aria-hidden="true">/</span> ${pad(d.number)}</p>
${header}
${listen}
</div>
${cover}
<div class="dc-wrap dc-text">
${d.intro ? `<p class="dc-intro" data-say="${cueId.intro}">${d.intro}</p>` : ""}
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
${listenJs}`;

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

// ── podcast (/documents/podcast.xml) ────────────────────────────────────────
// RSS 2.0 con las etiquetas de Apple Podcasts. Cada documento publicado con
// audio es un episodio. Falta la portada cuadrada (itunes:image, 1400-3000 px)
// para poder dar de alta el podcast en el directorio de Apple.
export function renderPodcast(docs) {
  const x = (v) => esc(v);
  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const rfc822 = (iso) => {
    const dt = new Date(iso + "T12:00:00Z");
    return `${DAYS[dt.getUTCDay()]}, ${String(dt.getUTCDate()).padStart(2, "0")} ${MON[dt.getUTCMonth()]} ${dt.getUTCFullYear()} 12:00:00 +0000`;
  };
  return `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${SECTION}</title>
<link>${ORIGIN}/documents/</link>
<atom:link href="${ORIGIN}/documents/podcast.xml" rel="self" type="application/rss+xml"/>
<language>es</language>
<description>${x(TAGLINE)} Versión en audio de los documentos de IVAVALA.</description>
<itunes:author>IVAVALA</itunes:author>
<itunes:category text="Technology"/>
<itunes:explicit>false</itunes:explicit>
<itunes:type>episodic</itunes:type>
${docs
  .map(
    (d) => `<item>
<title>${x(`${pad(d.number)} — ${d.title}`)}</title>
<link>${ORIGIN}${docPath(d)}</link>
<guid isPermaLink="false">ivavala-documents-${pad(d.number)}</guid>
<pubDate>${rfc822(d.date)}</pubDate>
<description>${x(d.abstract)}</description>
<enclosure url="${ORIGIN}${x(d.audio.src)}" length="${d.audio.bytes}" type="audio/mpeg"/>
<itunes:duration>${d.audio.seconds}</itunes:duration>
<itunes:episode>${d.number}</itunes:episode>
</item>`,
  )
  .join("\n")}
</channel>
</rss>
`;
}
