'use client'

import { useState, useTransition } from 'react'
import { prepareTicketMessage, type PreparedMessage } from '@/app/boletos/[token]/actions'

interface Props {
  token: string
  festejada: string
  evento: string
  confirmPhone: string | null
  colors: { heading: string; subheading: string; accent: string; card: string; text: string; label: string }
}

export function TicketForm({ token, festejada, evento, confirmPhone, colors }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [seats, setSeats] = useState(1)
  const [message, setMessage] = useState(
    `¡Hola {nombre}! 🌸 Te invitamos a ${evento === 'Nuestra Boda' ? 'nuestra boda' : 'los XV años de'} ${festejada}. Aquí tienes tu boleto y tu invitación.`,
  )
  const [result, setResult] = useState<PreparedMessage | null>(null)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [pending, start] = useTransition()

  const preview = `/boletos/${token}/png?n=${seats}${name.trim() ? `&name=${encodeURIComponent(name.trim())}` : ''}`

  const field = 'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-gray-400'
  const label = 'mb-1 block text-xs font-medium uppercase tracking-wider'

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setResult(null)
    start(async () => {
      const res = await prepareTicketMessage(token, { name, phone, seats, message })
      if ('error' in res) setError(res.error)
      else setResult(res)
    })
  }

  async function copy() {
    if (!result) return
    await navigator.clipboard.writeText(result.text).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mt-8 space-y-6">
      <form onSubmit={submit} className="space-y-4 rounded-2xl p-5 shadow-sm" style={{ backgroundColor: colors.card }}>
        <div>
          <label htmlFor="b-name" className={label} style={{ color: colors.label }}>Nombre del invitado</label>
          <input id="b-name" className={field} value={name} onChange={e => setName(e.target.value)} maxLength={80} required autoComplete="off" />
        </div>
        <div>
          <label htmlFor="b-phone" className={label} style={{ color: colors.label }}>Teléfono del invitado</label>
          <input id="b-phone" className={field} type="tel" inputMode="tel" placeholder="10 dígitos" value={phone} onChange={e => setPhone(e.target.value)} required />
        </div>
        <div>
          <span className={label} style={{ color: colors.label }}>Número de asientos</span>
          <div className="grid grid-cols-6 gap-2">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => setSeats(n)}
                aria-pressed={seats === n}
                className="rounded-xl border py-2 text-base font-bold"
                style={seats === n
                  ? { backgroundColor: colors.heading, borderColor: colors.heading, color: '#fff' }
                  : { borderColor: '#e5e7eb', color: colors.text, backgroundColor: '#fff' }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor="b-msg" className={label} style={{ color: colors.label }}>Mensaje de WhatsApp</label>
          <textarea id="b-msg" className={field} rows={4} value={message} onChange={e => setMessage(e.target.value)} maxLength={600} />
          <p className="mt-1 text-xs text-gray-500">
            {'{nombre}'} se cambia por el nombre del invitado. Se agregan el boleto, el enlace de la invitación
            {confirmPhone ? ` y el teléfono de confirmación (${confirmPhone})` : ''}.
          </p>
        </div>

        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          style={{ backgroundColor: colors.heading }}
        >
          {pending ? 'Preparando…' : 'Preparar mensaje'}
        </button>
      </form>

      {result && (
        <div className="space-y-3 rounded-2xl bg-white p-5 shadow-sm">
          <p className="whitespace-pre-wrap break-words text-sm text-gray-800">{result.text}</p>
          <a
            href={result.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-xl bg-[#25D366] px-4 py-3 text-center text-sm font-semibold text-white"
          >
            Abrir WhatsApp
          </a>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={copy} className="rounded-xl border border-gray-200 px-3 py-2 text-sm">
              {copied ? '¡Copiado!' : 'Copiar mensaje'}
            </button>
            <a href={`${result.ticketUrl}&download=1`} download={`boleto-${seats}.png`} className="rounded-xl border border-gray-200 px-3 py-2 text-center text-sm">
              Descargar PNG
            </a>
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-center text-xs uppercase tracking-widest" style={{ color: colors.subheading }}>Vista previa del boleto</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt={`Boleto de ${seats} ${seats === 1 ? 'asiento' : 'asientos'}`} className="mx-auto w-full max-w-xs rounded-2xl shadow-md" />
      </div>
    </div>
  )
}
