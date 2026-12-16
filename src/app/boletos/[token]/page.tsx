import type { Metadata } from 'next'
import { findTicketProject } from '@/lib/boletos/server'
import { boletoTheme } from '@/lib/lista/boleto-theme'
import { TicketForm } from '@/components/boletos/TicketForm'
import { isBoda } from '@/lib/registro/schema'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Boletos de tu invitación — MeCorr Estudio',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

interface Props {
  params: Promise<{ token: string }>
}

export default async function BoletosPage({ params }: Props) {
  const { token } = await params
  const project = await findTicketProject(token)

  if (!project) {
    return (
      <main className="rg-root flex min-h-screen items-center justify-center bg-gray-50 px-6 text-center">
        <div className="max-w-sm">
          <h1 className="text-xl font-bold text-gray-900">Este enlace ya no está disponible</h1>
          <p className="mt-2 text-sm text-gray-600">Escríbenos por WhatsApp y con gusto te enviamos uno nuevo.</p>
        </div>
      </main>
    )
  }

  const theme = boletoTheme(project)
  const evento = isBoda(project.template) ? 'Nuestra Boda' : 'XV Años'

  return (
    <main className="rg-root relative min-h-screen px-5 py-10" style={{ backgroundColor: theme.page }}>
      {theme.background && (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${theme.background.src})`, opacity: theme.background.opacity }}
        />
      )}
      <div className="relative mx-auto max-w-md">
        <p className="text-center text-xs uppercase tracking-[0.25em]" style={{ color: theme.subheading }}>Boletos de entrada</p>
        <h1 className="mt-2 text-center text-3xl font-bold" style={{ color: theme.heading }}>{evento}</h1>
        <p className="mt-1 text-center text-xl italic" style={{ color: theme.subheading }}>{project.quinceanera_name}</p>
        <p className="mx-auto mt-4 max-w-xs text-center text-sm text-gray-600">
          Captura los datos de cada invitado y prepara su mensaje de WhatsApp con el boleto y el enlace de su invitación.
        </p>

        <TicketForm
          token={token}
          festejada={project.quinceanera_name}
          evento={evento}
          confirmPhone={project.rsvp_phone}
          colors={{ heading: theme.heading, subheading: theme.subheading, accent: theme.accent, card: theme.card, text: theme.text, label: theme.label }}
        />
      </div>
    </main>
  )
}
