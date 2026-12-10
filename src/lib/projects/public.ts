import 'server-only'
import { createServiceClient } from '@/lib/supabase/service'
import type { Project } from '@/types/invitation'

/**
 * Proyecto publicado para las rutas públicas. Se lee en el servidor (la clave
 * pública no tiene acceso) y nunca sale el hash del PIN hacia el navegador.
 */
export async function getPublishedProject(slug: string): Promise<Project | null> {
  const { data } = await createServiceClient()
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()
  return data ? { ...(data as Project), pin_admin: null } : null
}
