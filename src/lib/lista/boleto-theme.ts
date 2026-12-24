import { shadeHex } from '@/lib/color'
import { BODA_THEMES, themeFromColor as bodaSiluetaFromColor } from '@/lib/bodasilueta-themes'
import { BODASOBRE_THEMES, themeFromColor as bodaSobreFromColor } from '@/lib/bodasobre-themes'
import { ELEGANCE_THEMES, DEFAULT_ELEGANCE_THEME, customEleganceTheme } from '@/lib/elegance-themes'
import { ESMERALDA_THEMES, DEFAULT_ESMERALDA_THEME } from '@/lib/esmeralda-themes'
import { ESPECIAL_THEMES, DEFAULT_ESPECIAL_THEME } from '@/lib/especial-themes'
import { LOVE_THEMES } from '@/lib/love-themes'
import { MAGICAL_THEMES, DEFAULT_MAGICAL_THEME, magicalThemeFromColor } from '@/lib/magical-themes'
import { PINK_THEMES } from '@/lib/pink-themes'
import { THEMES } from '@/lib/themes'
import { ZAFIRO_THEMES, DEFAULT_ZAFIRO_THEME } from '@/lib/zafiro-themes'
import type { Project } from '@/types/invitation'

export type BoletoProject = Pick<
  Project,
  'template' | 'color_theme' | 'extra_config' | 'hero_photo_url' | 'photos'
>

export type Corner = 'tl' | 'tr' | 'bl' | 'br'

/** Ajuste de color de una imagen, equivalente aproximado a los filtros CSS de las plantillas. */
export interface ImageFilter {
  tint?: string
  hue?: number
  saturation?: number
  brightness?: number
}

export interface Decoration {
  src: string
  /** 'top' y 'bottom' ocupan todo el ancho; las esquinas son piezas sueltas. */
  place: 'top' | 'bottom' | Corner
  width?: number
  flipX?: boolean
  flipY?: boolean
  /** Imagen subida por el cliente: no se re-tiñe con decorationFilter. */
  keepColors?: boolean
}

export interface BoletoTheme {
  page: string // color de fondo
  background?: { src: string; opacity: number; filter?: ImageFilter }
  decorations: Decoration[]
  decorationFilter?: ImageFilter
  separator?: string
  heading: string // título y nombre, sobre el fondo
  subheading: string
  card: string // tarjeta con los datos del invitado
  text: string
  label: string
  accent: string
}

const WHITE_CARD = { card: '#ffffff', text: '#1c1917', label: '#8a817c' }

/** "hue-rotate(38deg) saturate(1.4) brightness(1.1)" → parámetros para sharp. */
function cssFilter(css: string): ImageFilter {
  const read = (name: string) => {
    const m = css.match(new RegExp(`${name}\\((-?[\\d.]+)`))
    return m ? Number(m[1]) : undefined
  }
  if (css.includes('grayscale(1)')) return { saturation: 0, brightness: read('brightness') }
  return { hue: read('hue-rotate'), saturation: read('saturate'), brightness: read('brightness') }
}

// Ramos en dos esquinas opuestas: a todo el ancho tapaban la foto y el QR
const ramos = (src: string): Decoration[] => [
  { src, place: 'tl', width: 125 },
  { src, place: 'br', width: 125, flipX: true, flipY: true },
]

export function boletoTheme(project: BoletoProject): BoletoTheme {
  const extra = (project.extra_config ?? {}) as Record<string, unknown>
  const str = (key: string) => (typeof extra[key] === 'string' ? (extra[key] as string) : '')
  const custom = project.color_theme === 'custom' ? str('custom_color') : ''
  const customBg = str('background_url')
  const opacity = Number(extra.bg_opacity ?? 50) / 100
  const titulos = str('titulos_color')
  const pick = <T extends { id: string }>(list: T[], fallback: T = list[0]) =>
    list.find(t => t.id === project.color_theme) ?? fallback

  switch (project.template) {
    case 'zafiro': {
      const t = pick(ZAFIRO_THEMES, DEFAULT_ZAFIRO_THEME)
      const primary = custom || t.primary
      const original = !custom && t.id === DEFAULT_ZAFIRO_THEME.id
      return {
        page: custom ? shadeHex(custom, 62) : t.bgColor,
        background: { src: '/images/zafiro/lila3.jpg', opacity: original ? 1 : 0.35, filter: original ? undefined : { saturation: 0 } },
        // Sin flores (toggle apagado) no hay adornos; las imágenes subidas reemplazan a las originales.
        decorations: extra.show_esquinas === false ? [] : [
          str('decorativo1_url')
            ? { src: str('decorativo1_url'), place: 'top' as const, keepColors: true }
            : { src: '/images/zafiro/452.png', place: 'top' as const },
          str('decorativo2_url')
            ? { src: str('decorativo2_url'), place: 'bottom' as const, keepColors: true }
            : { src: '/images/zafiro/453.png', place: 'bottom' as const },
        ],
        decorationFilter: original ? undefined : { tint: primary },
        heading: titulos || primary, subheading: shadeHex(primary, -20), accent: titulos || primary, ...WHITE_CARD,
      }
    }

    case 'pink': {
      const vars = pick(PINK_THEMES).variables
      const primary = custom || vars['--color-principal']
      return {
        page: '#fffde7',
        // 452/453.png de Pink están dañados (contienen HTML): se usa el listón de la plantilla
        decorations: [
          { src: '/images/pink/base/v2.png', place: 'tl', width: 60 },
          { src: '/images/pink/base/v2.png', place: 'br', width: 60, flipX: true },
        ],
        heading: primary, subheading: vars['--texto-oscuro'], accent: primary, ...WHITE_CARD,
      }
    }

    case 'elegance': {
      const t = custom ? customEleganceTheme(custom) : pick(ELEGANCE_THEMES, DEFAULT_ELEGANCE_THEME)
      return {
        page: t.bgColor,
        decorations: [
          { src: '/images/elegance/732.png', place: 'top' },
          { src: '/images/elegance/733.png', place: 'bottom' },
        ],
        heading: t.nombreColor, subheading: t.subtitulosColor, accent: t.nombreColor, ...WHITE_CARD,
      }
    }

    case 'sobre':
    case 'especial': {
      const especial = project.template === 'especial'
      const t = especial ? pick(ESPECIAL_THEMES, DEFAULT_ESPECIAL_THEME) : null
      const s = especial ? null : pick(THEMES)
      const primary = custom || t?.primary || s!.primary
      const filter = custom ? { tint: custom } : cssFilter(t?.filterValue ?? s!.filterValue)
      const flores = (especial && str('decoration_url')) || '/images/flores-01.png'
      return {
        page: '#ffffff',
        background: especial && customBg
          ? { src: customBg, opacity }
          : { src: '/images/sobre/background-mob.jpg', opacity: 0.7, filter },
        decorations: ramos(flores),
        decorationFilter: filter,
        heading: primary, subheading: shadeHex(primary, -35), accent: primary, ...WHITE_CARD,
      }
    }

    case 'esmeralda':
    case 'esmeralda-especial': {
      const t = pick(ESMERALDA_THEMES, DEFAULT_ESMERALDA_THEME)
      const primary = custom || t.colorPrincipal
      const original = !custom && t.id === DEFAULT_ESMERALDA_THEME.id
      const deco = (n: number) => str(`decorativo${n}_url`) || `/images/esmeralda/v${n}.png`
      return {
        page: primary,
        background: customBg
          ? { src: customBg, opacity }
          : { src: '/images/esmeralda/verde_oro.jpg', opacity: original ? 1 : 0.5, filter: original ? undefined : { tint: primary } },
        decorations: [
          { src: deco(1), place: 'tl', width: 70 },
          { src: deco(2), place: 'tr', width: 70 },
          { src: deco(3), place: 'bl', width: 65 },
          { src: deco(4), place: 'br', width: 65 },
        ],
        heading: titulos || '#f2c96a', subheading: titulos || '#ffffff', accent: primary, ...WHITE_CARD,
      }
    }

    case 'susurro':
      return {
        page: '#fffaf4',
        decorations: [
          { src: '/images/susurro/roses.png', place: 'tl', width: 100 },
          { src: '/images/susurro/roses.png', place: 'br', width: 90, flipX: true, flipY: true },
        ],
        heading: '#87525e', subheading: '#56634d', accent: '#ad8955', ...WHITE_CARD,
      }

    case 'magical': {
      const t = custom ? magicalThemeFromColor(custom) : pick(MAGICAL_THEMES, DEFAULT_MAGICAL_THEME)
      const accent = titulos || t.accent
      const text = str('texto_color') || t.text
      return {
        page: str('fondo_color') || t.deeper,
        background: customBg ? { src: customBg, opacity } : undefined,
        decorations: [
          { src: '/images/magical/luna.png', place: 'tr', width: 55 },
          { src: '/images/magical/estrella.png', place: 'tl', width: 38 },
          { src: '/images/magical/estrella.png', place: 'bl', width: 30 },
          { src: '/images/magical/estrella.png', place: 'br', width: 42 },
        ],
        heading: accent, subheading: text, card: t.deep, text, label: accent, accent,
      }
    }

    case 'love': {
      const vars = pick(LOVE_THEMES).variables
      const primary = custom || vars['--color-principal']
      return {
        page: primary, decorations: [],
        heading: '#ffffff', subheading: vars['--color-secundario'], accent: primary, ...WHITE_CARD,
      }
    }

    case 'rosagold':
      return {
        page: '#fff8f5',
        decorations: ramos('/images/flores-01.png'),
        heading: '#a8686a', subheading: '#7a4a4c', accent: '#a8686a', ...WHITE_CARD,
      }

    case 'sellorosa':
      return {
        page: '#fff0f3',
        decorations: ramos('/images/flores-01.png'),
        heading: '#a4717a', subheading: '#572d38', accent: '#cb997e', ...WHITE_CARD,
      }

    case 'bodasilueta':
    case 'bodasobre': {
      const sobre = project.template === 'bodasobre'
      const list = sobre ? BODASOBRE_THEMES : BODA_THEMES
      const t = custom ? (sobre ? bodaSobreFromColor : bodaSiluetaFromColor)(custom) : pick(list)
      const flores = `/images/${project.template}/flores`
      const sup = str('decorativo1_url')
      const inf = str('decorativo2_url')
      // Sin decorativos propios, Silueta lleva sus esquinas florales en dos extremos
      const esquina = !sobre && !sup && !inf ? `${flores}/esquina-sup.svg` : ''
      const decorations: Decoration[] = []
      if (sup || esquina) decorations.push({ src: sup || esquina, place: 'tl', width: 105 })
      if (inf || esquina) decorations.push({ src: inf || esquina, place: 'br', width: 105, flipX: !inf, flipY: !inf })
      return {
        page: t.bg,
        background: {
          src: customBg || (sobre ? '/images/bodasobre/marmol.jpg' : '/images/bodasilueta/papel.jpg'),
          opacity: customBg ? opacity : 0.6,
        },
        decorations,
        separator: str('decorativo3_url') || `${flores}/separador.svg`,
        heading: titulos || t.dark, subheading: t.primary, accent: t.primary, ...WHITE_CARD,
      }
    }
  }
}
