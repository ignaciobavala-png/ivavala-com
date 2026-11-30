// IVAVALA DOCUMENTS — modelo de un documento.
//
// Cada documento es un modulo en editorial/docs/ que exporta por default un
// objeto con esta forma. El Worker lo renderiza en /documents/<NNN>-<slug>;
// no hay base de datos ni build: se agrega el archivo, se registra en
// editorial/index.mjs y se deploya. Detalle y ejemplos en editorial/README.md.
//
// {
//   number: 1,                      // entero unico; se muestra como "001"
//   slug: "software-y-la-industria",// minusculas, numeros y guiones
//   status: "draft" | "published",  // los borradores solo se ven en local
//   lang: "es" | "en",
//   category: "research",           // clave de CATEGORIES
//   theme: "Historia de la web",    // 2-4 palabras: es lo que se ve en la fila del archivo
//   date: "2026-12-01",             // publicacion (AAAA-MM-DD)
//   updated: "2026-12-10",          // opcional
//   title: "…",
//   subtitle: "…",                  // tesis o bajada, opcional
//   abstract: "…",                  // 1-2 oraciones: listado y meta description
//   featured: false,                // destacado arriba del archivo
//   poster: { hook: "¿…?", art: "layers" },  // portada del archivo: pregunta
//                                   // gancho + ilustracion en CSS (ver POSTERS)
//   cover: { src, alt, width, height, srcset?, sizes? },   // opcional
//   ogImage: "/img/documents/…/og.jpg",                    // opcional (1200x630)
//   independent: { subject: "Marca X" },  // estudio especulativo no encargado
//   project: { name, url },         // caso de estudio: el proyecto real
//   intro: "…html…",                // entrada, va antes del cuerpo
//   body: [ ...bloques ],           // ver BLOCKS
//   references: [{ title, url?, publisher?, date? }],
//   relatedProjects: [{ name, url, note? }],
//   related: [2, 5],                // numeros de otros documentos
// }
//
// Los campos de texto que terminan en html (intro, p.html, note.html…) admiten
// marcado inline (<a>, <em>, <strong>, <code>, <sup>) y se insertan tal cual:
// los escribe el autor en el repo, no un visitante. El resto se escapa.

export const CATEGORIES = {
  research: { label: "Investigación", en: "Research" },
  opinion: { label: "Opinión", en: "Opinion" },
  industry: { label: "Industria", en: "Industry" },
  technology: { label: "Tecnología", en: "Technology" },
  reviews: { label: "Reseñas", en: "Reviews" },
  "case-studies": { label: "Casos", en: "Case Studies" },
  experiments: { label: "Experimentos", en: "Experiments" },
  "speculative-design": { label: "Diseño", en: "Design" },
};

// Bloques del cuerpo. Cada uno es { t: "<tipo>", ...campos }.
export const BLOCKS = {
  p: "{ html }",
  h2: "{ text, id?, year?, era? }  — seccion; con 3 o mas se arma el indice. year: dato grande del capitulo; era: html|css|js|tools — el titulo toma el aspecto de esa capa",
  h3: "{ text, id? }",
  figure: "{ src, alt, width, height, caption?, credit?, wide?, srcset?, sizes? }",
  video: "{ sources: [{ src, type }], poster?, width, height, caption?, wide?, loop?, muted? }",
  embed: "{ provider: 'youtube' | 'vimeo', id, title, caption?, ratio? }",
  quote: "{ html, cite?, url? }",
  pull: "{ text }  — frase destacada del propio texto",
  ul: "{ items: [html, …] }",
  ol: "{ items: [html, …] }",
  code: "{ code, lang?, caption? }",
  note: "{ html, label? }  — anotacion en linea, con filete azul",
  stack: "{ items: [\"html5\", { name, icon }] }  — marcas de tecnologias (editorial/icons.mjs)",
  hr: "{}",
  layers: "{ caption? }  — demo en vivo: la misma pagina con solo HTML, + CSS y + JavaScript",
  lifespan: "{ from, to, items: [{ name, start, end? }], caption? }  — vida de cada tecnologia; sin end sigue viva",
  cta: "{ title, html, primary: { label, href }, secondary?: { label, href } }  — cierre que lleva a contratar",
};

// Ilustraciones de portada disponibles (en CSS, sin imagen): poster.art.
export const POSTERS = ["layers"];

export const pad = (n) => String(n).padStart(3, "0");
export const docPath = (d) => `/documents/${pad(d.number)}-${d.slug}`;

// Validacion en el arranque del Worker: un documento mal armado tiene que
// romper en local, no publicarse a medias.
export function validate(docs) {
  const seen = new Set();
  for (const d of docs) {
    const where = `documento ${d && d.number}`;
    if (!Number.isInteger(d.number) || d.number < 0 || d.number > 999) throw new Error(`${where}: number invalido`);
    if (seen.has(d.number)) throw new Error(`${where}: number repetido`);
    seen.add(d.number);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(d.slug || "")) throw new Error(`${where}: slug invalido`);
    if (!CATEGORIES[d.category]) throw new Error(`${where}: categoria desconocida "${d.category}"`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date || "")) throw new Error(`${where}: date tiene que ser AAAA-MM-DD`);
    if (!d.title || !d.abstract) throw new Error(`${where}: faltan title o abstract`);
    if (d.poster && d.poster.art && !POSTERS.includes(d.poster.art)) throw new Error(`${where}: poster.art desconocido "${d.poster.art}"`);
    if (!["draft", "published"].includes(d.status)) throw new Error(`${where}: status tiene que ser draft o published`);
    for (const b of d.body || []) {
      if (!BLOCKS[b.t]) throw new Error(`${where}: bloque desconocido "${b.t}"`);
      if ((b.t === "figure" || b.t === "video") && !(b.width && b.height)) throw new Error(`${where}: ${b.t} sin width/height`);
      if (b.t === "figure" && !("alt" in b)) throw new Error(`${where}: figure sin alt`);
      if (b.t === "lifespan" && !(b.items || []).every((i) => i.name && Number.isInteger(i.start))) throw new Error(`${where}: lifespan con items sin name/start`);
      if (b.t === "cta" && !(b.title && b.primary && b.primary.href)) throw new Error(`${where}: cta sin title o primary.href`);
    }
  }
  return docs;
}
