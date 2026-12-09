import { hexToRgbTriplet, shadeHex } from '@/lib/color'

export interface MagicalTheme {
  id: string
  label: string
  swatch: string
  bg: string // fondo de la página
  deeper: string // panel de la invitación (se ve translúcido sobre el fondo)
  deep: string // sello, campos y botones flotantes
  primary: string // brillos, bordes y tarjetas
  accent: string // títulos, nombre y detalles
  text: string // textos
  text2?: string // frase destacada; sin él se deriva del texto
  boton?: string // color base de los botones; sin él, el dorado de siempre
}

// El primero es el diseño original: sus valores son los mismos que trae magical.css por defecto.
export const MAGICAL_THEMES: MagicalTheme[] = [
  { id: 'morado', label: 'Morado', swatch: '#7c3aed', bg: '#0a0418', deeper: '#1a0a3e', deep: '#2d1b69', primary: '#7c3aed', accent: '#d4af37', text: '#f0e6ff', text2: '#d4c5f9' },
  { id: 'azul', label: 'Azul noche', swatch: '#3b82f6', bg: '#040d1f', deeper: '#0a1f45', deep: '#123069', primary: '#3b82f6', accent: '#d4af37', text: '#e6f0ff', boton: '#d4af37' },
  { id: 'rosa', label: 'Rosa', swatch: '#ec4899', bg: '#1f0614', deeper: '#4a0f33', deep: '#7a1f55', primary: '#ec4899', accent: '#e8b86a', text: '#ffe9f4', boton: '#e8b86a' },
  { id: 'esmeralda', label: 'Esmeralda', swatch: '#10b981', bg: '#021a14', deeper: '#06382c', deep: '#0b5a45', primary: '#10b981', accent: '#d4af37', text: '#e6fff5', boton: '#d4af37' },
  { id: 'vino', label: 'Vino', swatch: '#e11d48', bg: '#1a0408', deeper: '#3d0a16', deep: '#66122a', primary: '#e11d48', accent: '#d4af37', text: '#ffe9ee', boton: '#d4af37' },
  { id: 'plata', label: 'Plata', swatch: '#94a3b8', bg: '#0b0b0e', deeper: '#17171c', deep: '#26262e', primary: '#94a3b8', accent: '#e5e7eb', text: '#f5f5f7', boton: '#c0c4cc' },
]

export const DEFAULT_MAGICAL_THEME = MAGICAL_THEMES[0]

// Paleta derivada de un solo color elegido a mano; el acento dorado se conserva.
export function magicalThemeFromColor(hex: string): MagicalTheme {
  return {
    id: 'custom',
    label: 'Personalizado',
    swatch: hex,
    bg: darken(hex, 0.09),
    deeper: darken(hex, 0.27),
    deep: darken(hex, 0.45),
    primary: hex,
    accent: '#d4af37',
    text: shadeHex(hex, 90),
    boton: '#d4af37',
  }
}

export interface MagicalOverrides {
  titulos?: string // color de títulos y nombre
  texto?: string // color de textos
  fondo?: string // color de fondo de la página
  boton?: string // color de fondo de los botones
  botonTexto?: string // color del texto de los botones
}

// Oscurece conservando el tono (shadeHex resta lo mismo a cada canal y tiende a negro puro).
function darken(hex: string, factor: number): string {
  const n = parseInt(hex.replace('#', ''), 16)
  const ch = (v: number) => Math.round(v * factor).toString(16).padStart(2, '0')
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`
}

const rgb = (hex: string) => hexToRgbTriplet(hex).replace(/\s+/g, ' ')

/** Variables CSS que consume magical.css; las que no se definen conservan el diseño original. */
export function magicalVars(base: MagicalTheme, o: MagicalOverrides = {}): Record<string, string> {
  const t: MagicalTheme = { ...base }
  if (o.fondo) {
    t.bg = o.fondo
    t.deeper = shadeHex(o.fondo, 12)
    t.deep = shadeHex(o.fondo, 22)
  }
  if (o.texto) t.text = o.texto
  const titulos = o.titulos || t.accent
  const boton = o.boton || t.boton
  const vars: Record<string, string> = {
    '--mg-bg': t.bg, '--mg-bg-rgb': rgb(t.bg),
    '--mg-deeper': t.deeper, '--mg-deeper-rgb': rgb(t.deeper),
    '--mg-deep': t.deep, '--mg-deep-rgb': rgb(t.deep),
    '--mg-primary': t.primary, '--mg-primary-rgb': rgb(t.primary),
    '--mg-accent': t.accent, '--mg-accent-rgb': rgb(t.accent),
    '--mg-text': t.text, '--mg-text-rgb': rgb(t.text),
    '--mg-text-2': o.texto ? t.text : t.text2 ?? shadeHex(t.text, -8),
    '--color-principal': t.deep,
    '--color-elementos': t.primary,
    '--color-sobre': t.deeper,
    '--nombre-color': titulos,
    '--subtitulos-color': titulos,
    '--texto-color': t.text,
    '--itinerario-card-color': `rgba(${rgb(t.primary)}, 0.15)`,
    '--text-sello-shadow1': `rgba(${rgb(shadeHex(t.primary, 40))}, 0.7)`,
    '--text-sello-shadow2': `rgba(${rgb(t.accent)}, 0.5)`,
    '--line-sobre': t.primary,
    '--button-background-color': t.primary,
  }
  if (boton) {
    vars['--mg-boton-bg'] = `linear-gradient(135deg, ${shadeHex(boton, 18)} 0%, ${boton} 45%, ${shadeHex(boton, -22)} 100%)`
    vars['--mg-boton-rgb'] = rgb(boton)
  }
  if (o.botonTexto) vars['--mg-boton-texto'] = o.botonTexto
  return vars
}
