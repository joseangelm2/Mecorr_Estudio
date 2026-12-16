import { NextRequest, NextResponse } from 'next/server'
import { findTicketProject, MAX_SEATS } from '@/lib/boletos/server'
import { renderBoletoImage } from '@/lib/boletos/render-png'

interface Params { params: Promise<{ token: string }> }

/** Boleto en PNG con el diseño de la invitación: ?n=1…6 asientos y ?name= opcional. */
export async function GET(req: NextRequest, { params }: Params) {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) return NextResponse.json({ error: 'Enlace no disponible' }, { status: 404 })

  const sp = req.nextUrl.searchParams
  const seats = Number(sp.get('n') ?? 1)
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    return NextResponse.json({ error: 'Número de asientos inválido' }, { status: 400 })
  }

  return renderBoletoImage(project, seats, sp.get('name') ?? '', req.nextUrl.origin, {
    'Cache-Control': 'public, max-age=300',
    ...(sp.get('download') ? { 'Content-Disposition': `attachment; filename="boleto-${seats}-${project.slug}.png"` } : {}),
  })
}
