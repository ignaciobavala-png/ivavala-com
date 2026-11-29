// Guion hablado de un documento, para grabar la versión leída con cualquier TTS
// (ElevenLabs, edge-tts, el que venga). No genera audio: entrega el texto.
//
//   node editorial/script-tts.mjs 001                # guion literal
//   node editorial/script-tts.mjs 001 --siglas       # expande las siglas a mano
//   node editorial/script-tts.mjs 001 --segmentos    # cuántas oraciones por bloque
//   node editorial/script-tts.mjs 001 --check guion.txt
//
// La regla: el texto va LITERAL, igual al de la página. Las respellings
// fonéticas son parches de un motor concreto ("HTML" → "hache te eme ele" es de
// Piper; ElevenLabs lo lee como "ht emee"). La pronunciación se corrige con el
// diccionario del servicio, no reescribiendo el guion. `--check` existe porque
// ya se entregó un guion "arreglado" sin darse cuenta.
import { readFileSync } from "node:fs";
import { DOCUMENTS } from "./index.mjs";
import { pad } from "./model.mjs";

const SIGLAS = [
  [/\bHTML5\b/g, "hache te eme ele cinco"],
  [/\bHTML\b/g, "hache te eme ele"],
  [/\bCSS\b/g, "ce ese ese"],
  [/\bW3C\b/g, "doble ve tres ce"],
  [/\bWHATWG\b/g, "uát uig"],
  [/\bIETF\b/g, "i e te efe"],
  [/\bRFC\b/g, "erre efe ce"],
  [/\bAPI\b/g, "a pe i"],
  [/\bJSON\b/g, "yeison"],
  [/\bURL\b/g, "u erre ele"],
  [/\bHTTP\b/g, "hache te te pe"],
  [/\bHTTPS\b/g, "hache te te pe ese"],
  [/\bPDF\b/g, "pe de efe"],
  [/\bES6\b/g, "e ese seis"],
  [/\bIVAVALA\b/g, "Ivávala"],
];

const expandir = process.argv.includes("--siglas");

// HTML del documento a texto plano: fuera llamadas a referencias, tags y
// entidades.
export const clean = (html) =>
  String(html ?? "")
    .replace(/<sup>[\s\S]*?<\/sup>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "y")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();

const SENTENCE = new Intl.Segmenter("es", { granularity: "sentence" });
export function splitSentences(text) {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return [];
  try {
    return [...SENTENCE.segment(t)].map((s) => s.segment.trim()).filter(Boolean);
  } catch {
    return (t.match(/[^.!?]+[.!?]+(?:["”'»)]*)|[^.!?]+$/g) || [t]).map((s) => s.trim()).filter(Boolean);
  }
}

const spoken = (text) => {
  let s = clean(text);
  if (expandir) {
    s = SIGLAS.reduce(
      (acc, [re, to]) =>
        acc.replace(re, (m, off) => {
          const start = off === 0 || /[.!?»]\s+$/.test(acc.slice(Math.max(0, off - 4), off));
          return start ? to[0].toUpperCase() + to.slice(1) : to;
        }),
      s,
    );
  } else {
    // Solo la marca: "IVAVALA" en mayúsculas se lee letra por letra.
    s = s.replace(/\bIVAVALA\b/g, "Ivávala");
  }
  return s && !/[.:!?]$/.test(s) ? s + "." : s;
};

// Un bloque de la página, un bloque del guion. Los títulos son su propio
// bloque; las listas van ítem por ítem. Código, figuras, videos y embeds no se
// leen.
export function segments(doc) {
  const out = [];
  const add = (id, text) => {
    const t = spoken(text);
    if (t) out.push({ id, text: t });
  };
  add("title", doc.title);
  add("subtitle", doc.subtitle);
  add("intro", doc.intro);
  (doc.body || []).forEach((b, i) => {
    if (b.t === "h2" || b.t === "h3") add(`b${i}`, b.text);
    else if (b.t === "p") add(`b${i}`, b.html);
    else if (b.t === "ul" || b.t === "ol") (b.items || []).forEach((item, j) => add(`b${i}-${j}`, item));
    else if (b.t === "quote") add(`b${i}`, `${clean(b.html)}${b.cite ? " " + clean(b.cite) : ""}`);
    else if (b.t === "note") add(`b${i}`, b.html);
  });
  return out;
}

// Apertura y cierre no se ven en la página, pero se leen: sin ellos el audio
// arranca en frío y no anuncia de qué documento se trata.
export function blocks(doc) {
  return [
    spoken(`Ivavala Documents. Documento ${doc.number}.`),
    ...segments(doc).map((s) => s.text),
    spoken("Las referencias y fuentes de este documento están en ivavala punto com, barra documents."),
  ];
}

// Compara un guion pegado a mano contra el literal del documento, bloque por
// bloque y palabra por palabra.
function check(doc, file) {
  const got = readFileSync(file, "utf8")
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter(Boolean);
  const want = blocks(doc);
  if (got.length !== want.length) throw new Error(`${got.length} bloques en el archivo, ${want.length} en el documento`);
  got.forEach((b, i) => {
    if (b !== want[i]) {
      const a = want[i].split(" ");
      const c = b.split(" ");
      const at = a.findIndex((w, j) => w !== c[j]);
      throw new Error(`bloque ${i + 1} distinto en la palabra ${at + 1}: "${c[at] ?? ""}" donde va "${a[at] ?? ""}"`);
    }
  });
  console.log(`ok: ${got.length} bloques, texto idéntico al documento`);
}

if (import.meta.main) {
  const [num, flag, arg] = process.argv.slice(2);
  const doc = DOCUMENTS.find((x) => pad(x.number) === pad(Number(num)));
  if (!doc) throw new Error(`No existe el documento ${num}`);

  if (flag === "--segmentos") {
    console.log(JSON.stringify(segments(doc).map((s) => ({ id: s.id, sentences: splitSentences(s.text).length })), null, 2));
  } else if (flag === "--check") {
    check(doc, arg);
  } else {
    console.log(blocks(doc).join("\n\n"));
  }
}
