-- Cierra el acceso con la clave pública.
-- 1) Antes, cualquier sesión `authenticated` (incluidas las ANÓNIMAS que usa el
--    álbum) tenía permisos de administrador. Ahora solo quien esté en app_admins.
-- 2) `anon` ya no puede leer `projects`: las páginas públicas leen en el servidor.
-- Aplicar DESPUÉS de desplegar el código que lee con service role.
-- Para dar de alta otro admin:
--   INSERT INTO app_admins (user_id) SELECT id FROM auth.users WHERE email = '...';

BEGIN;

CREATE TABLE IF NOT EXISTS app_admins (
  user_id     UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE app_admins ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON app_admins FROM anon, authenticated;
GRANT ALL ON app_admins TO service_role;

-- Siembra inicial con las cuentas con correo que ya existen (solo si está vacía).
INSERT INTO app_admins (user_id)
SELECT id FROM auth.users
WHERE email IS NOT NULL AND email <> '' AND NOT coalesce(is_anonymous, false)
  AND NOT EXISTS (SELECT 1 FROM app_admins)
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT EXISTS (SELECT 1 FROM public.app_admins WHERE user_id = auth.uid()) $$;

-- Los invitados del álbum ya no pueden leer `projects`: la comprobación va aquí.
CREATE OR REPLACE FUNCTION public.album_open(p_project TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects
    WHERE id::text = p_project AND instagram_mode = 'album' AND status = 'published'
  )
$$;

REVOKE ALL ON FUNCTION public.is_admin(), public.album_open(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin(), public.album_open(TEXT) TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "public_read_published" ON projects;
REVOKE ALL ON projects FROM anon;

DROP POLICY IF EXISTS "admin_all" ON projects;
CREATE POLICY "admin_all" ON projects FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_all_client_links" ON project_client_links;
CREATE POLICY "admin_all_client_links" ON project_client_links FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "admin_manage_invitation_media" ON storage.objects;
CREATE POLICY "admin_manage_invitation_media" ON storage.objects FOR ALL
  USING (bucket_id IN ('invitation-media', 'invitation-audio') AND public.is_admin())
  WITH CHECK (bucket_id IN ('invitation-media', 'invitation-audio') AND public.is_admin());

-- Políticas creadas a mano en producción: dejaban subir y borrar a cualquier sesión.
DROP POLICY IF EXISTS "Admin upload" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete" ON storage.objects;
DROP POLICY IF EXISTS "invitation-audio admin upload" ON storage.objects;
DROP POLICY IF EXISTS "invitation-audio admin delete" ON storage.objects;

DROP POLICY IF EXISTS "admin_manage_client_uploads" ON storage.objects;
CREATE POLICY "admin_manage_client_uploads" ON storage.objects FOR ALL
  USING (bucket_id = 'client-uploads' AND public.is_admin())
  WITH CHECK (bucket_id = 'client-uploads' AND public.is_admin());

DROP POLICY IF EXISTS "guest_insert_album_media" ON album_media;
CREATE POLICY "guest_insert_album_media" ON album_media FOR INSERT
  WITH CHECK (auth.role() = 'authenticated' AND public.album_open(project_id::text));

DROP POLICY IF EXISTS "guest_upload_album_media" ON storage.objects;
CREATE POLICY "guest_upload_album_media" ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'album-media' AND auth.role() = 'authenticated'
    AND public.album_open((storage.foldername(name))[1])
  );

NOTIFY pgrst, 'reload schema';
COMMIT;
