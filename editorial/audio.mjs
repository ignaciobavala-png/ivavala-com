// Version en audio de un documento, con Piper (motor de voz libre, local).
//
//   node editorial/audio.mjs 001            # genera editorial/.audio/001-slug.mp3
//   node editorial/audio.mjs 001 --texto    # solo imprime el guion hablado
//
// Requisitos (una vez): `uv tool install --python 3.12 piper-tts`, ffmpeg, y la
// voz es_AR-daniela-high en ~/.local/share/piper-voices (ver editorial/README.md).
// El MP3 no va a git: se sube al bucket R2 con el comando que imprime al final.
//
// El guion se parte en oraciones y se sintetiza una por una en una sola pasada
// de Piper. Asi la voz no inventa palabras en parrafos largos y podemos guardar
// el inicio y el fin de cada oracion. Esas marcas son las que usa el documento
// para subrayar el texto al ritmo de la voz.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { DOCUMENTS } from "./index.mjs";
import { pad } from "./model.mjs";
import { segments, splitSentences, spoken } from "./narration.mjs";

const VOICE = join(homedir(), ".local/share/piper-voices/es_AR-daniela-high.onnx");
const OUT = new URL("./.audio/", import.meta.url).pathname;
const TMP = join(OUT, ".tmp");
const LEAD = 0.18;
const PART_GAP = 0.16;
const SEG_GAP = 0.42;
const TAIL = 0.45;

const round = (n) => Math.round(n * 1000) / 1000;

function ffprobe(args) {
  const p = spawnSync("ffprobe", args, { encoding: "utf8" });
  if (p.status !== 0) throw new Error(`ffprobe fallo: ${p.stderr || ""}`);
  return p.stdout.trim();
}

const duration = (file) => Number(ffprobe(["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]));
const audioInfo = (file) => {
  const [rate, channels] = ffprobe([
    "-v", "error", "-select_streams", "a:0", "-show_entries", "stream=sample_rate,channels", "-of", "csv=p=0", file,
  ]).split(",");
  return { rate: Number(rate), channels: Number(channels) || 1 };
};

function silence(file, seconds, { rate, channels }) {
  const p = spawnSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `anullsrc=r=${rate}:cl=${channels === 1 ? "mono" : "stereo"}`, "-t", String(seconds), "-c:a", "pcm_s16le", file],
    { encoding: "utf8" },
  );
  if (p.status !== 0) throw new Error(`ffmpeg (silencio) fallo: ${p.stderr || ""}`);
}

// Guion completo: marca de apertura, bloques del documento y cierre. Cada
// bloque se parte en oraciones; cada oracion es una linea para Piper.
function scriptFor(doc) {
  const segs = segments(doc);
  const items = [];
  const add = (segId, partIndex, text) => items.push({ segId, partIndex, text });

  add("brand", 0, spoken(`Ivavala Documents. Documento ${doc.number}.`));
  for (const seg of segs) {
    splitSentences(seg.text).forEach((part, i) => add(seg.id, i, part));
  }
  add("outro", 0, spoken("Las referencias y fuentes de este documento están en ivavala punto com, barra documents."));

  return { segs, items };
}

function runPiper(items) {
  rmSync(TMP, { recursive: true, force: true });
  mkdirSync(TMP, { recursive: true });
  const input = join(TMP, "guion.txt");
  writeFileSync(input, items.map((i) => i.text).join("\n") + "\n");

  const p = spawnSync(
    "piper",
    ["-m", VOICE, "-d", TMP, "--output-dir-naming", "timestamp", "--sentence-silence", "0.08", "-i", input],
    { encoding: "utf8" },
  );
  if (p.status !== 0) throw new Error(`piper fallo: ${p.stderr || p.stdout || ""}`);

  const log = `${p.stdout || ""}\n${p.stderr || ""}`;
  const files = [...log.matchAll(/Wrote (.+?\.wav)/g)].map((m) => m[1].trim());
  if (files.length !== items.length) {
    throw new Error(`Piper genero ${files.length} archivos y el guion tiene ${items.length} oraciones`);
  }
  return files;
}

function concat(files, master) {
  const list = join(TMP, "lista.txt");
  writeFileSync(list, files.map((f) => `file '${f.replace(/'/g, "'\\''")}'`).join("\n") + "\n");
  const p = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", master], { encoding: "utf8" });
  if (p.status !== 0) throw new Error(`ffmpeg (concat) fallo: ${p.stderr || ""}`);
}

function build(script, files) {
  const durations = files.map(duration);
  const info = audioInfo(files[0]);
  const lead = join(TMP, "lead.wav");
  const partGap = join(TMP, "part-gap.wav");
  const segGap = join(TMP, "seg-gap.wav");
  const tail = join(TMP, "tail.wav");
  silence(lead, LEAD, info);
  silence(partGap, PART_GAP, info);
  silence(segGap, SEG_GAP, info);
  silence(tail, TAIL, info);

  const concatFiles = [lead];
  const cues = [];
  let cursor = LEAD;
  let idx = 0;

  const add = (file) => {
    concatFiles.push(file);
    const d = durations[idx++];
    cursor += d;
    return d;
  };

  // Apertura: no se muestra en la pagina, pero ocupa tiempo en el MP3.
  add(files[idx]);
  concatFiles.push(segGap);
  cursor += SEG_GAP;

  for (const seg of script.segs) {
    const parts = splitSentences(seg.text);
    const cue = { id: seg.id, start: round(cursor), end: 0, parts: [] };
    parts.forEach((_, i) => {
      const d = add(files[idx]);
      cue.parts.push({ start: round(cursor - d), end: round(cursor) });
      if (i < parts.length - 1) {
        concatFiles.push(partGap);
        cursor += PART_GAP;
      }
    });
    cue.end = round(cursor);
    cues.push(cue);
    if (seg !== script.segs[script.segs.length - 1]) {
      concatFiles.push(segGap);
      cursor += SEG_GAP;
    }
  }

  // Cierre: tampoco se muestra.
  concatFiles.push(segGap);
  cursor += SEG_GAP;
  add(files[idx]);
  concatFiles.push(tail);
  cursor += TAIL;

  return { cues, concatFiles, duration: cursor };
}

const [num, flag] = process.argv.slice(2);
if (num) {
  const d = DOCUMENTS.find((x) => pad(x.number) === pad(Number(num)));
  if (!d) throw new Error(`No existe el documento ${num}`);
  const script = scriptFor(d);

  if (flag === "--texto") {
    for (const seg of script.segs) {
      console.log(`\n[${seg.id}]`);
      splitSentences(seg.text).forEach((part) => console.log(`  ${part}`));
    }
    process.exit(0);
  }

  mkdirSync(OUT, { recursive: true });
  const files = runPiper(script.items);
  const base = `${pad(d.number)}-${d.slug}`;
  const master = join(TMP, "master.wav");
  const mp3 = join(OUT, base + ".mp3");
  const built = build(script, files);
  concat(built.concatFiles, master);

  const f = spawnSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-i", master, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-b:a", "64k", "-metadata", `title=${d.title}`, "-metadata", "artist=IVAVALA", "-metadata", "album=IVAVALA Documents", mp3],
    { encoding: "utf8" },
  );
  if (f.status !== 0) throw new Error(`ffmpeg (mp3) fallo: ${f.stderr || ""}`);

  const seconds = Math.round(duration(mp3));
  const bytes = statSync(mp3).size;
  const cuesJson = JSON.stringify(built.cues);
  writeFileSync(join(OUT, base + ".txt"), script.segs.map((s) => s.text).join("\n\n"));
  writeFileSync(join(OUT, base + ".cues.json"), cuesJson + "\n");
  rmSync(TMP, { recursive: true, force: true });

  console.log(`\nListo: ${mp3}`);
  console.log(`Duracion: ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")} · ${built.cues.length} bloques sincronizados`);
  console.log(`\nPara el documento:\n  audio: { src: "/documents/audio/${base}.mp3", seconds: ${seconds}, bytes: ${bytes}, cues: ${cuesJson} },`);
  console.log(`\nSubir a R2:\n  npx wrangler r2 object put ivavala-documents/audio/${base}.mp3 --file ${mp3} --content-type audio/mpeg --remote`);
}
