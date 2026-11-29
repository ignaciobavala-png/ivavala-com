// Guion hablado de un documento y fonetica de los nombres que la voz lee mal.
// Lo usan editorial/audio.mjs (para generar el MP3 y las marcas de tiempo) y
// editorial/render.mjs (para saber que bloque del HTML corresponde a cada
// tramo del audio). La forma del documento vive en model.mjs.

// Como se dicen las siglas y los nombres que la voz leeria mal. Se aplican en
// orden y por frase/palabra completa. Las correcciones de frase van primero:
// si no, las reglas de palabra ya habrian reemplazado HTML, IETF, etc.
const SAY = [
  // Correcciones de frase: la voz de Piper a veces cambia una palabra por otra
  // cuando la oracion es larga. Estas reescrituras mantienen el sentido y
  // obligan a una lectura mas predecible.
  [/\bIvavala Documents\b/g, "Ivávala. Documents"],
  [/\bde la IETF, el RFC 1866\b/g, "de la i e te efe, el erre efe ce 1866"],
  [/\bnadie es dueño de HTML\b/g, "nadie es propietario de hache te eme ele"],
  [/\bcomo recomendación del W3C\b/g, "como norma del doble ve tres ce"],
  [/\bCSS a medias y cada uno\b/g, "CSS de forma parcial y cada uno"],
  [/\bLo que salvó a JavaScript\b/g, "Lo que rescató a yava script"],
  [/\bJesse James Garrett le puso nombre en 2005: Ajax\b/g, "Yese Yeims Garret le puso nombre en 2005: Ajáx"],
  [/\bGmail y Google Maps\b/g, "El correo de Google y Gúgol Mapas"],
  [/\bDespués vinieron los frameworks\b/g, "Después aparecieron los freimworks"],
  [/\bAngularJS en 2010, React en 2013, Vue en 2014\b/g, "Angular jota ese en 2010, Reákt en 2013, Viu en 2014"],
  [/\bno romper lo que ya existe\b/g, "no dejar de funcionar lo que ya existe"],
  [/\bHTML que dice qué es cada cosa\b/g, "hache te eme ele que dice qué función cumple cada cosa"],
  [/\bHTML, CSS y JavaScript son\b/g, "Hache te eme ele, ce ese ese y yava script son"],
  [/\bEl dominio es tuyo\b/g, "El dominio te pertenece"],
  [/\bEl código es tuyo\b/g, "El código te pertenece"],
  [/\btarda más en envejecer\b/g, "tarda más en quedar obsoleto"],
  [/\bHyperText Markup Language\b/g, "lenguaje de marcado de hiper texto"],
  [/\bHåkon Wium Lie\b/g, "Jókon Vium Li"],
  [/\bTim Berners-Lee\b/g, "Tim Berners Li"],
  [/\bJesse James Garrett\b/g, "Yese Yeims Garret"],
  [/\bGeoCities\b/g, "Jeo Citiz"],
  [/\bGoogle Reader\b/g, "Gúgol Rider"],
  [/\bGoogle Maps\b/g, "Gúgol Mapas"],
  [/\bGmail\b/g, "Yimeil"],
  [/\bLiveScript\b/g, "Laiv Script"],
  [/\bMocha\b/g, "Moca"],
  [/\bNetscape\b/g, "Netskeip"],
  [/\bAngularJS\b/g, "Angular jota ese"],
  [/\bNode\.js\b/g, "Node jota ese"],
  [/\bECMAScript\b/g, "ECMA script"],
  [/\bECMA-262\b/g, "ECMA doscientos sesenta y dos"],

  // Siglas y palabras tecnicas.
  [/\bHTML5\b/g, "hache te eme ele cinco"],
  [/\bHTML\b/g, "hache te eme ele"],
  [/\bCSS\b/g, "ce ese ese"],
  [/\bES6\b/g, "e ese seis"],
  [/\bW3C\b/g, "doble ve tres ce"],
  [/\bWHATWG\b/g, "what uig"],
  [/\bIETF\b/g, "i e te efe"],
  [/\bRFC\b/g, "erre efe ce"],
  [/\bAPI\b/g, "a pe i"],
  [/\bJSON\b/g, "yeison"],
  [/\bSQL\b/g, "ese cu ele"],
  [/\bURL\b/g, "u erre ele"],
  [/\bHTTP\b/g, "hache te te pe"],
  [/\bHTTPS\b/g, "hache te te pe ese"],
  [/\bPDF\b/g, "pe de efe"],
  [/\bCERN\b/g, "Cern"],
  [/\bAjax\b/g, "Ajáx"],
  [/\bVue\b/g, "Viu"],
  [/\bReact\b/g, "Reákt"],
  [/\bframeworks\b/gi, "freimworks"],
  [/\bhosting\b/gi, "jóstin"],
  [/\bjQuery\b/g, "yei cueri"],
  [/\bJavaScript\b/g, "yava script"],
  [/\bTypeScript\b/g, "taip script"],
  [/\bBrendan Eich\b/g, "Brendan Aik"],
  [/\bIVAVALA\b/g, "Ivávala"],
  [/\bivavala\b/gi, "Ivávala"],
];

export const clean = (html) =>
  String(html ?? "")
    .replace(/<sup>[\s\S]*?<\/sup>/gi, "") // llamadas a referencias
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "y")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

export const say = (text) => SAY.reduce((s, [re, to]) => s.replace(re, to), String(text ?? ""));

const SENTENCE = new Intl.Segmenter("es", { granularity: "sentence" });

// Corta en oraciones reales (respeta decimales, siglas y signos de apertura).
export function splitSentences(text) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return [];
  try {
    return [...SENTENCE.segment(t)].map((s) => s.segment.trim()).filter(Boolean);
  } catch {
    return (t.match(/[^.!?]+[.!?]+(?:["”'»)]*)|[^.!?]+$/g) || [t]).map((s) => s.trim()).filter(Boolean);
  }
}

// El texto que se manda a Piper: limpio, con la fonetica aplicada y cerrado con
// punto para que la ultima frase no quede colgada.
export const spoken = (text) => {
  const s = say(clean(text));
  return s && !/[.:!?]$/.test(s) ? s + "." : s;
};

export const cueId = {
  title: "title",
  subtitle: "subtitle",
  intro: "intro",
  block: (i) => `b${i}`,
  item: (i, j) => `b${i}-${j}`,
};

// Un tramo por bloque visible. Cada tramo se parte en oraciones al generar el
// audio, y esas oraciones quedan como `parts` dentro de la marca de tiempo.
export function segments(doc) {
  const out = [];
  const add = (id, text, kind, prefix = "") => {
    const t = spoken(prefix + clean(text));
    if (t) out.push({ id, text: t, kind });
  };

  add(cueId.title, doc.title, "title");
  add(cueId.subtitle, doc.subtitle, "subtitle");
  add(cueId.intro, doc.intro, "intro");

  (doc.body || []).forEach((b, i) => {
    if (b.t === "h2" || b.t === "h3") add(cueId.block(i), b.text, b.t);
    else if (b.t === "p") add(cueId.block(i), b.html, "p");
    else if (b.t === "ul" || b.t === "ol") (b.items || []).forEach((item, j) => add(cueId.item(i, j), item, "li"));
    else if (b.t === "quote") add(cueId.block(i), `${clean(b.html)}${b.cite ? " " + clean(b.cite) : ""}`, "quote", "Cita: ");
    else if (b.t === "note") add(cueId.block(i), b.html, "note", `${b.label || "Nota"}: `);
    // code, figure, video, embed, pull y hr no se leen.
  });

  return out;
}

export const line = (text) => {
  const s = spoken(text);
  return s && !/[.:!?]$/.test(s) ? s + "." : s;
};
