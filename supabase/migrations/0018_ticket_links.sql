-- Enlace público para descargar los boletos genéricos (de 1 a 6 asientos) de una
-- invitación publicada. Es independiente de la Lista de invitados. Sin grant a
-- anon/authenticated: solo el servidor (service role) lo lee y escribe.

CREATE TABLE IF NOT EXISTS project_ticket_links (
  project_id  UUID PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  token       TEXT UNIQUE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE project_ticket_links ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON project_ticket_links FROM anon, authenticated;
GRANT ALL ON project_ticket_links TO service_role;
