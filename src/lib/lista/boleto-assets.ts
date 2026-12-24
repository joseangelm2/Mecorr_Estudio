import 'server-only'
import sharp from 'sharp'
import { boletoTheme, type BoletoProject, type BoletoTheme, type Corner, type ImageFilter } from './boleto-theme'

export interface BoletoImage {
  data: string // data URI (react-pdf no lee webp ni svg)
  ratio: number // ancho / alto
}

export interface BoletoAssets {
  theme: BoletoTheme
  photo?: BoletoImage
  background?: BoletoImage
  separator?: BoletoImage
  decorations: (BoletoImage & { place: 'top' | 'bottom' | Corner; width?: number })[]
}

/** Solo imágenes del propio sitio o del Storage del proyecto: nunca URLs arbitrarias. */
export async function download(src: string, origin: string): Promise<Buffer | null> {
  try {
    const url = new URL(src, origin)
    const allowed = [origin, process.env.NEXT_PUBLIC_SUPABASE_URL].filter(Boolean).map(u => new URL(u!).host)
    if (!allowed.includes(url.host)) return null
    const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(8000) })
    return res.ok ? Buffer.from(await res.arrayBuffer()) : null
  } catch {
    return null // sin imagen, el boleto se genera igual
  }
}

function applyFilter(img: sharp.Sharp, f?: ImageFilter): sharp.Sharp {
  if (!f) return img
  if (f.tint) return img.tint(f.tint)
  // sharp rechaza claves con valor undefined
  return img.modulate({
    hue: Math.round(f.hue ?? 0),
    saturation: f.saturation ?? 1,
    brightness: f.brightness ?? 1,
  })
}

async function encode(img: sharp.Sharp, format: 'png' | 'jpeg'): Promise<BoletoImage> {
  const out = format === 'png' ? img.png() : img.jpeg({ quality: 82 })
  const { data, info } = await out.toBuffer({ resolveWithObject: true })
  return { data: `data:image/${format};base64,${data.toString('base64')}`, ratio: info.width / info.height }
}

async function render(
  src: string | undefined,
  origin: string,
  build: (buf: Buffer) => Promise<BoletoImage>,
): Promise<BoletoImage | undefined> {
  if (!src) return undefined
  const buf = await download(src, origin)
  if (!buf) return undefined
  return build(buf).catch(() => undefined)
}

/** La foto completa sobre una copia difuminada: recortarla podía dejar fuera la cara. */
async function framePhoto(buf: Buffer): Promise<BoletoImage> {
  const size = { width: 600, height: 540 }
  const upright = await sharp(buf).rotate().toBuffer()
  const [back, front] = await Promise.all([
    sharp(upright).resize({ ...size, fit: 'cover' }).blur(18).modulate({ brightness: 0.85 }).toBuffer(),
    sharp(upright).resize({ ...size, fit: 'inside' }).toBuffer(),
  ])
  return encode(sharp(back).composite([{ input: front }]), 'jpeg')
}

export async function loadBoletoAssets(project: BoletoProject, origin: string): Promise<BoletoAssets> {
  const theme = boletoTheme(project)
  const bg = theme.background

  const [photo, background, separator, decorations] = await Promise.all([
    render(project.hero_photo_url || project.photos?.[0], origin, framePhoto),

    // El color y la opacidad se mezclan aquí para entregar un solo fondo ya compuesto
    render(bg?.src, origin, async buf => {
      const layer = await applyFilter(sharp(buf).rotate().resize(600, 1300, { fit: 'cover' }), bg!.filter)
        .ensureAlpha(1)
        .png()
        .toBuffer()
      const faded = await sharp(layer)
        .composite([{
          input: Buffer.from([255, 255, 255, Math.round(Math.min(1, Math.max(0, bg!.opacity)) * 255)]),
          raw: { width: 1, height: 1, channels: 4 }, tile: true, blend: 'dest-in',
        }])
        .png()
        .toBuffer()
      const base = sharp({ create: { width: 600, height: 1300, channels: 3, background: theme.page } })
      return encode(base.composite([{ input: faded }]), 'jpeg')
    }),

    render(theme.separator, origin, buf =>
      encode(sharp(buf, { density: 200 }).resize({ width: 360 }), 'png')),

    Promise.all(theme.decorations.map(async d => {
      const image = await render(d.src, origin, async buf => {
        // trim quita el margen transparente para que la pieza llegue hasta el borde
        const trimmed = await sharp(buf, { density: 200 }).ensureAlpha().trim().png().toBuffer()
        let img = applyFilter(sharp(trimmed).resize({ width: d.width ? d.width * 3 : 900 }), d.keepColors ? undefined : theme.decorationFilter)
        if (d.flipX) img = img.flop()
        if (d.flipY) img = img.flip()
        return encode(img, 'png')
      })
      return image && { ...image, place: d.place, width: d.width }
    })),
  ])

  return {
    theme, photo, background, separator,
    decorations: decorations.filter((d): d is NonNullable<typeof d> => Boolean(d)),
  }
}
