'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { newToken } from '@/lib/enlaces/server'

export interface LinkAdminRow {
  enabled: boolean
  token: string
}

async function requireAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('No autorizado')
}

/** Activa o desactiva la protección. La primera activación crea el enlace de administración. */
export async function setLinkProtection(projectId: string, enabled: boolean): Promise<LinkAdminRow> {
  await requireAdmin()
  const db = createServiceClient()
  const { data: project } = await db.from('projects').select('tiene_lista_invitados').eq('id', projectId).single()
  if (enabled && project?.tiene_lista_invitados) {
    throw new Error('Esta invitación usa Lista de invitados; desactívala antes de proteger enlaces.')
  }
  const { data: existing } = await db.from('project_link_admin').select('token').eq('project_id', projectId).maybeSingle()
  const row = { project_id: projectId, enabled, token: existing?.token ?? newToken() }
  const { error } = await db.from('project_link_admin').upsert(row, { onConflict: 'project_id' })
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/projects/${projectId}`)
  return { enabled, token: row.token }
}

/** Invalida el enlace de administración anterior (los enlaces de invitados no cambian). */
export async function regenerateLinkAdminToken(projectId: string): Promise<LinkAdminRow> {
  await requireAdmin()
  const { data, error } = await createServiceClient()
    .from('project_link_admin')
    .update({ token: newToken() })
    .eq('project_id', projectId)
    .select('enabled, token')
    .single()
  if (error || !data) throw new Error(error?.message ?? 'No se pudo regenerar')
  revalidatePath(`/admin/projects/${projectId}`)
  return data as LinkAdminRow
}
