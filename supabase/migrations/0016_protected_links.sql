-- Módulo "Enlaces protegidos": un enlace personal por invitado o familia que se
-- vincula a los primeros N navegadores que lo abren. Independiente de la Lista de
-- invitados. Ninguna tabla tiene grant a anon/authenticated: solo el servidor
-- (service role) las lee y escribe.

-- Activación por proyecto + token del enlace con el que el cliente administra.
CREATE TABLE IF NOT EXISTS project_link_admin (
  project_id  UUID PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  enabled     BOOLEAN NOT NULL DEFAULT true,
  token       TEXT UNIQUE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invitation_links (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id   UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  whatsapp     TEXT,
  token        TEXT UNIQUE NOT NULL,
  max_devices  INTEGER NOT NULL DEFAULT 1 CHECK (max_devices BETWEEN 1 AND 10),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_invitation_links_project ON invitation_links(project_id);

CREATE TABLE IF NOT EXISTS invitation_link_devices (
  link_id      UUID NOT NULL REFERENCES invitation_links(id) ON DELETE CASCADE,
  device_hash  TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (link_id, device_hash)
);

ALTER TABLE project_link_admin      ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_links        ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation_link_devices ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON project_link_admin, invitation_links, invitation_link_devices FROM anon, authenticated;
GRANT ALL ON project_link_admin, invitation_links, invitation_link_devices TO service_role;

-- Vincula un navegador respetando el cupo. El FOR UPDATE serializa dos aperturas
-- simultáneas del mismo enlace.
CREATE OR REPLACE FUNCTION claim_invitation_device(p_link UUID, p_hash TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_max INTEGER;
BEGIN
  SELECT max_devices INTO v_max FROM invitation_links WHERE id = p_link FOR UPDATE;
  IF v_max IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM invitation_link_devices WHERE link_id = p_link AND device_hash = p_hash) THEN
    RETURN true;
  END IF;
  IF (SELECT count(*) FROM invitation_link_devices WHERE link_id = p_link) >= v_max THEN
    RETURN false;
  END IF;
  INSERT INTO invitation_link_devices (link_id, device_hash) VALUES (p_link, p_hash);
  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION claim_invitation_device(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION claim_invitation_device(UUID, TEXT) TO service_role;
