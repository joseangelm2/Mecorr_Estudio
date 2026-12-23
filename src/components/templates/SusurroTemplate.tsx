'use client'

import '@/app/susurro/susurro.css'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { LocationInfo, Project } from '@/types/invitation'
import { useGuestContext } from '@/lib/lista/GuestContext'
import { formatRsvpDate, getAllRsvpContacts, getRsvpEmail } from '@/lib/rsvp'
import MecorrFooter from '@/components/MecorrFooter'

interface Props {
  project: Project
}

const STORE_LABELS: Record<string, string> = {
  liverpool: 'Liverpool',
  amazon: 'Amazon',
  palacio: 'El Palacio de Hierro',
  sears: 'Sears',
}

const DEFAULT_WELCOME =
  'Hoy florecen nuevos sueños y comienza un capítulo especial de mi vida. Me hará muy feliz compartirlo contigo.'

function firstName(project: Project): string {
  return project.quinceanera_name.trim().split(/\s+/)[0] || 'XV'
}

function mapLink(loc: LocationInfo | null): string {
  return loc?.mapsUrl || loc?.mapLink || ''
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

/** "Viernes · 22 de enero de 2027" */
function formatLongDate(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const weekday = capitalize(d.toLocaleDateString('es-MX', { weekday: 'long' }))
  const rest = d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${weekday} · ${rest}`
}

function useCountdown(eventDate: string) {
  const [t, setT] = useState<[string, string, string, string]>(['—', '—', '—', '—'])
  useEffect(() => {
    const target = new Date(eventDate).getTime()
    function tick() {
      const sec = Math.max(0, Math.floor((target - Date.now()) / 1000))
      const nums = [Math.floor(sec / 86400), Math.floor((sec % 86400) / 3600), Math.floor((sec % 3600) / 60), sec % 60]
      setT(nums.map(n => String(n).padStart(2, '0')) as [string, string, string, string])
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [eventDate])
  return t
}

export default function SusurroTemplate({ project }: Props) {
  const [opened, setOpened] = useState(false)
  const [opening, setOpening] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [musicError, setMusicError] = useState(false)
  const [albumIndex, setAlbumIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [photoFailed, setPhotoFailed] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const albumRef = useRef<HTMLDialogElement>(null)
  const countdown = useCountdown(project.event_date)

  const name = firstName(project)
  const petals = '/images/susurro/roses.png'
  const parents = project.parent_names.filter(Boolean)
  const padrinos = project.padrinos.filter(Boolean)
  const gallery = project.photos.filter(Boolean)
  const albumPhotos = [project.hero_photo_url, ...gallery].filter((u): u is string => Boolean(u))
  const heroOffset = project.hero_photo_url ? 1 : 0

  // Un solo lugar con los dos horarios: el de la recepción, o el de la ceremonia si no hay.
  // Un lugar cuenta si tiene nombre o dirección; la ceremonia puede traer solo título y hora.
  const isPlace = (l: LocationInfo | null) => Boolean(l && (l.venue?.trim() || l.address?.trim()))
  const venue = [project.reception, project.ceremony].find(isPlace) ?? null
  const ceremonyElsewhere =
    isPlace(project.ceremony) && isPlace(project.reception) && (project.ceremony?.venue ?? '').trim() !== (project.reception?.venue ?? '').trim()
      ? project.ceremony
      : null
  // Títulos personalizables desde el admin; por omisión, "Ceremonia" y "Recepción"
  const ceremonyLabel = project.ceremony?.title?.trim() || 'Ceremonia'
  const receptionLabel = project.reception?.title?.trim() || 'Recepción'
  const schedule = [
    project.ceremony?.time ? { label: ceremonyLabel, time: project.ceremony.time } : null,
    project.reception?.time ? { label: receptionLabel, time: project.reception.time } : null,
  ].filter((x): x is { label: string; time: string } => x !== null)
  const showEvent = Boolean(venue) || schedule.length > 0
  const venuePhoto = project.reception?.photoUrl || project.ceremony?.photoUrl || ''

  const store = project.gift_registry?.giftStore ?? 'liverpool'
  const registryLink = project.gift_registry?.liverpoolLink
  const bankAccount = project.gift_registry?.bankAccount
  const accountLabel = project.gift_registry?.bankAccountType === 'tarjeta' ? 'Tarjeta' : 'CLABE'
  const hashtag = project.hashtag?.trim() ?? ''
  const hasInstagram = project.show_instagram_album && Boolean(hashtag)
  const hasDress = Boolean(project.dress_code?.colors || project.dress_code?.notes)
  const hasLluvia = project.show_lluvia_sobres
  const hasBank = project.show_datos_bancarios && Boolean(bankAccount)
  const hasDetails = hasDress || Boolean(registryLink) || hasLluvia || hasBank || hasInstagram
  const hasVideo = project.show_video && Boolean(project.video_youtube_id || project.video_url)
  const hasItinerary = project.show_itinerary && project.itinerary.length > 0
  const showControls = project.show_floating_controls !== false

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const sync = () => setPlaying(!audio.paused)
    audio.addEventListener('play', sync)
    audio.addEventListener('pause', sync)
    return () => {
      audio.removeEventListener('play', sync)
      audio.removeEventListener('pause', sync)
    }
  }, [])

  function startMusic() {
    audioRef.current?.play().catch(() => {})
  }

  function openInvitation() {
    if (opening) return
    setOpening(true)
    startMusic()
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setTimeout(() => {
      setOpened(true)
      window.scrollTo(0, 0)
    }, reduce ? 0 : 760)
  }

  function closeInvitation() {
    audioRef.current?.pause()
    setOpened(false)
    setOpening(false)
    window.scrollTo(0, 0)
  }

  function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) audio.play().catch(() => setMusicError(true))
    else audio.pause()
  }

  function showPhoto(i: number) {
    setAlbumIndex((i + albumPhotos.length) % albumPhotos.length)
  }

  function openAlbum(i: number) {
    showPhoto(i)
    albumRef.current?.showModal()
  }

  function saveToCalendar() {
    const start = new Date(project.event_date)
    if (Number.isNaN(start.getTime())) return
    const end = new Date(start.getTime() + 4 * 3600 * 1000)
    const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
    const place = [venue?.venue, venue?.address].filter(Boolean).join(', ')
    const times = schedule.map(s => `${s.label} a las ${s.time}`).join(' y ')
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Goldrose//Invitacion//ES', 'BEGIN:VEVENT',
      `UID:${project.id}@invitacion`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:XV años de ${name}`, `LOCATION:${place.replace(/[,;\\]/g, ' ')}`,
      `DESCRIPTION:XV años de ${name}.${times ? ` ${times}.` : ''}`, 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `XV-${name}.ics`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  function copyAccount() {
    navigator.clipboard.writeText((bankAccount ?? '').replace(/\s/g, '')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    })
  }

  const navLinks = [
    (parents.length > 0 || padrinos.length > 0) && { id: 'familia', label: 'Familia' },
    showEvent && { id: 'eventos', label: 'Celebración' },
    gallery.length > 0 && { id: 'fotos', label: 'Fotos' },
    hasDetails && { id: 'detalles', label: 'Detalles' },
    { id: 'confirmar', label: 'Confirmar' },
  ].filter((x): x is { id: string; label: string } => Boolean(x))

  return (
    <div className="t-susurro">
      <audio ref={audioRef} loop preload="metadata" onError={() => setMusicError(true)}>
        <source src={project.music_url ?? '/images/love/musica.mp3'} type="audio/mpeg" />
      </audio>

      {!opened && (
        <section className="intro scene paper" id="portada">
          <img className="petals tl" alt="" src={petals} />
          <img className="petals br" alt="" src={petals} />
          <div className="introinner">
            <div className="smallcaps">Estás cordialmente invitado a celebrar</div>
            <h1>{name}</h1>
            <div className="opening-title">MIS XV AÑOS</div>
            <button
              type="button"
              className={`envelope-button${opening ? ' opening' : ''}`}
              onClick={openInvitation}
              disabled={opening}
              aria-label={`Abrir la invitación de ${name}`}
            >
              <span className="env-back" />
              <span className="letter"><span className="letter-text">Mis XV</span></span>
              <span className="env-sides" />
              <span className="env-bottom" />
              <span className="env-flap" />
              <span className="seal">{name.charAt(0).toUpperCase()}</span>
            </button>
            <p className="open-note"><span>✧</span> Toca el sello para abrir la invitación <span>✧</span></p>
          </div>
        </section>
      )}

      {opened && (
        <main id="invitacion">
          {showControls && (
            <nav className="nav" aria-label="Secciones de la invitación">
              <span className="nav-brand">{name}</span>
              <div className="navlinks">
                {navLinks.map(l => <a key={l.id} href={`#${l.id}`}>{l.label}</a>)}
              </div>
            </nav>
          )}

          <section className="hero scene paper" id="inicio">
            <img className="petals tl" src={petals} alt="" />
            <img className="petals br" src={petals} alt="" />
            <div className="hero-frame">
              <div className="smallcaps">Con mucha ilusión te invito a celebrar</div>
              <h1>{name}</h1>
              <div className="xv">Mis XV años</div>
              <div className="gold-line"><span>✧</span></div>
              <div className="date">{formatLongDate(project.event_date)}</div>
              {project.hero_photo_url && (
                <button type="button" className="hero-photo" onClick={() => openAlbum(0)} aria-label={`Ampliar fotografía principal de ${name}`}>
                  <img src={project.hero_photo_url} alt={`Retrato de ${name}`} />
                </button>
              )}
              <p className="welcome">{project.invitation_text?.trim() || DEFAULT_WELCOME}</p>
              <div className="countdown" aria-label="Cuenta regresiva">
                {['Días', 'Horas', 'Minutos', 'Segundos'].map((label, i) => (
                  <div key={label}><strong>{countdown[i]}</strong><span>{label}</span></div>
                ))}
              </div>
              <a className="scroll-link" href={`#${navLinks[0]?.id ?? 'confirmar'}`}>Descubre la celebración</a>
            </div>
          </section>

          {(parents.length > 0 || padrinos.length > 0) && (
            <section className="section family scene" id="familia">
              <img className="petals br" src={petals} alt="" />
              <img className="petals tl" src={petals} alt="" />
              <div className="section-inner">
                {parents.length > 0 && (
                  <>
                    <div className="smallcaps">Con el amor y la bendición de</div>
                    <h2>{(project.extra_config?.parents_title as string) || 'Mis padres'}</h2>
                    <Names list={parents} />
                  </>
                )}
                {parents.length > 0 && padrinos.length > 0 && <div className="gold-line"><span>✧</span></div>}
                {padrinos.length > 0 && (
                  <>
                    <h3>{(project.extra_config?.padrinos_title as string) || 'Mis padrinos'}</h3>
                    <Names list={padrinos} />
                  </>
                )}
              </div>
            </section>
          )}

          {showEvent && (
            <section className="section event scene paper" id="eventos">
              <div className="section-inner">
                <div className="smallcaps">Un día para recordar</div>
                <h2>La celebración</h2>
                <div className="gold-line"><span>✧</span></div>
                <div className="event-grid shared-venue">
                  <article className="event-card">
                    <div className="photo">
                      {venuePhoto && !photoFailed && (
                        <img src={venuePhoto} alt={venue?.venue ?? ''} referrerPolicy="no-referrer" onError={() => setPhotoFailed(true)} />
                      )}
                      {schedule.length > 0 && (
                        <div className="photo-caption schedule" style={schedule.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}>
                          {schedule.map(s => (
                            <div key={s.label}><div className="kicker">{s.label}</div><div className="time">{s.time}</div></div>
                          ))}
                        </div>
                      )}
                    </div>
                    {venue && (
                    <div className="event-copy">
                      {venue.venue.trim() && <h3>{venue.venue}</h3>}
                      {venue.address && <p>{venue.address}</p>}
                      {ceremonyElsewhere && (
                        <p className="note">
                          {project.ceremony?.title?.trim() ? `${ceremonyLabel}: ` : 'Ceremonia en '}{ceremonyElsewhere.venue}
                          {ceremonyElsewhere.address ? `, ${ceremonyElsewhere.address}` : ''}
                          {mapLink(ceremonyElsewhere) && (
                            <> · <a href={mapLink(ceremonyElsewhere)} target="_blank" rel="noopener noreferrer">Ver ubicación</a></>
                          )}
                        </p>
                      )}
                      {mapLink(venue) && (
                        <a className="btn" href={mapLink(venue)} target="_blank" rel="noopener noreferrer">Ver ubicación</a>
                      )}
                    </div>
                    )}
                  </article>
                </div>
                <button type="button" className="btn secondary calendar" onClick={saveToCalendar}>Guardar fecha en mi calendario</button>
              </div>
            </section>
          )}

          {hasItinerary && (
            <section className="section itinerary scene" id="itinerario">
              <div className="section-inner">
                <div className="smallcaps">Cada momento a su hora</div>
                <h2>Programa del evento</h2>
                <div className="gold-line"><span>✧</span></div>
                <div className="it-list">
                  {project.itinerary.map((ev, i) => (
                    <div className="it-item" key={i}>
                      <div className="it-time">{ev.time}</div>
                      <div className="it-title">
                        {ev.title}
                        {ev.description && <span className="it-desc">{ev.description}</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {gallery.length > 0 && (
            <section className="section gallery scene paper" id="fotos">
              <div className="section-inner">
                <div className="smallcaps">Una mirada a mi historia</div>
                <h2>Mis recuerdos</h2>
                <div className="gold-line"><span>✧</span></div>
                <div className="gallery-grid">
                  {gallery.map((src, i) => (
                    <button type="button" className="gallery-photo" key={src + i} onClick={() => openAlbum(i + heroOffset)} aria-label={`Ampliar fotografía ${i + 2} de ${name}`}>
                      <img src={src} alt={`Fotografía ${i + 2} de ${name}`} loading="lazy" />
                    </button>
                  ))}
                </div>
                <p className="gallery-hint">Toca cualquier fotografía para verla completa.</p>
              </div>
            </section>
          )}

          {hasVideo && (
            <section className="section video-section scene" id="video">
              <div className="section-inner">
                <div className="smallcaps">Un recuerdo en movimiento</div>
                <h2>Mi video</h2>
                <div className="gold-line"><span>✧</span></div>
                <div className="video-frame">
                  {project.video_youtube_id ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${project.video_youtube_id}`}
                      title={`Video de ${name}`}
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  ) : (
                    <video controls playsInline preload="metadata" src={project.video_url ?? undefined} onPlay={() => audioRef.current?.pause()} />
                  )}
                </div>
              </div>
            </section>
          )}

          {hasDetails && (
            <section className="section details" id="detalles">
              <div className="section-inner">
                <div className="smallcaps">Para disfrutar juntos</div>
                <h2>Detalles de la noche</h2>
                <div className="detail-grid">
                  {hasDress && (
                    <div className="detail">
                      <div className="sigil">✧</div>
                      <h3>Código de vestimenta</h3>
                      {project.dress_code?.colors && <p>{project.dress_code.colors}</p>}
                      {project.dress_code?.notes && <p className="detail-note">{project.dress_code.notes}</p>}
                    </div>
                  )}
                  {registryLink && (
                    <div className="detail">
                      <div className="sigil">♡</div>
                      <h3>Mesa de regalos</h3>
                      <p className="detail-note">{project.mesa_regalos_text?.trim() || 'Tu compañía es el mejor regalo.'}</p>
                      <a className="btn secondary" href={registryLink} target="_blank" rel="noopener noreferrer">
                        {STORE_LABELS[store] ? `Lista de ${STORE_LABELS[store]}` : 'Ver mesa de regalos'}
                      </a>
                    </div>
                  )}
                  {hasLluvia && (
                    <div className="detail">
                      <div className="sigil">✉</div>
                      <h3>Lluvia de sobres</h3>
                      <p className="detail-note">{project.lluvia_sobres_text?.trim() || 'Es la tradición de regalar dinero en efectivo dentro de un sobre.'}</p>
                    </div>
                  )}
                  {hasBank && (
                    <div className="detail">
                      <div className="sigil">❖</div>
                      <h3>Datos bancarios</h3>
                      <p className="detail-note">{project.datos_bancarios_text?.trim() || 'Si lo prefieres, puedes hacer una transferencia bancaria.'}</p>
                      {!revealed ? (
                        <button type="button" className="btn secondary" onClick={() => setRevealed(true)}>Mostrar cuenta</button>
                      ) : (
                        <>
                          <p className="account">{accountLabel}: {bankAccount}</p>
                          {project.gift_registry?.bankBeneficiary && <p>Beneficiaria: {project.gift_registry.bankBeneficiary}</p>}
                          <button type="button" className="btn secondary" onClick={copyAccount}>{copied ? '¡Copiado!' : `Copiar ${accountLabel}`}</button>
                        </>
                      )}
                    </div>
                  )}
                  {hasInstagram && (
                    <div className="detail">
                      <div className="sigil">❀</div>
                      <h3>Comparte los recuerdos</h3>
                      <p>{hashtag}</p>
                      <a
                        className="btn secondary"
                        href={project.instagram_mode === 'album' ? `/i/${project.slug}/album` : `https://www.instagram.com/explore/tags/${hashtag.replace('#', '')}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {project.instagram_mode === 'album' ? 'Ver álbum' : 'Ver fotos'}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <section className="section rsvp" id="confirmar">
            <div className="section-inner">
              <div className="smallcaps">Esperamos contar contigo</div>
              <h2>{project.confirmation_phrase?.trim() || 'Confirma tu asistencia'}</h2>
              {project.important_info_text && <div className="info-card">{project.important_info_text}</div>}
              <Rsvp project={project} name={name} />
            </div>
          </section>

          <footer className="footer">
            <img className="petals br" src={petals} alt="" />
            <div className="smallcaps">Gracias por ser parte de mi historia</div>
            <h2>{name}</h2>
            <p>¡Te espero para celebrar juntos!</p>
            <button type="button" onClick={closeInvitation}>Volver al sobre</button>
          </footer>
          <MecorrFooter bg="#53624c" color="#f0d8a9" />
        </main>
      )}

      {opened && showControls && (
        <button
          type="button"
          className="music-toggle"
          aria-pressed={playing}
          aria-label={playing ? 'Pausar música' : 'Reproducir música'}
          onClick={toggleMusic}
        >
          <span className="music-symbol" aria-hidden="true">♪</span>
          <span>{musicError ? 'Música no disponible' : playing ? 'Pausar música' : 'Música'}</span>
        </button>
      )}

      <dialog ref={albumRef} id="album" aria-label={`Galería de fotografías de ${name}`}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') showPhoto(albumIndex - 1)
          if (e.key === 'ArrowRight') showPhoto(albumIndex + 1)
        }}
      >
        <button type="button" className="album-close" aria-label="Cerrar fotografía" onClick={() => albumRef.current?.close()}>×</button>
        <div className="album-stage">
          <button type="button" className="album-nav" aria-label="Fotografía anterior" onClick={() => showPhoto(albumIndex - 1)}>‹</button>
          {albumPhotos[albumIndex] && <img src={albumPhotos[albumIndex]} alt={`Fotografía ${albumIndex + 1} de ${name}`} />}
          <button type="button" className="album-nav" aria-label="Siguiente fotografía" onClick={() => showPhoto(albumIndex + 1)}>›</button>
        </div>
        <p id="album-count" aria-live="polite">{albumPhotos.length > 0 ? `${albumIndex + 1} / ${albumPhotos.length}` : ''}</p>
      </dialog>
    </div>
  )
}

function Names({ list }: { list: string[] }) {
  return (
    <div className="names">
      {list.map((n, i) => (
        <div key={i}>
          {i > 0 && <div className="amp">&amp;</div>}
          <div>{n}</div>
        </div>
      ))}
    </div>
  )
}

function Rsvp({ project, name }: { project: Project; name: string }) {
  const guest = useGuestContext()
  const [attending, setAttending] = useState<boolean | null>(null)
  const [mensaje, setMensaje] = useState('')
  const [sending, setSending] = useState(false)
  const [familia, setFamilia] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const deadline = project.confirmation_highlight_date ? formatRsvpDate(project.confirmation_highlight_date) : ''
  // Diminutivo capturado en el admin; sin él, el primer nombre
  const festejada = (project.extra_config?.nickname as string | undefined)?.trim() || name

  // ── Invitación personalizada (Lista de invitados) ──
  if (guest.token) {
    if (guest.status === 'loading') return <p className="status">Cargando tu invitación…</p>
    if (guest.status === 'blocked') {
      return (
        <div className="status error">
          Esta invitación ya fue abierta en otro dispositivo. Contacta a {name} para que te la reenvíe.
        </div>
      )
    }
    const pases = guest.pases
    return (
      <>
        <div className="passes-card">
          <div className="smallcaps">Mis XV años · {name}</div>
          {guest.titular && <div className="passes-family">{guest.titular}</div>}
          <div className="gold-line"><span>✧</span></div>
          {pases > 0 && (
            <>
              <p>Hemos reservado especialmente para ustedes</p>
              <div className="passes-total">{pases} {pases === 1 ? 'pase' : 'pases'}</div>
              <div className="tickets" aria-hidden="true">
                {Array.from({ length: Math.min(pases, 10) }, (_, i) => <span className="ticket" key={i}>XV</span>)}
              </div>
            </>
          )}
          {deadline && <p>Confirma tu asistencia antes del {deadline}.</p>}
          <p className="passes-note">¡Será una alegría compartir este día contigo!</p>
        </div>
        {guest.status === 'confirmed' ? (
          <div className="status">
            {guest.confirmacion === 'SI'
              ? `¡Gracias por acompañarnos! Tu confirmación fue enviada${guest.titular ? `, ${guest.titular}` : ''}.`
              : 'Gracias por avisarnos. Tu respuesta ha sido registrada.'}
          </div>
        ) : (
          <form
            className="rsvp-panel"
            onSubmit={async (e: FormEvent) => {
              e.preventDefault()
              if (attending === null || sending) return
              setSending(true)
              await guest.confirm(attending ? 'SI' : 'NO', mensaje)
              setSending(false)
            }}
          >
            <fieldset>
              <legend>¿Nos acompañan?</legend>
              <div className="radio-row">
                <label><input type="radio" name="asistencia" checked={attending === true} onChange={() => setAttending(true)} /> Sí, asistiremos</label>
                <label><input type="radio" name="asistencia" checked={attending === false} onChange={() => setAttending(false)} /> No podremos asistir</label>
              </div>
            </fieldset>
            <label htmlFor="susurro-mensaje">Mensaje para {festejada} (opcional)</label>
            <textarea id="susurro-mensaje" rows={3} maxLength={200} value={mensaje} onChange={e => setMensaje(e.target.value)} />
            {guest.error && <div className="status error">{guest.error}</div>}
            <button className="btn" type="submit" disabled={attending === null || sending}>
              {sending ? 'Enviando…' : 'Confirmar asistencia'}
            </button>
          </form>
        )}
      </>
    )
  }

  // ── Invitación general: confirma por WhatsApp o correo ──
  const contacts = getAllRsvpContacts(project)
  const email = getRsvpEmail(project)

  function buildMessage(nombre: string, asiste: boolean) {
    return asiste
      ? `Hola, soy ${nombre} y confirmo mi asistencia a los XV años de ${festejada}.`
      : `Hola, soy ${nombre} y no podré asistir a los XV años de ${festejada}.`
  }

  // Teléfonos de 10 dígitos llevan lada de México; los que ya traen lada se respetan.
  function waUrl(phone: string, text: string) {
    const digits = phone.replace(/\D/g, '')
    const full = digits.length === 10 ? `52${digits}` : digits
    return `https://api.whatsapp.com/send?phone=${full}&text=${encodeURIComponent(text)}`
  }

  function sendWhatsApp(phone: string, nombre = familia, asiste = attending === true) {
    window.open(waUrl(phone, buildMessage(nombre, asiste)), '_blank')
  }

  function sendEmail() {
    if (!email) return
    const subject = encodeURIComponent(`Confirmación XV ${project.quinceanera_name}`)
    window.open(`mailto:${email}?subject=${subject}&body=${encodeURIComponent(buildMessage(familia, attending === true))}`, '_self')
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (attending === null) return
    const nombre = ((e.currentTarget.elements.namedItem('familia') as HTMLInputElement).value).trim()
    setFamilia(nombre)
    // Con un solo WhatsApp se envía directo, igual que en las demás invitaciones
    if (contacts.length === 1) {
      sendWhatsApp(contacts[0].phone, nombre, attending)
    }
    setSubmitted(true)
  }

  const sentDirect = submitted && contacts.length === 1

  return (
    <>
      {deadline && <p>Confirma tu asistencia antes del {deadline}.</p>}
      <div className="rsvp-panel">
        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <label htmlFor="susurro-familia">Nombre y apellido</label>
            <input type="text" id="susurro-familia" name="familia" maxLength={40} placeholder="Tu nombre aquí" required />
            <fieldset>
              <legend>¿Nos acompañas?</legend>
              <div className="radio-row">
                <label><input type="radio" name="asistencia" required checked={attending === true} onChange={() => setAttending(true)} /> Sí, asistiré</label>
                <label><input type="radio" name="asistencia" required checked={attending === false} onChange={() => setAttending(false)} /> No podré asistir</label>
              </div>
            </fieldset>
            <button className="btn" type="submit">Confirmar asistencia</button>
          </form>
        ) : (
          <div>
            {sentDirect ? (
              <>
                <p>Se abrió WhatsApp con tu respuesta. Si no se abrió, envíala desde aquí:</p>
                <button type="button" className="btn" onClick={() => sendWhatsApp(contacts[0].phone)}>Abrir WhatsApp</button>
              </>
            ) : (
              <>
                <p>Elige cómo enviar tu confirmación:</p>
                {contacts.map((c, i) => (
                  <button key={i} type="button" className="btn" onClick={() => sendWhatsApp(c.phone)}>
                    WhatsApp — {c.label || `Contacto ${i + 1}`}
                  </button>
                ))}
                {email && <button type="button" className="btn" onClick={sendEmail}>Enviar por correo</button>}
                {contacts.length === 0 && !email && <p>Por ahora no hay un contacto para recibir tu confirmación.</p>}
              </>
            )}
            <button type="button" className="back" onClick={() => setSubmitted(false)}>← Volver</button>
          </div>
        )}
      </div>
    </>
  )
}
