'use client'

import { useState, useTransition } from 'react'
import { openProtectedInvitation } from '@/app/i/[slug]/open-action'
import type { Access } from '@/lib/enlaces/server'

interface Props {
  slug: string
  token: string
  festejada: string
  access: Exclude<Access, { state: 'allowed' }>
}

export function Gate({ slug, token, festejada, access }: Props) {
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()

  return (
    <main className="rg-root flex min-h-dvh items-center justify-center bg-stone-900 px-6 text-center text-stone-100">
      <div className="max-w-sm">
        <p className="mb-4 text-5xl">{access.state === 'claim' ? '💌' : '🔒'}</p>
        {access.state === 'claim' ? (
          <>
            <h1 className="text-2xl font-bold">Invitación de {festejada}</h1>
            <p className="mt-2 text-stone-300">Para: <strong>{access.name}</strong></p>
            <button
              type="button"
              disabled={pending}
              onClick={() => start(async () => setError((await openProtectedInvitation(slug, token))?.error ?? null))}
              className="mt-6 w-full rounded-2xl bg-amber-700 px-6 py-4 font-bold text-white disabled:opacity-60"
            >
              {pending ? 'Abriendo…' : 'Abrir invitación'}
            </button>
            <p className="mt-4 text-xs leading-relaxed text-stone-400">
              Tu invitación es personal: quedará ligada a este navegador. Ábrela donde quieras volver a verla.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">Acceso restringido</h1>
            <p className="mt-3 text-sm leading-relaxed text-stone-300">
              {access.state === 'blocked'
                ? `Esta invitación ya se abrió en otro dispositivo o navegador. Pide a ${festejada} que libere tu enlace.`
                : `Necesitas tu enlace personal para ver esta invitación. Pídeselo a ${festejada}.`}
            </p>
          </>
        )}
        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      </div>
    </main>
  )
}
