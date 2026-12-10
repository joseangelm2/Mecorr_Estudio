import 'server-only'
import { createHash, randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

export const DEVICE_COOKIE = 'inv_dev'
export const MAX_LINKS = 500
const TOKEN_RE = /^[A-Za-z0-9_-]{22,43}$/

export const newToken = (bytes = 32) => randomBytes(bytes).toString('base64url')
export const hashDevice = (id: string) => createHash('sha256').update(id).digest('hex')
export const isToken = (v: unknown): v is string => typeof v === 'string' && TOKEN_RE.test(v)

/** Códigos de PostgREST/Postgres para "la tabla no existe" (migración 0016 sin aplicar). */
const MISSING_TABLE = new Set(['42P01', 'PGRST205'])

export async function isProtected(projectId: string): Promise<boolean> {
  const { data, error } = await createServiceClient()
    .from('project_link_admin')
    .select('enabled')
    .eq('project_id', projectId)
    .maybeSingle()
  if (error) {
    // Sin la migración no hay nada protegido; cualquier otro error no debe abrir la invitación.
    if (MISSING_TABLE.has(error.code)) return false
    throw new Error(error.message)
  }
  return !!data?.enabled
}

export async function findLink(projectId: string, token: unknown): Promise<{ id: string; name: string; max_devices: number } | null> {
  if (!isToken(token)) return null
  const { data } = await createServiceClient()
    .from('invitation_links')
    .select('id, name, max_devices')
    .eq('project_id', projectId)
    .eq('token', token)
    .maybeSingle()
  return data
}

export type Access = { state: 'allowed' } | { state: 'claim'; name: string } | { state: 'blocked' } | { state: 'invalid' }

/** Decide si esta visita puede ver la invitación. El admin con sesión siempre puede. */
export async function checkAccess(projectId: string, token: unknown): Promise<Access> {
  if (!(await isProtected(projectId))) return { state: 'allowed' }

  const auth = await createClient()
  const { data: session } = await auth.auth.getUser()
  if (session.user) return { state: 'allowed' }

  const link = await findLink(projectId, token)
  if (!link) return { state: 'invalid' }

  const { data: devices } = await createServiceClient()
    .from('invitation_link_devices')
    .select('device_hash')
    .eq('link_id', link.id)
  const device = (await cookies()).get(DEVICE_COOKIE)?.value
  if (device && devices?.some(d => d.device_hash === hashDevice(device))) return { state: 'allowed' }
  return (devices?.length ?? 0) < link.max_devices ? { state: 'claim', name: link.name } : { state: 'blocked' }
}
