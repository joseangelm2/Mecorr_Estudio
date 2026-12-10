'use server'

import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { DEVICE_COOKIE, findLink, hashDevice, isProtected, newToken } from '@/lib/enlaces/server'

/** Vincula este navegador al enlace. Al fijar la cookie, Next vuelve a renderizar la página. */
export async function openProtectedInvitation(slug: string, token: string): Promise<{ error: string } | null> {
  const supabase = await createClient()
  const { data: project } = await supabase.from('projects').select('id').eq('slug', slug).eq('status', 'published').maybeSingle()
  const link = project && (await isProtected(project.id)) ? await findLink(project.id, token) : null
  if (!link) return { error: 'Este enlace ya no está disponible.' }

  const store = await cookies()
  const device = store.get(DEVICE_COOKIE)?.value ?? newToken()
  const { data: ok, error } = await createServiceClient().rpc('claim_invitation_device', { p_link: link.id, p_hash: hashDevice(device) })
  if (error) return { error: 'No pudimos abrir la invitación. Intenta de nuevo.' }
  if (!ok) return { error: 'Este enlace ya se abrió en otro dispositivo.' }

  store.set(DEVICE_COOKIE, device, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return null
}
