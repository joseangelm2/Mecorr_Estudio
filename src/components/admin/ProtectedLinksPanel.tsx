'use client'

import { useState, useTransition } from 'react'
import { regenerateLinkAdminToken, setLinkProtection, type LinkAdminRow } from '@/app/admin/protected-link-actions'

interface Props {
  projectId: string
  clientName: string
  baseUrl: string
  initial: LinkAdminRow | null
}

export function ProtectedLinksPanel({ projectId, clientName, baseUrl, initial }: Props) {
  const [row, setRow] = useState(initial)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const url = row ? `${baseUrl}/enlaces/${row.token}` : ''

  function run(fn: () => Promise<LinkAdminRow>) {
    setError(null)
    start(async () => {
      try {
        setRow(await fn())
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
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-gray-900">Enlaces protegidos</h2>
          <p className="mt-0.5 text-xs text-gray-500">
            La invitación solo se abre con un enlace personal, ligado al primer dispositivo que lo use.
          </p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => setLinkProtection(projectId, !row?.enabled))}
          className={`shrink-0 rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-60 ${row?.enabled ? 'border border-gray-200 text-gray-600 hover:bg-gray-50' : 'bg-rose-500 text-white hover:bg-rose-600'}`}
        >
          {row?.enabled ? 'Desactivar' : 'Activar'}
        </button>
      </div>

      {row?.enabled && (
        <div className="mt-4 space-y-3">
          <p className="text-xs text-gray-500">Enlace para que {clientName} administre sus invitados:</p>
          <div className="flex flex-wrap gap-2">
            <input readOnly value={url} onFocus={e => e.currentTarget.select()} className="min-w-0 flex-1 basis-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 sm:basis-0" />
            <button type="button" onClick={copy} className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              {copied ? '¡Copiado!' : 'Copiar'}
            </button>
            <a href={url} target="_blank" rel="noreferrer" className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50">
              Abrir
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Desde aquí puedes crear los enlaces personales de tu invitación: ${url}`)}`}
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
              if (confirm('El enlace de administración anterior dejará de funcionar. ¿Generar uno nuevo?')) run(() => regenerateLinkAdminToken(projectId))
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
