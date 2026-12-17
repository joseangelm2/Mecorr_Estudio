import 'server-only'
import { createServiceClient } from '@/lib/supabase/service'
import { isToken, newToken } from '@/lib/enlaces/server'
import type { Project } from '@/types/invitation'

export const MAX_SEATS = 6

/** Asientos de los boletos genéricos: 1, 2, … 6. */
export const SEAT_OPTIONS = Array.from({ length: MAX_SEATS }, (_, i) => i + 1)

/**
 * Crea el enlace de boletos si aún no existe. Nunca lanza: publicar una invitación no
 * debe fallar porque el enlace no se pudo crear (p. ej. migración 0018 sin aplicar).
 */
export async function ensureTicketLink(projectId: string): Promise<string | null> {
  try {
    const db = createServiceClient()
    const { data: existing } = await db.from('project_ticket_links').select('token').eq('project_id', projectId).maybeSingle()
    if (existing) return existing.token
    const token = newToken()
    const { error } = await db.from('project_ticket_links').insert({ project_id: projectId, token })
    if (error) {
      // Dos publicaciones simultáneas: gana la primera
      const { data } = await db.from('project_ticket_links').select('token').eq('project_id', projectId).maybeSingle()
      if (data) return data.token
      console.error('ensureTicketLink', error.message)
      return null
    }
    return token
  } catch (e) {
    console.error('ensureTicketLink', e)
    return null
  }
}

export type TicketProject = Pick<
  Project,
  'id' | 'slug' | 'template' | 'quinceanera_name' | 'event_date' | 'ceremony' | 'reception' | 'color_theme' | 'extra_config' | 'hero_photo_url' | 'photos' | 'rsvp_phone' | 'tiene_lista_invitados'
>

/** Proyecto PUBLICADO al que pertenece el token; null si no existe o está en borrador. */
export async function findTicketProject(token: unknown): Promise<TicketProject | null> {
  if (!isToken(token)) return null
  const db = createServiceClient()
  const { data: link } = await db.from('project_ticket_links').select('project_id').eq('token', token).maybeSingle()
  if (!link) return null
  const { data } = await db
    .from('projects')
    .select('id, slug, template, quinceanera_name, event_date, ceremony, reception, color_theme, extra_config, hero_photo_url, photos, rsvp_phone, tiene_lista_invitados')
    .eq('id', link.project_id)
    .eq('status', 'published')
    .maybeSingle()
  return (data as TicketProject | null) ?? null
}
