import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/service'
import { isToken } from '@/lib/enlaces/server'
import { LinkManager, type GuestLink } from '@/components/enlaces/LinkManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Enlaces de tu invitación — MeCorr Estudio',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

interface Props {
  params: Promise<{ token: string }>
}

async function load(token: string) {
  if (!isToken(token)) return null
  const db = createServiceClient()
  const { data: admin } = await db.from('project_link_admin').select('project_id').eq('token', token).eq('enabled', true).maybeSingle()
  if (!admin) return null
  const { data: project } = await db.from('projects').select('slug, status, quinceanera_name').eq('id', admin.project_id).single()
  if (!project) return null
  const { data: links } = await db
    .from('invitation_links')
    .select('id, name, whatsapp, token, max_devices, invitation_link_devices(created_at)')
    .eq('project_id', admin.project_id)
    .order('created_at', { ascending: true })
  return { project, links: (links ?? []) as unknown as GuestLink[] }
}

export default async function EnlacesPage({ params }: Props) {
  const { token } = await params
  const found = await load(token)

  if (!found) {
    return (
      <main className="rg-root flex min-h-screen items-center justify-center bg-gray-50 px-6 text-center">
        <div className="max-w-sm">
          <h1 className="text-xl font-bold text-gray-900">Este enlace ya no está disponible</h1>
          <p className="mt-2 text-sm text-gray-600">Escríbenos por WhatsApp y con gusto te enviamos uno nuevo.</p>
        </div>
      </main>
    )
  }

  const h = await headers()
  const baseUrl =
    (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/+$/, '') ||
    `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`

  return (
    <LinkManager
      token={token}
      name={found.project.quinceanera_name}
      published={found.project.status === 'published'}
      invitationUrl={`${baseUrl}/i/${found.project.slug}`}
      links={found.links}
    />
  )
}
