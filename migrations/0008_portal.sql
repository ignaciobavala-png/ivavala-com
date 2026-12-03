-- Portal de clientes (/clientes). Solo entran mails invitados: no hay registro.
-- La autorizacion es codigo (D1 no tiene RLS): toda consulta de un cliente
-- filtra por client_id = el de la sesion.

CREATE TABLE portal_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Links magicos de un solo uso. Se guarda el sha256, nunca el token.
CREATE TABLE portal_tokens (
  hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES portal_users(id),
  expires_at INTEGER NOT NULL,          -- epoch en segundos
  used_at INTEGER
);

CREATE TABLE portal_sessions (
  hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES portal_users(id),
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- status: borrador (todavia no se invito) | activo | entregado
CREATE TABLE portal_projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  package TEXT NOT NULL,
  client_id INTEGER NOT NULL REFERENCES portal_users(id),
  status TEXT NOT NULL DEFAULT 'borrador',
  invited_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX portal_projects_client ON portal_projects(client_id);

-- Una fila por etapa, copiada del paquete al crear el proyecto: si despues se
-- cambian los plazos del paquete, los proyectos en curso no se mueven.
-- status: pendiente | en_curso | en_pausa | cambios | hecho
-- Fechas como 'YYYY-MM-DD' (hora de Argentina).
CREATE TABLE portal_stages (
  project_id TEXT NOT NULL REFERENCES portal_projects(id),
  pos INTEGER NOT NULL,
  key TEXT NOT NULL,
  days INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendiente',
  started_at TEXT,
  due_at TEXT,
  paused_at TEXT,
  pause_reason TEXT,
  done_at TEXT,
  PRIMARY KEY (project_id, pos)
);

-- El archivo vive en R2 (PORTAL) bajo p/<project_id>/<id>.
CREATE TABLE portal_assets (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES portal_projects(id),
  item TEXT NOT NULL,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  type TEXT,
  uploaded_by INTEGER NOT NULL REFERENCES portal_users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX portal_assets_project ON portal_assets(project_id);

-- El hilo del proyecto. kind 'sistema' = bitacora (aprobaciones, cambios de
-- etapa, plazos movidos): queda en el mismo hilo para que se lea en orden.
CREATE TABLE portal_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL REFERENCES portal_projects(id),
  user_id INTEGER REFERENCES portal_users(id),
  kind TEXT NOT NULL DEFAULT 'mensaje',
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX portal_messages_project ON portal_messages(project_id, id);
