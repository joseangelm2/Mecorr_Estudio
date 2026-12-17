import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { findTicketProject, MAX_SEATS } from '@/lib/boletos/server'
import { renderBoletoImage } from '@/lib/boletos/render-png'
import { download } from '@/lib/lista/boleto-assets'

interface Params { params: Promise<{ token: string }> }

/**
 * Imagen de la vista previa de WhatsApp: la foto principal (hero) de la invitación en JPEG ligero
 * (WhatsApp degrada a miniatura lo que pasa de ~300 KB). Sin foto, usa el boleto.
 */
export async function GET(req: NextRequest, { params }: Params) {
  const { token } = await params
  const project = await findTicketProject(token)
  if (!project) return NextResponse.json({ error: 'Enlace no disponible' }, { status: 404 })

  const sp = req.nextUrl.searchParams
  const seats = Number(sp.get('n') ?? 1)
  if (!Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS) {
    return NextResponse.json({ error: 'Número de asientos inválido' }, { status: 400 })
  }

  const src = project.hero_photo_url || project.photos?.[0]
  const photo = src ? await download(src, req.nextUrl.origin) : null
  if (photo) {
    const jpg = await sharp(photo).rotate().resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
    return new NextResponse(new Uint8Array(jpg), {
      headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300' },
    })
  }

  const png = Buffer.from(await (await renderBoletoImage(project, seats, sp.get('name') ?? '', req.nextUrl.origin)).arrayBuffer())
  const jpg = await sharp(png).flatten({ background: '#ffffff' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer()
  return new NextResponse(new Uint8Array(jpg), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=300' },
  })
}
