'use server'

import { headers } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/service'
import { isProtected, MAX_LINKS, newToken } from '@/lib/enlaces/server'
import { findTicketProject, MAX_SEATS } from '@/lib/boletos/server'

export interface PreparedMessage {
  text: string
  waUrl: string
  ticketUrl: string
  pngUrl: string
  inviteUrl: string
}

type Result = { error: string } | PreparedMessage

const GRUPO_BOLETOS = 'Boletos'

/** Solo dígitos; un número de 10 dígitos se toma como mexicano (+52). */
function normalizePhone(v: string): string | null {
  const digits = v.replace(/\D/g, '')
  const full = digits.length === 10 ? `52${digits}` : digits
  return full.length >= 11 && full.length <= 15 ? full : null
}

async function baseUrl(): Promise<string> {
  const fixed = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/+$/, '')
  if (fixed) return fixed
  const h = await headers()
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
}

/**
 * Prepara el mensaje de WhatsApp de un invitado. El token del enlace de boletos es la
 * única credencial y se revalida aquí. Según los módulos activos de la invitación:
 *  - Lista de invitados: registra al invitado y usa su enlace personal (?token=).
 *  - Enlaces protegidos: crea su enlace personal vinculado a dispositivos (?p=).
 *  - Ninguno: el enlace normal de la invitación.
 */
export async function prepareTicketMessage(
  token: string,
  input: { name: string; phone: string; seats: number; message: string },
): Promise<Result> {
  const project = await findTicketProject(token)
  if (!project) return { error: 'Este enlace ya no está disponible.' }

  const name = String(input.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
  const phone = normalizePhone(String(input.phone ?? ''))
  const seats = Number(input.seats)
  const intro = String(input.message ?? '').trim().slice(0, 600)
  if (name.length < 2) return { error: 'Escribe el nombre del invitado.' }
  if (!phone) return { error: 'Escribe un teléfono válido (10 dígitos).' }
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) return { error: 'Elige de 1 a 6 asientos.' }

  const db = createServiceClient()
  const base = await baseUrl()
  let inviteUrl = `${base}/i/${project.slug}`
  let listToken: string | null = null

  if (project.tiene_lista_invitados) {
    const { data: existing } = await db
      .from('invitados').select('id, token').eq('project_id', project.id).eq('whatsapp', phone).maybeSingle()
    if (existing) {
      const { error } = await db.from('invitados').update({ titular: name, num_invitados: seats }).eq('id', existing.id)
      if (error) return { error: 'No se pudo guardar al invitado.' }
      listToken = existing.token
    } else {
      const { count } = await db.from('invitados').select('id', { count: 'exact', head: true }).eq('project_id', project.id)
      if ((count ?? 0) >= MAX_LINKS) return { error: `La lista llegó al máximo de ${MAX_LINKS} invitados.` }
      let { data: grupo } = await db
        .from('grupos_evento').select('id').eq('project_id', project.id).eq('nombre', GRUPO_BOLETOS).maybeSingle()
      if (!grupo) {
        const { data } = await db.from('grupos_evento').insert({ project_id: project.id, nombre: GRUPO_BOLETOS }).select('id').single()
        grupo = data
      }
      if (!grupo) return { error: 'No se pudo guardar al invitado.' }
      const { data: created, error } = await db
        .from('invitados')
        .insert({ project_id: project.id, grupo_id: grupo.id, titular: name, num_invitados: seats, whatsapp: phone })
        .select('token').single()
      if (error || !created) return { error: 'No se pudo guardar al invitado.' }
      listToken = created.token
    }
    inviteUrl = `${base}/i/${project.slug}/invitacion?token=${listToken}`
  }

  if (await isProtected(project.id)) {
    const maxDevices = Math.min(10, seats)
    const { data: existing } = await db
      .from('invitation_links').select('id, token').eq('project_id', project.id).eq('whatsapp', phone).maybeSingle()
    let linkToken: string
    if (existing) {
      await db.from('invitation_links').update({ name, max_devices: maxDevices }).eq('id', existing.id)
      linkToken = existing.token
    } else {
      const { count } = await db.from('invitation_links').select('id', { count: 'exact', head: true }).eq('project_id', project.id)
      if ((count ?? 0) >= MAX_LINKS) return { error: `Se alcanzó el máximo de ${MAX_LINKS} enlaces.` }
      linkToken = newToken(16)
      const { error } = await db
        .from('invitation_links')
        .insert({ project_id: project.id, name, whatsapp: phone, token: linkToken, max_devices: maxDevices })
      if (error) return { error: 'No se pudo crear el enlace de la invitación.' }
    }
    // Con protección activa solo este enlace abre la invitación
    inviteUrl = `${base}/i/${project.slug}?p=${linkToken}`
  }

  const q = `n=${seats}&name=${encodeURIComponent(name)}`
  // El mensaje lleva la página del pase: WhatsApp la muestra con el boleto como imagen grande
  const ticketUrl = `${base}/boletos/${token}/pase?${q}`
  const pngUrl = `${base}/boletos/${token}/png?${q}&download=1`
  const confirm = project.rsvp_phone?.trim()
  const lines = [
    intro.replaceAll('{nombre}', name),
    `🎟️ Tu boleto (${seats} ${seats === 1 ? 'asiento' : 'asientos'}):\n${ticketUrl}`,
    `💌 Tu invitación:\n${inviteUrl}`,
    confirm ? `✅ Confirma tu asistencia por WhatsApp al ${confirm}` : '',
  ].filter(Boolean)
  const text = lines.join('\n\n')

  return { text, ticketUrl, pngUrl, inviteUrl, waUrl: `https://wa.me/${phone}?text=${encodeURIComponent(text)}` }
}
