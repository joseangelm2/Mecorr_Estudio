import 'server-only'
import React from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import QRCode from 'qrcode'
import { BoletoPDF, type BoletoGuest } from '@/components/lista/BoletoPDF'
import { loadBoletoAssets } from './boleto-assets'
import type { BoletoProject } from './boleto-theme'

export interface BoletoEvent extends BoletoProject {
  quinceanera_name: string
  event_date: string
  ceremony: { venue?: string; mapsUrl?: string } | null
}

/** PDF con una página por boleto, con el diseño de la invitación. El QR lleva a la ubicación. */
export async function renderBoletosPdf(event: BoletoEvent, invitados: BoletoGuest[], origin: string): Promise<Uint8Array<ArrayBuffer>> {
  const mapsUrl = event.ceremony?.mapsUrl ?? ''
  const qr = mapsUrl ? await QRCode.toDataURL(mapsUrl, { width: 180, margin: 1 }) : ''
  const qrDataUrls: Record<string, string> = {}
  if (qr) for (const inv of invitados) qrDataUrls[inv.id] = qr

  const element = React.createElement(BoletoPDF, {
    invitados,
    template: event.template,
    festejada: event.quinceanera_name,
    eventDate: event.event_date,
    venue: event.ceremony?.venue ?? '',
    qrDataUrls,
    assets: await loadBoletoAssets(event, origin),
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return new Uint8Array(await renderToBuffer(element as any))
}
