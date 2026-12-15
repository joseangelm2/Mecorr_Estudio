import { NextRequest, NextResponse } from 'next/server'
import { findTicketProject, MAX_SEATS, SEAT_OPTIONS } from '@/lib/boletos/server'
import { renderBoletosPdf } from '@/lib/lista/boleto-render'

interface Params { params: Promise<{ token: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) return NextResponse.json({ error: 'Enlace no disponible' }, { status: 404 })

  // ?n=1…6 descarga un boleto; sin n, los seis en un solo PDF
  const raw = req.nextUrl.searchParams.get('n')
  const seats = raw === null ? SEAT_OPTIONS : [Number(raw)]
  if (seats.some(n => !Number.isInteger(n) || n < 1 || n > MAX_SEATS)) {
    return NextResponse.json({ error: 'Número de asientos inválido' }, { status: 400 })
  }

  const pdf = await renderBoletosPdf(
    project,
    seats.map(n => ({ id: `asientos-${n}`, titular: '', num_invitados: n })),
    req.nextUrl.origin,
  )
  const name = raw === null ? `boletos-${project.slug}` : `boleto-${raw}-${Number(raw) === 1 ? 'asiento' : 'asientos'}-${project.slug}`
  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${name}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
