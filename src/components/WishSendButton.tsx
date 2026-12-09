'use client'

import { useState, type CSSProperties } from 'react'
import type { Project } from '@/types/invitation'
import { getAllRsvpContacts } from '@/lib/rsvp'

interface Props {
  project: Project
  /** Lee el mensaje al momento de tocar el botón. */
  getMessage: () => string
  /** Prefijo del teléfono (algunas plantillas guardan el número a 10 dígitos y envían con "52"). */
  prefix?: string
  target?: '_blank' | '_self'
  as?: 'div' | 'button'
  className?: string
  style?: CSSProperties
  /** Clase del texto "Elige a quién…" según la plantilla. */
  textClassName?: string
  label?: string
}

/**
 * Botón "Enviar mensaje" del buzón de deseos. Usa el WhatsApp principal; si no hay, los
 * adicionales. Con más de un número pide elegir a cuál enviar, igual que la confirmación.
 */
export default function WishSendButton({
  project, getMessage, prefix = '', target = '_blank', as = 'div', className, style, textClassName = 'texto', label = 'Enviar Mensaje',
}: Props) {
  const contacts = getAllRsvpContacts(project)
  const [message, setMessage] = useState<string | null>(null)
  if (contacts.length === 0) return null

  const Tag = as

  function send(phone: string, text: string) {
    window.open(`https://api.whatsapp.com/send?phone=${prefix}${phone}&text=${encodeURIComponent(text)}`, target)
  }

  function handleClick() {
    const text = getMessage()
    if (contacts.length === 1) send(contacts[0].phone, text)
    else setMessage(text)
  }

  if (message === null) {
    return (
      <Tag className={className} style={{ cursor: 'pointer', ...style }} onClick={handleClick}>
        {label}
      </Tag>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <p className={textClassName}>Elige a quién enviar tu mensaje:</p>
      {contacts.map((c, i) => (
        <button
          key={c.phone}
          type="button"
          className={className}
          style={{ cursor: 'pointer', border: 'none', ...style, width: 'auto' }}
          onClick={() => send(c.phone, message)}
        >
          WhatsApp — {c.label || `Contacto ${i + 1}`}
        </button>
      ))}
      <button
        type="button"
        className={textClassName}
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, marginTop: 4 }}
        onClick={() => setMessage(null)}
      >
        ← Volver
      </button>
    </div>
  )
}
