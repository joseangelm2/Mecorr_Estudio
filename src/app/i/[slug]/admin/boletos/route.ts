import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { extractBearerToken, verifyToken } from '@/lib/lista/auth'
import { renderBoletosPdf, type BoletoEvent } from '@/lib/lista/boleto-render'
import type { Invitado } from '@/types/invitation'

interface Params { params: Promise<{ slug: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  const { slug } = await params
  const payload = verifyToken(extractBearerToken(req.headers.get('authorization')) ?? '')
  if (!payload || payload.slug !== slug) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createServiceClient()
  const { data: project } = await supabase
    .from('projects')
    .select('id, template, quinceanera_name, event_date, ceremony, color_theme, extra_config, hero_photo_url, photos')
    .eq('slug', slug)
    .single()

  if (!project) return NextResponse.json({ error: 'Evento no encontrado' }, { status: 404 })

  const { data: invitados } = await supabase
    .from('invitados')
    .select('*, grupo:grupos_evento(id, nombre, color, orden)')
    .eq('project_id', project.id)
    .eq('confirmacion', 'SI')

  if (!invitados || invitados.length === 0) {
    return NextResponse.json({ error: 'Sin invitados confirmados' }, { status: 404 })
  }

  const uint8 = await renderBoletosPdf(project as BoletoEvent, invitados as Invitado[], req.nextUrl.origin)

  return new NextResponse(uint8, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="boletos-${slug}.pdf"`,
    },
  })
}
