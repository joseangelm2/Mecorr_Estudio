import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { findTicketProject, MAX_SEATS } from '@/lib/boletos/server'
import { isBoda } from '@/lib/registro/schema'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ token: string }>
  searchParams: Promise<{ n?: string; name?: string }>
}

function read(sp: { n?: string; name?: string }) {
  const n = Number(sp.n ?? 1)
  return {
    seats: Number.isInteger(n) && n >= 1 && n <= MAX_SEATS ? n : 1,
    name: String(sp.name ?? '').replace(/\s+/g, ' ').trim().slice(0, 60),
  }
}

async function baseUrl() {
  const fixed = (process.env.NEXT_PUBLIC_APP_URL ?? '').replace(/\/+$/, '')
  if (fixed) return fixed
  const h = await headers()
  return `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
}

/** Página que WhatsApp lee para mostrar el boleto como imagen grande en el mensaje. */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) return { title: 'Pase digital', robots: { index: false, follow: false } }
  const { seats, name } = read(await searchParams)
  const evento = isBoda(project.template) ? 'Nuestra Boda' : 'XV Años'
  const image = `${await baseUrl()}/boletos/${token}/preview?n=${seats}${name ? `&name=${encodeURIComponent(name)}` : ''}`
  const title = `${evento} ${project.quinceanera_name}${name ? ` — ${name}` : ''}`
  const description = `Pase digital para ${seats} ${seats === 1 ? 'persona' : 'personas'}`
  return {
    title,
    description,
    robots: { index: false, follow: false },
    openGraph: { title, description, type: 'website', images: [{ url: image, width: 600, height: 1000, type: 'image/jpeg' }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function PasePage({ params, searchParams }: Props) {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) {
    return (
      <main className="rg-root flex min-h-screen items-center justify-center bg-gray-50 px-6 text-center">
        <h1 className="text-xl font-bold text-gray-900">Este pase ya no está disponible</h1>
      </main>
    )
  }
  const { seats, name } = read(await searchParams)
  const q = `n=${seats}${name ? `&name=${encodeURIComponent(name)}` : ''}`
  return (
    <main className="rg-root flex min-h-screen flex-col items-center gap-4 bg-neutral-100 px-5 py-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/boletos/${token}/png?${q}`} alt={`Pase digital para ${seats} ${seats === 1 ? 'persona' : 'personas'}`} className="w-full max-w-sm rounded-2xl shadow-md" />
      <a href={`/boletos/${token}/png?${q}&download=1`} download className="rounded-xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white">
        Descargar boleto
      </a>
    </main>
  )
}
