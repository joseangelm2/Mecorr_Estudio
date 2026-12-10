'use server'

import { revalidatePath } from 'next/cache'
import { createServiceClient } from '@/lib/supabase/service'
import { isToken, MAX_LINKS, newToken } from '@/lib/enlaces/server'

type Result = { error: string } | null

/** El token del enlace de administración es la única credencial: se revalida en cada acción. */
async function ownerProject(token: string): Promise<string> {
  if (isToken(token)) {
    const { data } = await createServiceClient()
      .from('project_link_admin')
      .select('project_id')
      .eq('token', token)
      .eq('enabled', true)
      .maybeSingle()
    if (data) return data.project_id as string
  }
  throw new Error('Este enlace ya no está disponible')
}

const clampDevices = (n: number) => Math.min(10, Math.max(1, Math.trunc(n) || 1))

/** Un enlace por línea: "Nombre" o "Nombre, teléfono". */
export async function createLinks(token: string, text: string, maxDevices: number): Promise<Result> {
  const projectId = await ownerProject(token)
  const rows = String(text)
    .split('\n')
    .map(line => {
      const [name = '', phone = ''] = line.split(',')
      return { name: name.trim().slice(0, 80), whatsapp: phone.replace(/\D/g, '').slice(0, 15) || null }
    })
    .filter(r => r.name)
  if (!rows.length) return { error: 'Escribe al menos un nombre.' }

  const db = createServiceClient()
  const { count } = await db.from('invitation_links').select('id', { count: 'exact', head: true }).eq('project_id', projectId)
  if ((count ?? 0) + rows.length > MAX_LINKS) return { error: `El máximo es de ${MAX_LINKS} enlaces.` }

  const { error } = await db.from('invitation_links').insert(
    rows.map(r => ({ ...r, project_id: projectId, token: newToken(16), max_devices: clampDevices(maxDevices) })),
  )
  if (error) return { error: 'No se pudieron crear los enlaces.' }
  revalidatePath(`/enlaces/${token}`)
  return null
}

export async function setMaxDevices(token: string, linkId: string, maxDevices: number): Promise<Result> {
  const projectId = await ownerProject(token)
  const { error } = await createServiceClient()
    .from('invitation_links')
    .update({ max_devices: clampDevices(maxDevices) })
    .eq('id', linkId)
    .eq('project_id', projectId)
  if (error) return { error: 'No se pudo guardar.' }
  revalidatePath(`/enlaces/${token}`)
  return null
}

export async function releaseDevices(token: string, linkId: string): Promise<Result> {
  const projectId = await ownerProject(token)
  const db = createServiceClient()
  const { data: link } = await db.from('invitation_links').select('id').eq('id', linkId).eq('project_id', projectId).maybeSingle()
  if (!link) return { error: 'Ese enlace ya no existe.' }
  const { error } = await db.from('invitation_link_devices').delete().eq('link_id', link.id)
  if (error) return { error: 'No se pudo liberar.' }
  revalidatePath(`/enlaces/${token}`)
  return null
}

export async function deleteLink(token: string, linkId: string): Promise<Result> {
  const projectId = await ownerProject(token)
  const { error } = await createServiceClient().from('invitation_links').delete().eq('id', linkId).eq('project_id', projectId)
  if (error) return { error: 'No se pudo borrar.' }
  revalidatePath(`/enlaces/${token}`)
  return null
}
