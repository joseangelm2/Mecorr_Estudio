import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/service'
import { extractBearerToken, verifyToken } from '@/lib/lista/auth'
import { renderBoletoImage, type BoletoEvent } from '@/lib/boletos/render-png'
import type { Invitado } from '@/types/invitation'

interface Params { params: Promise<{ slug: string; id: string }> }

export async function GET(req: NextRequest, { params }: Params) {
  const { slug, id } = await params
  const payload = verifyToken(extractBearerToken(req.headers.get('authorization')) ?? '')
  if (!payload || payload.slug !== slug) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const supabase = createServiceClient()

  const { data: project } = await supabase
    .from('projects')
    .select('id, template, quinceanera_name, event_date, ceremony, reception, color_theme, extra_config, hero_photo_url, photos')
    .eq('slug', slug)
    .single()

  if (!project) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  // El invitado debe pertenecer a este evento
  const { data: invitado } = await supabase
    .from('invitados')
    .select('*, grupo:grupos_evento(id, nombre, color, orden)')
    .eq('id', id)
    .eq('project_id', project.id)
    .single()

  if (!invitado) {
    return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  }

  if (invitado.confirmacion !== 'SI') {
    return NextResponse.json({ error: 'El invitado no ha confirmado asistencia' }, { status: 422 })
  }

  const { titular, num_invitados } = invitado as Invitado
  const slugName = titular.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'invitado'
  return renderBoletoImage(project as BoletoEvent, num_invitados, titular, req.nextUrl.origin, {
    'Content-Disposition': `attachment; filename*=UTF-8''boleto-${encodeURIComponent(slugName)}.png`,
  })
}
