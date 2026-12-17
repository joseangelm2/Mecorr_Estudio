import 'server-only'
import { ImageResponse } from 'next/og'
import QRCode from 'qrcode'
import { loadBoletoAssets } from '@/lib/lista/boleto-assets'
import type { BoletoProject } from '@/lib/lista/boleto-theme'
import { LOGO_DATA_URI, LOGO_HEIGHT, LOGO_WIDTH } from '@/lib/registro/logo-data'
import { isBoda } from '@/lib/registro/schema'

export interface BoletoEvent extends BoletoProject {
  quinceanera_name: string
  event_date: string
  ceremony: { venue?: string; mapsUrl?: string } | null
  reception?: { venue?: string; mapsUrl?: string; mapLink?: string } | null
}

const W = 600
const BANNER = 84

/**
 * Boleto en PNG con el diseño de la invitación. Lo usan la página pública de boletos y la
 * Lista de invitados. `headers` se agrega a la respuesta HTTP.
 */
export async function renderBoletoImage(
  project: BoletoEvent,
  seats: number,
  guestName: string,
  origin: string,
  headers: Record<string, string> = {},
): Promise<ImageResponse> {
  seats = Math.max(1, Math.trunc(seats) || 1)
  const guest = guestName.replace(/\s+/g, ' ').trim().slice(0, 60)
  const assets = await loadBoletoAssets(project, origin)
  const { theme, photo, background, separator, decorations } = assets
  // El QR lleva a la recepción, no a la ceremonia
  const mapsUrl = project.reception?.mapsUrl || project.reception?.mapLink || ''
  const qr = mapsUrl ? await QRCode.toDataURL(mapsUrl, { width: 240, margin: 1 }) : ''
  const venue = project.reception?.venue ?? ''
  const raw = new Date(project.event_date).toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  const date = raw.charAt(0).toUpperCase() + raw.slice(1)

  // Satori no calcula alto automático: se estima según el contenido
  const sepH = separator ? Math.round(240 / separator.ratio) + 14 : 0
  const height =
    92 + 100 + 40 + (photo ? 446 + 24 : 0) + 150 + sepH +
    56 + 110 + 64 + (guest.length > 16 ? 34 : 0) + 70 + (date.length > 30 ? 34 : 70) + (venue.length > 30 ? 34 : 0) + (qr ? 230 : 0)

  const label = { display: 'flex', fontSize: 16, textTransform: 'uppercase' as const, letterSpacing: 2, color: theme.label, marginBottom: 6 }
  const value = { display: 'flex', fontSize: 22, fontWeight: 700, color: theme.text }

  return new ImageResponse(
    (
      <div style={{ display: 'flex', flexDirection: 'column', width: W, height, backgroundColor: theme.page, padding: `92px 52px ${100 + 40}px`, position: 'relative' }}>
        {/* eslint-disable @next/next/no-img-element, jsx-a11y/alt-text */}
        {background && <img src={background.data} width={W} height={height} style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }} />}

        {photo && <img src={photo.data} width={496} height={446} style={{ borderRadius: 28, objectFit: 'cover', marginBottom: 24 }} />}

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
          <div style={{ ...label, color: theme.subheading, marginBottom: 10 }}>Boleto de entrada</div>
          <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, color: theme.heading, marginBottom: 6 }}>{isBoda(project.template) ? 'Nuestra Boda' : 'XV Años'}</div>
          <div style={{ display: 'flex', fontSize: 34, fontStyle: 'italic', color: theme.subheading, textAlign: 'center' }}>{project.quinceanera_name}</div>
          {separator && <img src={separator.data} width={240} height={Math.round(240 / separator.ratio)} style={{ marginTop: 14 }} />}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', backgroundColor: theme.card, borderRadius: 24, padding: '28px 36px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 300 }}>
              <div style={label}>Invitado</div>
              {guest
                ? <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: theme.text }}>{guest}</div>
                : <div style={{ width: 260, height: 32, borderBottom: `2px solid ${theme.label}` }} />}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <div style={label}>{seats === 1 ? 'Asiento' : 'Asientos'}</div>
              <div style={{ display: 'flex', fontSize: 56, fontWeight: 700, color: theme.accent }}>{seats}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20, padding: '10px 0', borderTop: `1px solid ${theme.label}`, borderBottom: `1px solid ${theme.label}`, fontSize: 24, fontWeight: 700, color: theme.accent, textAlign: 'center' }}>
            {`Pase digital para ${seats} ${seats === 1 ? 'persona' : 'personas'}`}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 20 }}>
            <div style={label}>Fecha</div>
            <div style={value}>{date}</div>
          </div>
          {venue && (
            <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 20 }}>
              <div style={label}>Lugar</div>
              <div style={value}>{venue}</div>
            </div>
          )}
          {qr && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Sobre blanco para que se pueda escanear en temas oscuros */}
              <div style={{ display: 'flex', backgroundColor: '#ffffff', padding: 6, borderRadius: 8 }}>
                <img src={qr} width={160} height={160} />
              </div>
              <div style={{ display: 'flex', fontSize: 16, color: theme.label, marginTop: 10 }}>Escanea para llegar a la recepción</div>
            </div>
          )}
        </div>

        {decorations.map((d, i) => {
          const full = d.place === 'top' || d.place === 'bottom'
          const w = full ? W : (d.width ?? 70) * 2
          const pos = {
            top: { top: 0, left: 0 }, bottom: { bottom: BANNER, left: 0 },
            tl: { top: 8, left: 8 }, tr: { top: 8, right: 8 }, bl: { bottom: BANNER + 8, left: 8 }, br: { bottom: BANNER + 8, right: 8 },
          }[d.place]
          return <img key={i} src={d.data} width={w} height={Math.round(w / d.ratio)} style={{ position: 'absolute', ...pos }} />
        })}

        <div style={{ position: 'absolute', bottom: 0, left: 0, width: W, height: BANNER, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#1c1917' }}>
          <img src={LOGO_DATA_URI} width={Math.round(56 * LOGO_WIDTH / LOGO_HEIGHT)} height={56} />
          <div style={{ display: 'flex', fontSize: 20, letterSpacing: 2, color: '#d6d3d1', marginLeft: 18 }}>Invitaciones digitales</div>
        </div>
      </div>
    ),
    { width: W, height, headers },
  )
}
