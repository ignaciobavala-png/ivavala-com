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
//   date: "2026-12-01",             // publicacion (AAAA-MM-DD)
//   updated: "2026-12-10",          // opcional
//   title: "…",
//   subtitle: "…",                  // tesis o bajada, opcional
//   abstract: "…",                  // 1-2 oraciones: listado y meta description
//   featured: false,                // destacado arriba del archivo
//   cover: { src, alt, width, height, srcset?, sizes? },   // opcional
//   ogImage: "/img/documents/…/og.jpg",                    // opcional (1200x630)
//   independent: { subject: "Marca X" },  // estudio especulativo no encargado
//   project: { name, url },         // caso de estudio: el proyecto real
//   audio: { src: "/documents/audio/NNN-slug.mp3", seconds, bytes },  // node editorial/audio.mjs NNN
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
  "speculative-design": { label: "Diseño especulativo", en: "Speculative Design" },
};

// Bloques del cuerpo. Cada uno es { t: "<tipo>", ...campos }.
export const BLOCKS = {
  p: "{ html }",
  h2: "{ text, id? }  — seccion; con 3 o mas se arma el indice",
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
  hr: "{}",
};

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
    if (d.audio && !(d.audio.src && d.audio.seconds > 0 && d.audio.bytes > 0)) throw new Error(`${where}: audio necesita src, seconds y bytes`);
    if (d.audio?.cues && (!Array.isArray(d.audio.cues) || d.audio.cues.some((c) => !c.id || typeof c.start !== "number" || typeof c.end !== "number" || !Array.isArray(c.parts)))) {
      throw new Error(`${where}: audio.cues tiene que ser [{ id, start, end, parts }]`);
    }
    if (!["draft", "published"].includes(d.status)) throw new Error(`${where}: status tiene que ser draft o published`);
    for (const b of d.body || []) {
      if (!BLOCKS[b.t]) throw new Error(`${where}: bloque desconocido "${b.t}"`);
      if ((b.t === "figure" || b.t === "video") && !(b.width && b.height)) throw new Error(`${where}: ${b.t} sin width/height`);
      if (b.t === "figure" && !("alt" in b)) throw new Error(`${where}: figure sin alt`);
    }
  }
  return docs;
}
