'use client'

import { useState, useTransition } from 'react'
import { createTicketLink, regenerateTicketLink } from '@/app/admin/ticket-link-actions'

interface Props {
  projectId: string
  clientName: string
  baseUrl: string
  published: boolean
  initialToken: string | null
}

export function TicketLinkPanel({ projectId, clientName, baseUrl, published, initialToken }: Props) {
  const [token, setToken] = useState(initialToken)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const url = token ? `${baseUrl}/boletos/${token}` : ''

  function run(fn: () => Promise<string>) {
    setError(null)
    start(async () => {
      try {
        setToken(await fn())
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Algo salió mal')
      }
    })
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setError('No se pudo copiar; selecciona el enlace y cópialo a mano.')
    }
  }

  return (
    <section className="mb-6 rounded-2xl border border-gray-200 bg-white p-5">
      <h2 className="text-sm font-bold text-gray-900">Boletos para descargar</h2>
      <p className="mt-0.5 text-xs text-gray-500">
        Enlace público con los boletos de 1 a 6 asientos, con el diseño de la invitación. No depende de la Lista de invitados.
      </p>

      {!token && (
        <div className="mt-3">
          {published ? (
            <button type="button" disabled={pending} onClick={() => run(() => createTicketLink(projectId))} className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-medium text-white hover:bg-rose-600 disabled:opacity-60">
              Generar enlace
            </button>
          ) : (
            <p className="text-xs text-gray-500">El enlace se genera automáticamente al publicar la invitación.</p>
          )}
        </div>
      )}

      {token && (
        <div className="mt-3 space-y-3">
          {!published && <p className="text-xs text-amber-600">La invitación está en borrador: el enlace funcionará cuando se publique.</p>}
          <div className="flex flex-wrap gap-2">
            <input readOnly value={url} onFocus={e => e.currentTarget.select()} className="min-w-0 flex-1 basis-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 sm:basis-0" />
            <button type="button" onClick={copy} className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              {copied ? '¡Copiado!' : 'Copiar'}
            </button>
            <a href={url} target="_blank" rel="noreferrer" className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              Abrir
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Aquí puedes descargar los boletos de ${clientName}: ${url}`)}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-green-500 px-3 py-2 text-xs font-medium text-white hover:bg-green-600"
            >
              WhatsApp
            </a>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              if (confirm('El enlace de boletos anterior dejará de funcionar. ¿Generar uno nuevo?')) run(() => regenerateTicketLink(projectId))
            }}
            className="text-xs font-medium text-gray-600 hover:text-gray-900"
          >
            Regenerar enlace
          </button>
        </div>
      )}
      {error && <p className="mt-3 text-xs text-red-600">{error}</p>}
    </section>
  )
}
