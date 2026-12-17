import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { findTicketProject, MAX_SEATS } from '@/lib/boletos/server'
import { renderBoletoImage } from '@/lib/boletos/render-png'

interface Params { params: Promise<{ token: string }> }

/** Boleto en JPEG ligero para la vista previa de WhatsApp (el PNG pasa de ~300 KB y se degrada a miniatura). */
export async function GET(req: NextRequest, { params }: Params) {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) return NextResponse.json({ error: 'Enlace no disponible' }, { status: 404 })

  const sp = req.nextUrl.searchParams
  const seats = Number(sp.get('n') ?? 1)
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    return NextResponse.json({ error: 'Número de asientos inválido' }, { status: 400 })
  }

  const png = Buffer.from(await (await renderBoletoImage(project, seats, sp.get('name') ?? '', req.nextUrl.origin)).arrayBuffer())
  const jpg = await sharp(png).flatten({ background: '#ffffff' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
  return new NextResponse(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300' },
  })
}
