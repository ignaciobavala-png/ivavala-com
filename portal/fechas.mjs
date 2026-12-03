// Fechas del portal en dias habiles, en hora de Argentina (UTC-3 fijo, sin
// horario de verano). Se trabaja con strings 'YYYY-MM-DD' para que una fecha
// sea un dia y no un instante: "vence el viernes" no depende de la hora.
// Feriados: no se descuentan todavia.

const AR_OFFSET_MS = 3 * 60 * 60 * 1000;

export const hoyAR = () => new Date(Date.now() - AR_OFFSET_MS).toISOString().slice(0, 10);

const parse = (d) => new Date(d + "T12:00:00Z");
const fmt = (dt) => dt.toISOString().slice(0, 10);
const habil = (dt) => dt.getUTCDay() !== 0 && dt.getUTCDay() !== 6;

// n dias habiles despues de `d` (sin contar `d`).
export function sumarHabiles(d, n) {
  const dt = parse(d);
  let left = Math.max(0, n | 0);
  while (left > 0) {
    dt.setUTCDate(dt.getUTCDate() + 1);
    if (habil(dt)) left--;
  }
  return fmt(dt);
}

// Dias habiles entre `desde` (excluido) y `hasta` (incluido).
export function habilesEntre(desde, hasta) {
  if (!desde || !hasta || hasta <= desde) return 0;
  const dt = parse(desde);
  const end = parse(hasta);
  let n = 0;
  while (dt < end) {
    dt.setUTCDate(dt.getUTCDate() + 1);
    if (habil(dt)) n++;
  }
  return n;
}

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

// "vie 12/12"
export function corta(d) {
  if (!d) return "";
  const dt = parse(d.slice(0, 10));
  return `${DIAS[dt.getUTCDay()]} ${dt.getUTCDate()}/${dt.getUTCMonth() + 1}`;
}

// Fecha y hora de un datetime('now') de SQLite (UTC) en hora argentina.
export function cuando(sqlTs) {
  if (!sqlTs) return "";
  const dt = new Date(sqlTs.replace(" ", "T") + "Z");
  const ar = new Date(dt.getTime() - AR_OFFSET_MS);
  const hh = String(ar.getUTCHours()).padStart(2, "0");
  const mm = String(ar.getUTCMinutes()).padStart(2, "0");
  return `${corta(fmt(ar))} ${hh}:${mm}`;
}

export const esFecha = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") && !Number.isNaN(parse(v).getTime());
