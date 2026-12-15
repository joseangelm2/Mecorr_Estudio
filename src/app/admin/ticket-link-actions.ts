'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin as assertAdmin } from '@/lib/auth/is-admin'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { newToken } from '@/lib/enlaces/server'
import { ensureTicketLink } from '@/lib/boletos/server'

async function requireAdmin() {
  await assertAdmin(await createClient())
}

/** Crea el enlace de boletos si falta (proyectos publicados antes de que existiera). */
export async function createTicketLink(projectId: string): Promise<string> {
  await requireAdmin()
  const token = await ensureTicketLink(projectId)
  if (!token) throw new Error('No se pudo crear el enlace. Verifica que la migración 0018 esté aplicada.')
  revalidatePath(`/admin/projects/${projectId}`)
  return token
}

/** Invalida el enlace anterior y emite uno nuevo. */
export async function regenerateTicketLink(projectId: string): Promise<string> {
  await requireAdmin()
  const token = newToken()
  const { error } = await createServiceClient()
    .from('project_ticket_links')
    .upsert({ project_id: projectId, token }, { onConflict: 'project_id' })
  if (error) throw new Error(error.message)
  revalidatePath(`/admin/projects/${projectId}`)
  return token
}
