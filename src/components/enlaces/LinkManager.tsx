'use client'

import { useState, useTransition } from 'react'
import { createLinks, deleteLink, releaseDevices, setMaxDevices } from '@/app/enlaces/[token]/actions'

export interface GuestLink {
  id: string
  name: string
  whatsapp: string | null
  token: string
  max_devices: number
  invitation_link_devices: { created_at: string }[]
}

interface Props {
  token: string
  name: string
  published: boolean
  invitationUrl: string
  links: GuestLink[]
}

const DEVICE_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10]
const button = 'rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60'

export function LinkManager({ token, name, published, invitationUrl, links }: Props) {
  const [text, setText] = useState('')
  const [devices, setDevices] = useState(1)
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  function run(fn: () => Promise<{ error: string } | null>, done?: () => void) {
    setError(null)
    start(async () => {
      try {
        const res = await fn()
        if (res) setError(res.error)
        else done?.()
      } catch {
        setError('No se pudo completar. Recarga la página e intenta de nuevo.')
      }
    })
  }

  async function copy(id: string, url: string) {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(id)
      setTimeout(() => setCopied(null), 1800)
    } catch {
      setError(`No se pudo copiar. Enlace: ${url}`)
    }
  }

  const opened = links.filter(l => l.invitation_link_devices.length > 0).length
  const shown = links.filter(l => l.name.toLowerCase().includes(search.trim().toLowerCase()))

  return (
    <main className="rg-root min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-xl space-y-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Invitados de {name}</h1>
          <p className="mt-1 text-sm text-gray-500">Cada enlace es personal: se queda ligado al primer dispositivo que lo abre.</p>
          <p className="mt-1 text-xs text-gray-500">{links.length} enlaces · {opened} abiertos</p>
        </div>

        {!published && (
          <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
            Tu invitación aún no está publicada: puedes crear los enlaces, pero compártelos cuando te avisemos.
          </p>
        )}

        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <label className="block text-sm font-semibold text-gray-800" htmlFor="nombres">Agregar invitados</label>
          <p className="mb-2 text-xs text-gray-500">Uno por línea. Puedes añadir su WhatsApp con 10 dígitos después de una coma.</p>
          <textarea
            id="nombres"
            rows={4}
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder={'Familia López, 5512345678\nTía Rosa'}
            className="w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-800"
          />
          <div className="mt-2 flex items-center justify-between gap-3">
            <label className="text-xs text-gray-600">
              Dispositivos por enlace{' '}
              <select value={devices} onChange={e => setDevices(Number(e.target.value))} className="rounded-lg border border-gray-200 bg-white px-2 py-1">
                {DEVICE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </label>
            <button
              type="button"
              disabled={pending || !text.trim()}
              onClick={() => run(() => createLinks(token, text, devices), () => setText(''))}
              className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              Crear enlaces
            </button>
          </div>
        </section>

        {error && <p className="break-all text-sm text-red-600">{error}</p>}

        {links.length > 5 && (
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar invitado" className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800" />
        )}

        <ul className="space-y-3">
          {shown.map(link => {
            const url = `${invitationUrl}?p=${link.token}`
            const used = link.invitation_link_devices.length
            const phone = link.whatsapp && link.whatsapp.length === 10 ? `52${link.whatsapp}` : link.whatsapp
            const message = `Hola ${link.name}, esta es tu invitación personal. Ábrela en el teléfono donde la quieras guardar: ${url}`
            return (
              <li key={link.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold text-gray-900">{link.name}</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${used ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {used ? `Abierto ${used}/${link.max_devices}` : 'Sin abrir'}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <a
                    href={`https://wa.me/${phone ?? ''}?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl bg-green-500 px-3 py-2 text-xs font-medium text-white"
                  >
                    WhatsApp
                  </a>
                  <button type="button" onClick={() => copy(link.id, url)} className={button}>
                    {copied === link.id ? '¡Copiado!' : 'Copiar enlace'}
                  </button>
                  {used > 0 && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => { if (confirm(`¿Liberar el enlace de ${link.name}? Podrá abrirse en otro dispositivo.`)) run(() => releaseDevices(token, link.id)) }}
                      className={button}
                    >
                      Liberar
                    </button>
                  )}
                  <select
                    aria-label={`Dispositivos de ${link.name}`}
                    value={link.max_devices}
                    disabled={pending}
                    onChange={e => run(() => setMaxDevices(token, link.id, Number(e.target.value)))}
                    className={button}
                  >
                    {DEVICE_OPTIONS.map(n => <option key={n} value={n}>{n} disp.</option>)}
                  </select>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => { if (confirm(`¿Borrar el enlace de ${link.name}? Dejará de funcionar.`)) run(() => deleteLink(token, link.id)) }}
                    className="ml-auto text-xs font-medium text-red-600"
                  >
                    Borrar
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
