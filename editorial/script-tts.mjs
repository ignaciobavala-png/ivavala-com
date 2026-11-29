// Guion hablado de un documento para un TTS externo (ElevenLabs), no para Piper.
//
//   node editorial/script-tts.mjs 001                 # guion literal (recomendado)
//   node editorial/script-tts.mjs 001 --siglas        # expande las siglas a mano
//   node editorial/script-tts.mjs 001 --segmentos     # ids y orden, para alinear
//
// Dos diferencias con narration.mjs:
//  1. No van las respellings que necesita Piper para los nombres en ingles
//     (Yese Yeims, Netskeip, freimworks...). Un TTS moderno los lee bien.
//  2. Por defecto el texto sale LITERAL: HTML dice HTML. Expandirlo a "hache te
//     eme ele" en el texto hace que el motor lo lea como un tartamudeo ("ht
//     emee"). Si una sigla suena mal, se corrige con el diccionario de
//     pronunciacion del servicio, no reescribiendo el guion.
import { readFileSync } from "node:fs";
import { DOCUMENTS } from "./index.mjs";
import { clean, cueId, splitSentences } from "./narration.mjs";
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

const spoken = (text) => {
  let s = clean(text);
  if (expandir) {
    s = SIGLAS.reduce(
      (acc, [re, to]) =>
        acc.replace(re, (m, off) => {
          // Al empezar una oración, la sigla expandida va en mayúscula: si no,
          // el guion queda con minúscula después del punto.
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

// Mismo orden y mismos ids que segments() de narration.mjs: la alineacion del
// audio depende de eso.
export function segments(doc) {
  const out = [];
  const add = (id, text) => {
    const t = spoken(text);
    if (t) out.push({ id, text: t });
  };
  add(cueId.title, doc.title);
  add(cueId.subtitle, doc.subtitle);
  add(cueId.intro, doc.intro);
  (doc.body || []).forEach((b, i) => {
    if (b.t === "h2" || b.t === "h3") add(cueId.block(i), b.text);
    else if (b.t === "p") add(cueId.block(i), b.html);
    else if (b.t === "ul" || b.t === "ol") (b.items || []).forEach((item, j) => add(cueId.item(i, j), item));
    else if (b.t === "quote") add(cueId.block(i), `${clean(b.html)}${b.cite ? " " + clean(b.cite) : ""}`);
    else if (b.t === "note") add(cueId.block(i), b.html);
  });
  return out;
}

// Bloques del guion, en orden: apertura, un bloque por segmento, cierre. Los
// extremos no se ven en la pagina pero ocupan tiempo del MP3, y las marcas se
// calculan sobre el archivo completo.
export function blocks(doc) {
  return [
    spoken(`Ivavala Documents. Documento ${doc.number}.`),
    ...segments(doc).map((s) => s.text),
    spoken("Las referencias y fuentes de este documento están en ivavala punto com, barra documents."),
  ];
}

// node editorial/script-tts.mjs 001 --check guion.txt
// Compara un guion pegado a mano contra el literal del documento. Sirve para
// cazar la clase de error que ya cometimos: alguien "arreglo" una sigla o una
// palabra y el seguimiento de la voz se cae sin avisar.
function check(doc, file) {
  const got = readFileSync(file, "utf8").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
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
  console.log(`ok: ${got.length} bloques, texto identico al documento`);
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
