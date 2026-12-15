import type { Metadata } from 'next'
import { findTicketProject, SEAT_OPTIONS } from '@/lib/boletos/server'
import { boletoTheme } from '@/lib/lista/boleto-theme'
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
  const base = `/boletos/${token}/pdf`
  const evento = isBoda(project.template) ? 'Nuestra Boda' : 'XV Años'

  return (
    <main className="rg-root min-h-screen px-5 py-10" style={{ backgroundColor: theme.page }}>
      <div className="mx-auto max-w-md">
        <p className="text-center text-xs uppercase tracking-[0.25em]" style={{ color: theme.subheading }}>Boletos de entrada</p>
        <h1 className="mt-2 text-center text-3xl font-bold" style={{ color: theme.heading }}>{evento}</h1>
        <p className="mt-1 text-center text-xl italic" style={{ color: theme.subheading }}>{project.quinceanera_name}</p>
        <p className="mx-auto mt-4 max-w-xs text-center text-sm text-gray-600">
          Descarga el boleto según los lugares de cada invitado. Imprímelo o compártelo y anota el nombre en la línea.
        </p>

        <ul className="mt-8 grid grid-cols-2 gap-3">
          {SEAT_OPTIONS.map(n => (
            <li key={n} className="flex flex-col items-center rounded-2xl bg-white p-4 shadow-sm">
              <span className="text-4xl font-bold" style={{ color: theme.accent }}>{n}</span>
              <span className="text-xs uppercase tracking-widest text-gray-500">{n === 1 ? 'asiento' : 'asientos'}</span>
              <a
                href={`${base}?n=${n}`}
                className="mt-3 w-full rounded-xl px-3 py-2 text-center text-xs font-medium text-white"
                style={{ backgroundColor: theme.heading }}
              >
                Descargar
              </a>
            </li>
          ))}
        </ul>

        <a
          href={base}
          className="mt-4 block rounded-2xl border-2 bg-white px-4 py-3 text-center text-sm font-semibold"
          style={{ borderColor: theme.heading, color: theme.heading }}
        >
          Descargar los 6 boletos en un PDF
        </a>
      </div>
    </main>
  )
}
