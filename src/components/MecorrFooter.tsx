interface Props {
  /** Color (o variable CSS) del tema de la invitación: así sigue los cambios de color. */
  bg: string
  /** Fondo completo, si no es un color liso (p. ej. un degradado). */
  background?: string
  /** Color del texto; por defecto blanco o negro según lo claro del fondo. */
  color?: string
}

/** Pie "MeCorr Estudio" común a todas las invitaciones. */
export default function MecorrFooter({ bg, background, color }: Props) {
  return (
    <a
      className="mecorr-footer no-print"
      href="https://www.invitaxv.lol"
      target="_blank"
      rel="noopener noreferrer"
      // En línea: las hojas de cada plantilla traen resets que anulan las clases de utilidad.
      style={{
        position: 'relative',
        zIndex: 10,
        display: 'block',
        boxSizing: 'border-box',
        width: '100%',
        alignSelf: 'stretch',
        padding: '14px 16px',
        textAlign: 'center',
        fontSize: 12,
        lineHeight: 1.4,
        letterSpacing: 3,
        textTransform: 'uppercase',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        background: background ?? bg,
        color: color ?? `oklch(from ${bg} clamp(0, (0.7 - l) * 1000, 1) 0 0)`,
      }}
    >
      MeCorr Estudio
    </a>
  )
}
