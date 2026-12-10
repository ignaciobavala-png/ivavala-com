-- Bloques vivos de la landing. Los escribe el dashboard de marketing
-- (/dashboard, Worker ivavala-dashboard, binding LANDING_DB) y los lee el
-- Worker portafolio para inyectarlos sin redeploy.
--
-- valor es JSON, siempre un objeto o null:
--   cupos_mes        {"cupos":2,"mes":"2026-12"}
--   aviso            {"texto":"Cerramos del 24 al 2"}
--   casos_recientes  {"ids":["manso-club","reunata"]}
-- null ("null") = bloque vacío: la landing no inventa nada y muestra su default.

CREATE TABLE IF NOT EXISTS landing_blocks (
  clave           TEXT PRIMARY KEY,
  valor           TEXT NOT NULL DEFAULT 'null',
  actualizado_en  TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_por TEXT NOT NULL DEFAULT 'dashboard'
);

-- Cada cambio guarda el valor anterior y el nuevo. Es lo que permite deshacer
-- y lo que deja ver quien cambió qué. Solo crece: no se edita ni se borra.
CREATE TABLE IF NOT EXISTS landing_blocks_historial (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  clave           TEXT NOT NULL,
  valor_anterior  TEXT,
  valor_nuevo     TEXT NOT NULL,
  actualizado_en  TEXT NOT NULL DEFAULT (datetime('now')),
  actualizado_por TEXT NOT NULL DEFAULT 'dashboard'
);

CREATE INDEX IF NOT EXISTS landing_blocks_historial_clave
  ON landing_blocks_historial (clave, id);
