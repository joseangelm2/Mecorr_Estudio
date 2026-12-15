import {
  Document, Page, View, Text, Image, StyleSheet, Font,
} from '@react-pdf/renderer'
import { isBoda } from '@/lib/registro/schema'
import type { BoletoAssets } from '@/lib/lista/boleto-assets'
import type { Invitado } from '@/types/invitation'

// Sin guiones: los apellidos pasan completos a la línea siguiente
Font.registerHyphenationCallback(word => [word])

const WIDTH = 300

const styles = StyleSheet.create({
  sheet: { position: 'relative', padding: '46 26 50 26' },
  background: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' },
  photo: { width: '100%', height: 223, borderRadius: 14, objectFit: 'cover', marginBottom: 12 },
  heading: { alignItems: 'center', marginBottom: 12 },
  kicker: { fontSize: 8, textTransform: 'uppercase', letterSpacing: 2, marginBottom: 5 },
  title: { fontFamily: 'Times-Bold', fontSize: 22, marginBottom: 3, textAlign: 'center' },
  name: { fontFamily: 'Times-Italic', fontSize: 18, textAlign: 'center' },
  separator: { width: 120, marginTop: 7 },
  card: { borderRadius: 12, padding: '14 18' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  label: { fontSize: 8, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 3 },
  value: { fontSize: 11, fontWeight: 'bold' },
  guest: { fontSize: 14, fontWeight: 'bold', maxWidth: 150 },
  seats: { fontSize: 28, fontWeight: 'bold' },
  qrSection: { alignItems: 'center', marginTop: 4 },
  // El QR va siempre sobre blanco para que se pueda escanear en temas oscuros
  qrBox: { backgroundColor: '#ffffff', padding: 3, borderRadius: 4 },
  qrCaption: { fontSize: 8, marginTop: 5 },
})

/** Los boletos genéricos van sin nombre: `titular` vacío deja una línea para escribirlo. */
export type BoletoGuest = Pick<Invitado, 'id' | 'titular' | 'num_invitados'>

interface Props {
  invitados: BoletoGuest[]
  template: string
  festejada: string
  eventDate: string
  venue: string
  qrDataUrls: Record<string, string>
  assets: BoletoAssets
}

function Decoration({ item }: { item: BoletoAssets['decorations'][number] }) {
  const { place, ratio } = item
  const width = place === 'top' || place === 'bottom' ? WIDTH : item.width ?? 70
  const position = {
    top: { top: 0, left: 0 },
    bottom: { bottom: 0, left: 0 },
    tl: { top: 4, left: 4 },
    tr: { top: 4, right: 4 },
    bl: { bottom: 4, left: 4 },
    br: { bottom: 4, right: 4 },
  }[place]
  return <Image src={item.data} style={{ position: 'absolute', width, height: width / ratio, ...position }} />
}

export function BoletoPDF({ invitados, template, festejada, eventDate, venue, qrDataUrls, assets }: Props) {
  const { theme, photo, background, separator, decorations } = assets
  const raw = new Date(eventDate).toLocaleDateString('es-MX', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  const date = raw.charAt(0).toUpperCase() + raw.slice(1)
  const label = [styles.label, { color: theme.label }]
  const value = [styles.value, { color: theme.text }]

  return (
    <Document>
      {invitados.map(inv => (
        // Sin alto fijo: la página crece con el contenido y nunca parte el boleto en dos
        <Page key={inv.id} size={{ width: WIDTH }} style={{ fontFamily: 'Helvetica' }}>
          <View style={[styles.sheet, { backgroundColor: theme.page }]}>
            {background && <Image src={background.data} style={styles.background} />}

            {photo && <Image src={photo.data} style={styles.photo} />}

            <View style={styles.heading}>
              <Text style={[styles.kicker, { color: theme.subheading }]}>Boleto de entrada</Text>
              <Text style={[styles.title, { color: theme.heading }]}>{isBoda(template) ? 'Nuestra Boda' : 'XV Años'}</Text>
              <Text style={[styles.name, { color: theme.subheading }]}>{festejada}</Text>
              {separator && <Image src={separator.data} style={[styles.separator, { height: 120 / separator.ratio }]} />}
            </View>

            <View style={[styles.card, { backgroundColor: theme.card }]}>
              <View style={styles.row}>
                <View>
                  <Text style={label}>Invitado</Text>
                  {inv.titular
                    ? <Text style={[styles.guest, { color: theme.text }]}>{inv.titular}</Text>
                    : <View style={{ width: 140, height: 16, borderBottom: `1 solid ${theme.label}` }} />}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={label}>Asientos</Text>
                  <Text style={[styles.seats, { color: theme.accent }]}>{inv.num_invitados}</Text>
                </View>
              </View>

              <View style={{ marginBottom: 10 }}>
                <Text style={label}>Fecha</Text>
                <Text style={value}>{date}</Text>
              </View>

              <View style={{ marginBottom: 10 }}>
                <Text style={label}>Lugar</Text>
                <Text style={value}>{venue}</Text>
              </View>

              {qrDataUrls[inv.id] && (
                <View style={styles.qrSection}>
                  <View style={styles.qrBox}>
                    <Image src={qrDataUrls[inv.id]} style={{ width: 80, height: 80 }} />
                  </View>
                  <Text style={[styles.qrCaption, { color: theme.label }]}>Escanea para ubicación</Text>
                </View>
              )}
            </View>

            {decorations.map((item, i) => <Decoration key={i} item={item} />)}
          </View>
        </Page>
      ))}
    </Document>
  )
}
