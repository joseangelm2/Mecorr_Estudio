'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { generateSlug } from '@/lib/slug'
import { createProject, updateProject, type ProjectFormData } from '@/app/admin/actions'
import type { Project, TemplateId } from '@/types/invitation'
import { THEMES } from '@/lib/themes'
import { ELEGANCE_THEMES } from '@/lib/elegance-themes'
import { ESMERALDA_THEMES } from '@/lib/esmeralda-themes'
import { BODA_THEMES } from '@/lib/bodasilueta-themes'
import { BODASOBRE_THEMES } from '@/lib/bodasobre-themes'
import { MAGICAL_THEMES } from '@/lib/magical-themes'
import { VESTIMENTA_IMAGEN_DEFAULT, VESTIMENTA_PALETA_DEFAULT } from '@/lib/bodasobre-vestimenta'
import { ESPECIAL_THEMES } from '@/lib/especial-themes'
import { ZAFIRO_THEMES } from '@/lib/zafiro-themes'
import { TITULO_FUENTES } from '@/lib/titulo-fuentes'
import AlbumMediaAdminPanel from '@/components/admin/AlbumMediaAdminPanel'

// Lazy: arrastra el cliente de Supabase — no necesario en el bundle inicial
const MediaUploader = dynamic(() => import('@/components/admin/MediaUploader'), { ssr: false })

const TEMPLATES: { value: TemplateId; label: string; emoji: string }[] = [
  { value: 'sobre', label: 'Sobre Animado', emoji: '💌' },
  { value: 'esmeralda', label: 'Esmeralda', emoji: '💚' },
  { value: 'pink', label: 'Pink', emoji: '🌸' },
  { value: 'love', label: 'Love', emoji: '❤️' },
  { value: 'zafiro', label: 'Zafiro', emoji: '💎' },
  { value: 'elegance', label: 'Elegance', emoji: '👑' },
  { value: 'sellorosa', label: 'Sello Rosa', emoji: '🌹' },
  { value: 'rosagold', label: 'Rosa Gold', emoji: '✨' },
  { value: 'magical', label: 'Magical', emoji: '🦋' },
  { value: 'especial', label: 'Especial', emoji: '⭐' },
  { value: 'esmeralda-especial', label: 'Esmeralda Especial', emoji: '💚⭐' },
  { value: 'bodasilueta', label: 'Boda Silueta', emoji: '💍' },
  { value: 'bodasobre', label: 'Boda Sobre', emoji: '💌' },
  { value: 'susurro', label: 'Susurro', emoji: '🌹' },
]

const TABS = [
  { label: 'General', icon: '◈' },
  { label: 'Contacto', icon: '✉' },
  { label: 'Familia', icon: '♡' },
  { label: 'Ceremonia', icon: '⛪' },
  { label: 'Recepción', icon: '🥂' },
  { label: 'Itinerario', icon: '📋' },
  { label: 'Estilo', icon: '🎨' },
  { label: 'Media', icon: '🖼' },
  { label: 'Especial', icon: '⭐' },
  { label: 'Álbum digital', icon: '📷' },
]

interface DressPaletteEntry {
  name: string
  colors: string[]
}

function toFormData(project?: Project): ProjectFormData {
  if (!project) {
    return {
      slug: '', template: 'sobre', status: 'draft',
      quinceanera_name: '', guest_name: '', event_date: '',
      rsvp_phone: '', hashtag: '', instagram_mode: 'instagram', show_instagram_album: true, music_url: '', hero_photo_url: '',
      parent_names: ['', ''], padrinos: ['', ''],
      ceremony_title: '', ceremony_venue: '', ceremony_address: '', ceremony_time: '', ceremony_map_link: '', ceremony_photo_url: '',
      reception_title: '', reception_venue: '', reception_address: '', reception_time: '', reception_map_link: '', reception_photo_url: '',
      itinerary: [{ time: '', description: '', icon: '' }],
      dress_code_colors: '', dress_code_notes: '',
      photos: [''],
      liverpool_link: '', bank_account: '', bank_beneficiary: '', bank_account_type: 'clabe', gift_store: 'liverpool', mesa_regalos_text: '',
      parents_title: '', padrinos_title: '', nickname: '',
      color_theme: 'rosagold',
      invitation_text: '',
      show_video: false, video_youtube_id: '', video_url: '',
      show_lluvia_sobres: false, show_buzon: true, show_esquinas: true, lluvia_sobres_text: '',
      show_datos_bancarios: false, datos_bancarios_text: '',
      show_itinerary: true,
      show_floating_controls: true,
      confirmation_phrase: '', confirmation_highlight_date: '',
      important_info_text: '',
      especial_background_url: '',
      especial_bg_opacity: '50',
      especial_custom_color: '',
      especial_decoration_url: '',
      especial_decoration_style: 'flores',
      especial_banner_text: '',
      especial_footer_text: '',
      show_dress_palette: false,
      dress_palette: [],
      especial_gift_registries: [],
      rsvp_phones: [],
      rsvp_email: '',
      especial_seal_url: '',
      especial_seal_filter: '',
      especial_seal_offset_x: '0',
      especial_seal_offset_y: '0',
      dress_code_image_url: '',
      especial_envelope_right_url: '',
      especial_envelope_left_url: '',
      esmeralda_estrella_url: '',
      esmeralda_regalo_url: '',
      esmeralda_decorativo1_url: '',
      esmeralda_decorativo2_url: '',
      esmeralda_decorativo3_url: '',
      esmeralda_decorativo4_url: '',
      esmeralda_decorativo5_url: '',
      esmeralda_separador_url: '',
      esmeralda_banda_url: '',
      esmeralda_numero_url: '',
      esmeralda_mis_xv_text: '',
      esmeralda_mis_xv_mode: 'texto',
      esmeralda_mis_xv_image_url: '',
      esmeralda_titulos_color: '',
      esmeralda_titulo_fuente: 'carattere',
      esmeralda_boton_texto_color: '', magical_texto_color: '', magical_fondo_color: '', magical_boton_color: '',
      esmeralda_reloj_url: '',
      esmeralda_aro_url: '',
      esmeralda_aro_gif_url: '',
      esmeralda_icono_vestimenta_url: '',
      esmeralda_icono_sobre_url: '',
      esmeralda_icono_datos_bancarios_url: '',
      esmeralda_icono_mesa_regalos_url: '',
      esmeralda_icono_buzon_url: '',
      esmeralda_icono_instagram_url: '',
      esmeralda_icono_tienda_url: '',
      tiene_lista_invitados: false,
      pin_admin: '',
      sobre_final_photo_url: '',
      elegance_photo_after_hero: '',
      elegance_photo_after_parents: '',
      elegance_photo_after_locations: '',
      elegance_photo_after_gifts: '',
      elegance_photo_before_itinerary: '',
      elegance_photo_after_itinerary: '',
      elegance_photo_after_rsvp: '',
      elegance_show_album: false,
      elegance_grid_retrato: [],
      elegance_grid_horizontal: [],
      boda_novia: '', boda_novio: '', boda_padres_novio: ['', ''], boda_padres_novio_title: '',
      boda_hospedajes: [], boda_hospedaje_title: '', boda_hospedaje_text: '',
      boda_petalo_url: '', boda_petalo_cantidad: '14', boda_anillos_url: '',
      boda_familia_frase: '', boda_familia_foto_novia: '', boda_familia_foto_novio: '', boda_familia_foto_padrinos: '',
    }
  }
  return {
    slug: project.slug,
    template: project.template,
    status: project.status,
    quinceanera_name: project.quinceanera_name,
    guest_name: project.guest_name ?? '',
    event_date: project.event_date ? project.event_date.slice(0, 16) : '',
    rsvp_phone: project.rsvp_phone ?? '',
    hashtag: project.hashtag ?? '',
    instagram_mode: project.instagram_mode ?? 'instagram',
    show_instagram_album: project.show_instagram_album ?? true,
    music_url: project.music_url ?? '',
    hero_photo_url: project.hero_photo_url ?? '',
    parent_names: project.parent_names.length ? project.parent_names : ['', ''],
    padrinos: project.padrinos.length ? project.padrinos : ['', ''],
    ceremony_title: project.ceremony?.title ?? '',
    ceremony_venue: project.ceremony?.venue ?? '',
    ceremony_address: project.ceremony?.address ?? '',
    ceremony_time: project.ceremony?.time ?? '',
    ceremony_map_link: project.ceremony?.mapsUrl ?? project.ceremony?.mapLink ?? '',
    ceremony_photo_url: project.ceremony?.photoUrl ?? '',
    reception_title: project.reception?.title ?? '',
    reception_venue: project.reception?.venue ?? '',
    reception_address: project.reception?.address ?? '',
    reception_time: project.reception?.time ?? '',
    reception_map_link: project.reception?.mapsUrl ?? project.reception?.mapLink ?? '',
    reception_photo_url: project.reception?.photoUrl ?? '',
    itinerary: project.itinerary.length
      ? project.itinerary.map(i => ({ time: i.time, description: i.description ?? i.title, icon: i.icon ?? i.iconSrc }))
      : [{ time: '', description: '', icon: '' }],
    dress_code_colors: project.dress_code?.colors ?? '',
    dress_code_notes: project.dress_code?.notes ?? '',
    photos: project.photos.length ? project.photos : [''],
    liverpool_link: project.gift_registry?.liverpoolLink ?? '',
    mesa_regalos_text: project.mesa_regalos_text ?? '',
    bank_account: project.gift_registry?.bankAccount ?? '',
    bank_beneficiary: project.gift_registry?.bankBeneficiary ?? '',
    bank_account_type: project.gift_registry?.bankAccountType ?? 'clabe',
    gift_store: project.gift_registry?.giftStore ?? 'liverpool',
    parents_title:  (project.extra_config?.parents_title  as string) ?? '',
    padrinos_title: (project.extra_config?.padrinos_title as string) ?? '',
    nickname: (project.extra_config?.nickname as string) ?? '',
    especial_background_url: (project.extra_config?.background_url as string) ?? '',
    especial_bg_opacity: String((project.extra_config?.bg_opacity as number) ?? 50),
    especial_custom_color: (project.extra_config?.custom_color as string) ?? '',
    especial_decoration_url: (project.extra_config?.decoration_url as string) ?? '',
    especial_decoration_style: (project.extra_config?.decoration_style as string) ?? 'flores',
    especial_banner_text: (project.extra_config?.banner_text as string) ?? '',
    especial_footer_text: (project.extra_config?.footer_text as string) ?? '',
    show_dress_palette: (project.extra_config?.show_dress_palette as boolean) ?? (project.template === 'bodasobre'),
    dress_palette: (project.extra_config?.dress_palette as DressPaletteEntry[] | undefined)?.length
      ? (project.extra_config?.dress_palette as DressPaletteEntry[])
      : project.template === 'bodasobre' ? VESTIMENTA_PALETA_DEFAULT : [],
    especial_gift_registries: (project.extra_config?.gift_registries as Array<{ giftStore: string; liverpoolLink: string; iconUrl?: string }>) ?? [],
    rsvp_phones: (project.extra_config?.rsvp_phones as Array<{ phone: string; label: string }>) ?? [],
    rsvp_email: (project.extra_config?.rsvp_email as string) ?? '',
    especial_seal_url: (project.extra_config?.seal_url as string) ?? '',
    especial_seal_filter: (project.extra_config?.seal_filter as string) ?? '',
    especial_seal_offset_x: String((project.extra_config?.seal_offset_x as number) ?? 0),
    especial_seal_offset_y: String((project.extra_config?.seal_offset_y as number) ?? 0),
    dress_code_image_url: (project.extra_config?.dress_code_image_url as string) ?? (project.template === 'bodasobre' ? VESTIMENTA_IMAGEN_DEFAULT : ''),
    especial_envelope_right_url: (project.extra_config?.envelope_right_url as string) ?? '',
    especial_envelope_left_url: (project.extra_config?.envelope_left_url as string) ?? '',
    esmeralda_estrella_url: (project.extra_config?.estrella_url as string) ?? '',
    esmeralda_regalo_url: (project.extra_config?.regalo_url as string) ?? '',
    esmeralda_decorativo1_url: (project.extra_config?.decorativo1_url as string) ?? '',
    esmeralda_decorativo2_url: (project.extra_config?.decorativo2_url as string) ?? '',
    esmeralda_decorativo3_url: (project.extra_config?.decorativo3_url as string) ?? '',
    esmeralda_decorativo4_url: (project.extra_config?.decorativo4_url as string) ?? '',
    esmeralda_decorativo5_url: (project.extra_config?.decorativo5_url as string) ?? '',
    esmeralda_separador_url: (project.extra_config?.separador_url as string) ?? '',
    esmeralda_banda_url: (project.extra_config?.banda_url as string) ?? '',
    esmeralda_numero_url: (project.extra_config?.numero_url as string) ?? '',
    esmeralda_mis_xv_text: (project.extra_config?.mis_xv_text as string) ?? '',
    esmeralda_mis_xv_mode: (project.extra_config?.mis_xv_mode as string) === 'imagen' ? 'imagen' : 'texto',
    esmeralda_mis_xv_image_url: (project.extra_config?.mis_xv_image_url as string) ?? '',
    esmeralda_titulos_color: (project.extra_config?.titulos_color as string) ?? '',
    esmeralda_titulo_fuente: (project.extra_config?.titulo_fuente as string) ?? 'carattere',
    esmeralda_boton_texto_color: (project.extra_config?.boton_texto_color as string) ?? '',
    magical_texto_color: (project.extra_config?.texto_color as string) ?? '',
    magical_fondo_color: (project.extra_config?.fondo_color as string) ?? '',
    magical_boton_color: (project.extra_config?.boton_color as string) ?? '',
    esmeralda_reloj_url: (project.extra_config?.reloj_url as string) ?? '',
    esmeralda_aro_url: (project.extra_config?.aro_url as string) ?? '',
    esmeralda_aro_gif_url: (project.extra_config?.aro_gif_url as string) ?? '',
    esmeralda_icono_vestimenta_url: (project.extra_config?.icono_vestimenta_url as string) ?? '',
    esmeralda_icono_sobre_url: (project.extra_config?.icono_sobre_url as string) ?? '',
    esmeralda_icono_datos_bancarios_url: (project.extra_config?.icono_datos_bancarios_url as string) ?? '',
    esmeralda_icono_mesa_regalos_url: (project.extra_config?.icono_mesa_regalos_url as string) ?? '',
    esmeralda_icono_buzon_url: (project.extra_config?.icono_buzon_url as string) ?? '',
    esmeralda_icono_instagram_url: (project.extra_config?.icono_instagram_url as string) ?? '',
    esmeralda_icono_tienda_url: (project.extra_config?.icono_tienda_url as string) ?? '',
    sobre_final_photo_url: (project.extra_config?.final_photo_url as string) ?? '',
    elegance_photo_after_hero:       (project.extra_config?.photo_after_hero       as string) ?? '',
    elegance_photo_after_parents:    (project.extra_config?.photo_after_parents    as string) ?? '',
    elegance_photo_after_locations:  (project.extra_config?.photo_after_locations  as string) ?? '',
    elegance_photo_after_gifts:      (project.extra_config?.photo_after_gifts      as string) ?? '',
    elegance_photo_before_itinerary: (project.extra_config?.photo_before_itinerary as string) ?? '',
    elegance_photo_after_itinerary:  (project.extra_config?.photo_after_itinerary  as string) ?? '',
    elegance_photo_after_rsvp:       (project.extra_config?.photo_after_rsvp       as string) ?? '',
    elegance_show_album:      (project.extra_config?.show_album      as boolean) ?? false,
    elegance_grid_retrato:    (project.extra_config?.grid_retrato    as string[]) ?? [],
    elegance_grid_horizontal: (project.extra_config?.grid_horizontal as string[]) ?? [],
    boda_novia: (project.extra_config?.nombre_novia as string) ?? '',
    boda_novio: (project.extra_config?.nombre_novio as string) ?? '',
    boda_padres_novio: ((project.extra_config?.padres_novio as string[] | undefined)?.length ? (project.extra_config?.padres_novio as string[]) : ['', '']),
    boda_padres_novio_title: (project.extra_config?.padres_novio_title as string) ?? '',
    boda_hospedajes: (project.extra_config?.hospedajes as ProjectFormData['boda_hospedajes']) ?? [],
    boda_hospedaje_title: (project.extra_config?.hospedaje_title as string) ?? '',
    boda_hospedaje_text: (project.extra_config?.hospedaje_text as string) ?? '',
    boda_petalo_url: (project.extra_config?.petalo_url as string) ?? '',
    boda_anillos_url: (project.extra_config?.anillos_url as string) ?? '',
    boda_familia_frase: (project.extra_config?.familia_frase as string) ?? '',
    boda_familia_foto_novia: (project.extra_config?.familia_foto_novia as string) ?? '',
    boda_familia_foto_novio: (project.extra_config?.familia_foto_novio as string) ?? '',
    boda_familia_foto_padrinos: (project.extra_config?.familia_foto_padrinos as string) ?? '',
    boda_petalo_cantidad: project.extra_config?.petalo_cantidad === undefined ? '14' : String(project.extra_config?.petalo_cantidad),
    color_theme: project.color_theme ?? 'rosagold',
    invitation_text: project.invitation_text ?? '',
    show_video: project.show_video ?? false,
    video_youtube_id: project.video_youtube_id ?? '',
    video_url: project.video_url ?? '',
    show_lluvia_sobres: project.show_lluvia_sobres ?? false,
    show_buzon: project.extra_config?.show_buzon !== false,
    show_esquinas: project.extra_config?.show_esquinas !== false,
    lluvia_sobres_text: project.lluvia_sobres_text ?? '',
    show_datos_bancarios: project.show_datos_bancarios ?? false,
    datos_bancarios_text: project.datos_bancarios_text ?? '',
    show_itinerary: project.show_itinerary ?? true,
    show_floating_controls: project.show_floating_controls ?? true,
    confirmation_phrase: project.confirmation_phrase ?? '',
    important_info_text: project.important_info_text ?? '',
    confirmation_highlight_date: project.confirmation_highlight_date ?? '',
    tiene_lista_invitados: project.tiene_lista_invitados ?? false,
    pin_admin: '',  // Nunca pre-llenar el hash; el admin ingresa un nuevo PIN si desea cambiarlo
  }
}

function hexToSealFilter(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0
  if (max !== min) {
    const d = max - min
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) * 60; break
      case g: h = ((b - r) / d + 2) * 60; break
      case b: h = ((r - g) / d + 4) * 60; break
    }
  }
  const s = max === 0 ? 0 : (max - min) / max
  return `hue-rotate(${Math.round(h)}deg) saturate(${(s * 2).toFixed(1)}) brightness(${(max * 1.5).toFixed(1)})`
}

// ── Shared styles ────────────────────────────────────────────────
const input = "w-full border border-gray-200 rounded-xl px-4 py-3 text-base text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-300 transition-all bg-white"
const label = "block text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide"

function Field({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <label className={label}>{title}</label>
      {children}
    </div>
  )
}

function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-5 space-y-5">
      <div>
        <p className="text-base font-semibold text-gray-800">{title}</p>
        {description && <p className="text-sm text-gray-400 mt-1">{description}</p>}
      </div>
      {children}
    </div>
  )
}

function Toggle({ checked, onChange, label: lbl }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${checked ? 'bg-rose-500' : 'bg-gray-200'}`}
      role="switch"
      aria-checked={checked}
    >
      <span className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
      <span className="sr-only">{lbl}</span>
    </button>
  )
}

interface Props { project?: Project }

export default function ProjectForm({ project }: Props) {
  const [activeTab, setActiveTab] = useState(0)
  const [form, setForm] = useState<ProjectFormData>(() => toFormData(project))
  const esBoda = form.template === 'bodasilueta' || form.template === 'bodasobre'
  // Cada boda tiene su propia paleta (bodasilueta-themes / bodasobre-themes).
  const temasBoda = form.template === 'bodasobre' ? BODASOBRE_THEMES : BODA_THEMES
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function set(field: keyof ProjectFormData, value: unknown) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  // Boda Silueta: dos campos (novia y novio); el nombre mostrado y el slug se componen con ambos.
  function handleNovios(field: 'boda_novia' | 'boda_novio', value: string) {
    const novia = field === 'boda_novia' ? value : form.boda_novia
    const novio = field === 'boda_novio' ? value : form.boda_novio
    const nombre = [novia, novio].map(n => n.trim()).filter(Boolean).join(' & ')
    setForm(prev => ({
      ...prev,
      [field]: value,
      quinceanera_name: nombre,
      ...(project ? {} : { slug: generateSlug([novia, novio].filter(Boolean).join(' ')) }),
    }))
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const name = e.target.value
    set('quinceanera_name', name)
    if (!project) set('slug', generateSlug(name))
  }


  // Foto cuadrada de cada pareja (solo Boda Sobre): se muestra sobre sus nombres en la invitación.
  function fotoFamilia(key: 'boda_familia_foto_novia' | 'boda_familia_foto_novio' | 'boda_familia_foto_padrinos') {
    if (form.template !== 'bodasobre') return null
    return (
      <Field title="Foto de la pareja">
        <input type="url" value={form[key]} onChange={e => set(key, e.target.value)} className={input} placeholder="https://..." />
        {project?.id ? (
          <MediaUploader sizeHint="Cuadrada · 600 × 600 px"
            projectId={project.id}
            bucket="invitation-media"
            accept="image/*"
            onUploadComplete={url => set(key, url)}
            label="Subir foto"
          />
        ) : (
          <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
        )}
      </Field>
    )
  }

  function setArrayItem(field: 'parent_names' | 'padrinos' | 'photos' | 'boda_padres_novio', index: number, value: string) {
    setForm(prev => {
      const arr = [...(prev[field] as string[])]
      arr[index] = value
      return { ...prev, [field]: arr }
    })
  }

  function addArrayItem(field: 'parent_names' | 'padrinos' | 'photos' | 'boda_padres_novio') {
    setForm(prev => ({ ...prev, [field]: [...(prev[field] as string[]), ''] }))
  }

  function removeArrayItem(field: 'parent_names' | 'padrinos' | 'photos' | 'boda_padres_novio', index: number) {
    setForm(prev => {
      const arr = (prev[field] as string[]).filter((_, i) => i !== index)
      return { ...prev, [field]: arr.length ? arr : [''] }
    })
  }

  function insertArrayItem(field: 'parent_names' | 'padrinos' | 'photos' | 'boda_padres_novio', index: number) {
    setForm(prev => {
      const arr = [...(prev[field] as string[])]
      arr.splice(index, 0, '')
      return { ...prev, [field]: arr }
    })
  }

  function setItineraryItem(index: number, key: 'time' | 'description' | 'icon', value: string) {
    setForm(prev => {
      const arr = [...prev.itinerary]
      arr[index] = { ...arr[index], [key]: value }
      return { ...prev, itinerary: arr }
    })
  }

  async function handleSubmit(status: 'draft' | 'published') {
    setLoading(true)
    setSaved(false)
    setError(null)
    try {
      const data = { ...form, status }
      if (project) {
        await updateProject(project.id, data)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        await createProject(data)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-gray-100 p-1.5 rounded-2xl overflow-x-auto">
        {TABS.map((tab, i) => {
          if (i === 8 && form.template !== 'especial' && form.template !== 'esmeralda-especial' && !esBoda) return null
          return (
          <button
            key={tab.label}
            onClick={() => setActiveTab(i)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === i
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="text-base leading-none">{tab.icon}</span>
            {tab.label}
          </button>
          )
        })}
      </div>

      {/* Tab 0: General */}
      {activeTab === 0 && (
        <div className="space-y-7">
          {esBoda ? (
            <div className="grid grid-cols-2 gap-5">
              <Field title="Nombre de la novia *">
                <input type="text" value={form.boda_novia} onChange={e => handleNovios('boda_novia', e.target.value)} required className={input} placeholder="Ej. Valeria" />
              </Field>
              <Field title="Nombre del novio *">
                <input type="text" value={form.boda_novio} onChange={e => handleNovios('boda_novio', e.target.value)} required className={input} placeholder="Ej. Andrés" />
              </Field>
            </div>
          ) : (
            <Field title="Nombre de la quinceañera *">
              <input type="text" value={form.quinceanera_name} onChange={handleNameChange} required className={input} placeholder="Ej. Valeria García" />
            </Field>
          )}

          {(form.template === 'magical' || form.template === 'susurro') && !esBoda && (
            <Field title="Diminutivo de la quinceañera">
              <input type="text" value={form.nickname} onChange={e => set('nickname', e.target.value)} className={input} placeholder="Ej. Vale (se usa en el mensaje de confirmación; vacío = primer nombre)" maxLength={30} />
            </Field>
          )}

          <div className="grid grid-cols-2 gap-5">
            <Field title="URL (slug) *">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-rose-300 focus-within:border-rose-300 transition-all bg-white">
                <span className="px-4 py-3 text-sm text-gray-400 bg-gray-50 border-r border-gray-200 shrink-0">/i/</span>
                <input
                  type="text"
                  value={form.slug}
                  onChange={e => set('slug', e.target.value)}
                  required
                  className="flex-1 px-4 py-3 text-base text-gray-900 placeholder-gray-300 focus:outline-none"
                  placeholder="valeria-garcia"
                />
              </div>
            </Field>
            <Field title="Fecha del evento *">
              <input type="datetime-local" value={form.event_date} onChange={e => set('event_date', e.target.value)} required className={input} />
            </Field>
          </div>

          <Field title="Template *">
            <div className="grid grid-cols-5 gap-3">
              {TEMPLATES.map(t => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    set('template', t.value)
                    // Boda Sobre trae paleta e imagen de vestimenta por defecto.
                    if (t.value === 'bodasobre') {
                      if (!form.dress_palette.length) { set('dress_palette', VESTIMENTA_PALETA_DEFAULT); set('show_dress_palette', true) }
                      if (!form.dress_code_image_url) set('dress_code_image_url', VESTIMENTA_IMAGEN_DEFAULT)
                    }
                    const temasDe = t.value === 'bodasobre' ? BODASOBRE_THEMES : t.value === 'bodasilueta' ? BODA_THEMES : t.value === 'magical' ? MAGICAL_THEMES : null
                    if (temasDe && form.color_theme !== 'custom' && !temasDe.some(th => th.id === form.color_theme)) set('color_theme', temasDe[0].id)
                  }}
                  className={`flex flex-col items-center gap-2 p-3.5 rounded-xl border-2 text-center transition-all ${
                    form.template === t.value
                      ? 'border-rose-400 bg-rose-50'
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  <span className="text-2xl">{t.emoji}</span>
                  <span className={`text-xs font-medium leading-tight ${form.template === t.value ? 'text-rose-600' : 'text-gray-500'}`}>{t.label}</span>
                </button>
              ))}
            </div>
          </Field>

          {(form.template === 'sobre' || form.template === 'elegance' || form.template === 'especial' || form.template === 'zafiro' || form.template === 'esmeralda' || form.template === 'esmeralda-especial' || form.template === 'magical' || esBoda) && (
            <Field title="Paleta de color">
              <div className="flex flex-wrap gap-4">
                {(
                  form.template === 'sobre' ? THEMES :
                  form.template === 'especial' ? ESPECIAL_THEMES :
                  form.template === 'zafiro' ? ZAFIRO_THEMES :
                  form.template === 'magical' ? MAGICAL_THEMES :
                  esBoda ? temasBoda :
                  (form.template === 'esmeralda' || form.template === 'esmeralda-especial') ? ESMERALDA_THEMES :
                  ELEGANCE_THEMES
                ).map(theme => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => set('color_theme', theme.id)}
                    className="flex flex-col items-center gap-2"
                    title={theme.label}
                  >
                    <span
                      className="w-10 h-10 rounded-full border-4 transition-all"
                      style={{
                        background: theme.swatch,
                        borderColor: form.color_theme === theme.id ? '#f43f5e' : 'transparent',
                        boxShadow: form.color_theme === theme.id ? '0 0 0 2px #fda4af' : '0 0 0 2px #e5e7eb',
                      }}
                    />
                    <span className={`text-xs font-medium ${form.color_theme === theme.id ? 'text-rose-500' : 'text-gray-400'}`}>{theme.label}</span>
                  </button>
                ))}
                {(form.template === 'elegance' || form.template === 'especial' || form.template === 'zafiro' || form.template === 'esmeralda-especial' || form.template === 'magical' || esBoda) && (
                  <div className="flex flex-col items-center gap-2">
                    <label
                      className="w-10 h-10 rounded-full border-4 cursor-pointer transition-all relative overflow-hidden block"
                      style={{
                        background: form.especial_custom_color || 'conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red)',
                        borderColor: form.color_theme === 'custom' ? '#f43f5e' : 'transparent',
                        boxShadow: form.color_theme === 'custom' ? '0 0 0 2px #fda4af' : '0 0 0 2px #e5e7eb',
                      }}
                      title="Personalizado"
                    >
                      <input
                        type="color"
                        value={form.especial_custom_color || '#d4819a'}
                        onChange={e => { set('especial_custom_color', e.target.value); set('color_theme', 'custom') }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                    <span className={`text-xs font-medium ${form.color_theme === 'custom' ? 'text-rose-500' : 'text-gray-400'}`}>Personalizado</span>
                  </div>
                )}
                {form.template === 'magical' && (
                  <>
                    {([
                      { key: 'esmeralda_titulos_color' as const, title: 'Títulos y nombre', fallback: '#d4af37' },
                      { key: 'magical_texto_color' as const, title: 'Textos', fallback: '#f0e6ff' },
                      { key: 'magical_fondo_color' as const, title: 'Fondo', fallback: '#0a0418' },
                      { key: 'magical_boton_color' as const, title: 'Botones', fallback: '#d4af37' },
                      { key: 'esmeralda_boton_texto_color' as const, title: 'Texto de botones', fallback: '#0a0418' },
                    ]).map(({ key, title, fallback }) => (
                      <div key={key} className="flex flex-col items-center gap-2">
                        <label
                          className="w-10 h-10 rounded-full border-4 cursor-pointer transition-all relative overflow-hidden block"
                          style={{
                            background: form[key] || 'repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%) 50% / 10px 10px',
                            borderColor: form[key] ? '#f43f5e' : '#e5e7eb',
                          }}
                          title={title}
                        >
                          <input
                            type="color"
                            value={form[key] || fallback}
                            onChange={e => set(key, e.target.value)}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                        </label>
                        <span className={`text-xs font-medium ${form[key] ? 'text-rose-500' : 'text-gray-400'}`}>{title}</span>
                        {form[key] && (
                          <button type="button" onClick={() => set(key, '')} className="text-xs text-gray-400 hover:text-rose-500">
                            Quitar
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                )}
                {(form.template === 'esmeralda-especial' || form.template === 'zafiro' || esBoda) && (
                  <div className="flex flex-col items-center gap-2">
                    <label
                      className="w-10 h-10 rounded-full border-4 cursor-pointer transition-all relative overflow-hidden block"
                      style={{
                        background: form.esmeralda_titulos_color || 'repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%) 50% / 10px 10px',
                        borderColor: form.esmeralda_titulos_color ? '#f43f5e' : '#e5e7eb',
                      }}
                      title={form.template === 'zafiro' ? 'Color de títulos de sección y botones' : 'Color de títulos, nombre y botones'}
                    >
                      <input
                        type="color"
                        value={form.esmeralda_titulos_color || '#f2c96a'}
                        onChange={e => set('esmeralda_titulos_color', e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                    <span className={`text-xs font-medium ${form.esmeralda_titulos_color ? 'text-rose-500' : 'text-gray-400'}`}>{form.template === 'zafiro' ? 'Títulos y botones' : 'Títulos, nombre y botones'}</span>
                    {form.esmeralda_titulos_color && (
                      <button type="button" onClick={() => set('esmeralda_titulos_color', '')} className="text-xs text-gray-400 hover:text-rose-500">
                        Quitar
                      </button>
                    )}
                  </div>
                )}
                {form.template === 'zafiro' && (
                  <div className="flex flex-col items-center gap-2">
                    <label
                      className="w-10 h-10 rounded-full border-4 cursor-pointer transition-all relative overflow-hidden block"
                      style={{
                        background: form.magical_texto_color || 'repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%) 50% / 10px 10px',
                        borderColor: form.magical_texto_color ? '#f43f5e' : '#e5e7eb',
                      }}
                      title="Color de la tipografía secundaria (textos)"
                    >
                      <input
                        type="color"
                        value={form.magical_texto_color || '#555555'}
                        onChange={e => set('magical_texto_color', e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                    <span className={`text-xs font-medium ${form.magical_texto_color ? 'text-rose-500' : 'text-gray-400'}`}>Textos</span>
                    {form.magical_texto_color && (
                      <button type="button" onClick={() => set('magical_texto_color', '')} className="text-xs text-gray-400 hover:text-rose-500">
                        Quitar
                      </button>
                    )}
                  </div>
                )}
                {(form.template === 'esmeralda-especial' || esBoda) && (
                  <div className="flex flex-col items-center gap-2">
                    <label
                      className="w-10 h-10 rounded-full border-4 cursor-pointer transition-all relative overflow-hidden block"
                      style={{
                        background: form.esmeralda_boton_texto_color || 'repeating-conic-gradient(#e5e7eb 0% 25%, white 0% 50%) 50% / 10px 10px',
                        borderColor: form.esmeralda_boton_texto_color ? '#f43f5e' : '#e5e7eb',
                      }}
                      title="Color de texto de los botones"
                    >
                      <input
                        type="color"
                        value={form.esmeralda_boton_texto_color || '#ffffff'}
                        onChange={e => set('esmeralda_boton_texto_color', e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                    </label>
                    <span className={`text-xs font-medium ${form.esmeralda_boton_texto_color ? 'text-rose-500' : 'text-gray-400'}`}>Texto de botones</span>
                    {form.esmeralda_boton_texto_color && (
                      <button type="button" onClick={() => set('esmeralda_boton_texto_color', '')} className="text-xs text-gray-400 hover:text-rose-500">
                        Quitar
                      </button>
                    )}
                  </div>
                )}
              </div>
            </Field>
          )}
        </div>
      )}

      {/* Tab 1: Contacto */}
      {activeTab === 1 && (
        <div className="space-y-6">
          <Field title="Nombre del invitado (banner)">
            <input type="text" value={form.guest_name} onChange={e => set('guest_name', e.target.value)} className={input} placeholder="Ej. Familia Martínez" />
          </Field>
          <Field title="Mensaje de invitación">
            <textarea value={form.invitation_text} onChange={e => set('invitation_text', e.target.value)} className={input} rows={4} placeholder="Con cariño te invitamos a compartir nuestro día más especial..." />
          </Field>
          <div className="grid grid-cols-2 gap-5">
            <Field title="WhatsApp RSVP (sin +)">
              <input type="text" value={form.rsvp_phone} onChange={e => set('rsvp_phone', e.target.value)} className={input} placeholder="5218001234567" />
            </Field>
            <Field title="Correo para confirmaciones">
              <input
                type="email"
                value={form.rsvp_email}
                onChange={e => set('rsvp_email', e.target.value)}
                className={input}
                placeholder="confirmaciones@ejemplo.com"
              />
            </Field>
          </div>
          <SectionCard title="Números adicionales de WhatsApp" description="Para recibir confirmaciones en más de un número. El invitado elige a quién enviar.">
            <div className="space-y-4">
              {form.rsvp_phones.map((entry, i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={entry.label}
                      onChange={e => {
                        const updated = [...form.rsvp_phones]
                        updated[i] = { ...updated[i], label: e.target.value }
                        set('rsvp_phones', updated)
                      }}
                      className={input}
                      placeholder="Etiqueta (ej. Mamá, Organizador)"
                    />
                    <button
                      type="button"
                      onClick={() => set('rsvp_phones', form.rsvp_phones.filter((_, idx) => idx !== i))}
                      className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                  <input
                    type="text"
                    value={entry.phone}
                    onChange={e => {
                      const updated = [...form.rsvp_phones]
                      updated[i] = { ...updated[i], phone: e.target.value }
                      set('rsvp_phones', updated)
                    }}
                    className={input}
                    placeholder="Número sin + (ej. 5218001234567)"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() => set('rsvp_phones', [...form.rsvp_phones, { phone: '', label: '' }])}
                className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-rose-300 hover:text-rose-400 transition-all font-medium"
              >
                + Agregar número de WhatsApp
              </button>
            </div>
          </SectionCard>
          <div>
            <Field title="Sección de Instagram">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-gray-400">Comparte fotos en Instagram o recibe fotos/videos en un álbum digital</p>
                <Toggle checked={form.show_instagram_album} onChange={v => set('show_instagram_album', v)} label="Mostrar sección" />
              </div>
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => set('instagram_mode', 'instagram')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                    form.instagram_mode === 'instagram'
                      ? 'border-rose-400 bg-rose-50 text-rose-600'
                      : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                  }`}
                >
                  Instagram
                </button>
                <button
                  type="button"
                  onClick={() => set('instagram_mode', 'album')}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                    form.instagram_mode === 'album'
                      ? 'border-rose-400 bg-rose-50 text-rose-600'
                      : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                  }`}
                >
                  Álbum digital
                </button>
              </div>
              {form.instagram_mode === 'instagram' ? (
                <input type="text" value={form.hashtag} onChange={e => set('hashtag', e.target.value)} className={input} placeholder="#XVValeria" />
              ) : (
                <p className="text-xs text-gray-400">Los invitados verán un QR para subir fotos y videos. Revisa la pestaña &quot;Álbum digital&quot; para verlos.</p>
              )}
            </Field>
          </div>
          <Field title="Frase de confirmación">
            <textarea value={form.confirmation_phrase} onChange={e => set('confirmation_phrase', e.target.value)} className={input} rows={2} placeholder="Llena el formulario y no olvides dar clic en el botón de confirmación." />
          </Field>
          <Field title="Fecha resaltada en confirmación">
            <input type="date" value={form.confirmation_highlight_date} onChange={e => set('confirmation_highlight_date', e.target.value)} className={input} />
          </Field>
          {(form.template === 'zafiro' || form.template === 'magical') && (
            <Field title="Información importante">
              <textarea value={form.important_info_text} onChange={e => set('important_info_text', e.target.value)} className={input} rows={2} placeholder="Texto para la sección 'Información Importante' (déjalo vacío para ocultarla)" />
            </Field>
          )}
        </div>
      )}

      {/* Tab 2: Familia */}
      {activeTab === 2 && (
        <div className="space-y-6">
          <SectionCard title="Títulos de sección" description="Personaliza los encabezados (dejar vacío = valor por defecto)">
            <div className="space-y-4">
              <Field title={esBoda ? 'Título padres de la novia' : 'Título sección Padres'}>
                <input value={form.parents_title} onChange={e => set('parents_title', e.target.value)} className={input} placeholder={esBoda ? 'Padres de la novia' : 'Mis Padres'} />
              </Field>
              {esBoda && (
                <Field title="Título padres del novio">
                  <input value={form.boda_padres_novio_title} onChange={e => set('boda_padres_novio_title', e.target.value)} className={input} placeholder="Padres del novio" />
                </Field>
              )}
              {form.template === 'bodasobre' && (
                <Field title="Frase de las familias">
                  <textarea value={form.boda_familia_frase} onChange={e => set('boda_familia_frase', e.target.value)} className={input} rows={2} placeholder="Las personas que nos guiaron a este momento de nuestras vidas" />
                </Field>
              )}
              <Field title="Título sección Padrinos">
                <input value={form.padrinos_title} onChange={e => set('padrinos_title', e.target.value)} className={input} placeholder="Mis Padrinos" />
              </Field>
            </div>
          </SectionCard>

          <SectionCard title={esBoda ? 'Padres de la novia' : 'Padres'} description="Nombres que aparecerán en la invitación">
            <div className="space-y-3">
              {form.parent_names.map((name, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <input type="text" value={name} onChange={e => setArrayItem('parent_names', i, e.target.value)} className={input} placeholder={i === 0 ? 'Nombre del padre' : 'Nombre de la madre'} />
                  <button type="button" onClick={() => removeArrayItem('parent_names', i)} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>
                </div>
              ))}
              <button type="button" onClick={() => addArrayItem('parent_names')} className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center gap-2 mt-1">
                <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-xs">+</span>
                Agregar padre/madre
              </button>
              {fotoFamilia('boda_familia_foto_novia')}
            </div>
          </SectionCard>

          {esBoda && (
            <SectionCard title="Padres del novio" description="Nombres que aparecerán en la invitación">
              <div className="space-y-3">
                {form.boda_padres_novio.map((name, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <input type="text" value={name} onChange={e => setArrayItem('boda_padres_novio', i, e.target.value)} className={input} placeholder={i === 0 ? 'Nombre del padre' : 'Nombre de la madre'} />
                    <button type="button" onClick={() => removeArrayItem('boda_padres_novio', i)} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors">×</button>
                  </div>
                ))}
                <button type="button" onClick={() => addArrayItem('boda_padres_novio')} className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center gap-2 mt-1">
                  <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-xs">+</span>
                  Agregar padre/madre
                </button>
                {fotoFamilia('boda_familia_foto_novio')}
              </div>
            </SectionCard>
          )}

          <SectionCard title="Padrinos" description="Lista de padrinos y madrinas">
            <div className="space-y-3">
              {form.padrinos.map((name, i) => (
                <div key={i} className="flex gap-3 items-center">
                  <input type="text" value={name} onChange={e => setArrayItem('padrinos', i, e.target.value)} className={input} placeholder={`Padrino ${i + 1} — Ej. Padrino de Corona`} />
                  <button type="button" onClick={() => removeArrayItem('padrinos', i)} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>
                </div>
              ))}
              <button type="button" onClick={() => addArrayItem('padrinos')} className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center gap-2 mt-1">
                <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-xs">+</span>
                Agregar padrino/madrina
              </button>
              {fotoFamilia('boda_familia_foto_padrinos')}
            </div>
          </SectionCard>
        </div>
      )}

      {/* Tab 3: Ceremonia */}
      {activeTab === 3 && (
        <div className="space-y-6">
          {(form.template === 'magical' || form.template === 'susurro') && (
            <Field title={form.template === 'susurro' ? 'Título (Susurro)' : 'Título (solo Magical)'}>
              <input type="text" value={form.ceremony_title} onChange={e => set('ceremony_title', e.target.value)} className={input} placeholder={form.template === 'susurro' ? 'Ceremonia' : 'La Ceremonia será en:'} maxLength={form.template === 'susurro' ? 30 : 60} />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-5">
            <Field title="Nombre del lugar">
              <textarea rows={2} value={form.ceremony_venue} onChange={e => set('ceremony_venue', e.target.value)} className={input} placeholder="Parroquia de San Juan" />
            </Field>
            <Field title="Hora">
              <input type="text" value={form.ceremony_time} onChange={e => set('ceremony_time', e.target.value)} className={input} placeholder="3:00 PM" />
            </Field>
          </div>
          <Field title="Dirección completa">
            <input type="text" value={form.ceremony_address} onChange={e => set('ceremony_address', e.target.value)} className={input} placeholder="Av. Reforma 123, Col. Centro, CDMX" />
          </Field>
          <Field title="Link de Google Maps">
            <input type="url" value={form.ceremony_map_link} onChange={e => set('ceremony_map_link', e.target.value)} className={input} placeholder="https://maps.google.com/..." />
          </Field>
          <Field title="Foto de la iglesia">
            {project?.id ? (
              <MediaUploader sizeHint="Horizontal · 1200 × 800 px (3:2)" projectId={project.id} bucket="invitation-media" accept="image/*" onUploadComplete={url => set('ceremony_photo_url', url)} label="Subir foto de la iglesia" />
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir imágenes.</p>
            )}
            {form.ceremony_photo_url && (
              <div className="mt-3 relative rounded-xl overflow-hidden border border-gray-100">
                <img src={form.ceremony_photo_url} alt="Iglesia" className="w-full max-h-48 object-cover" />
                <button type="button" onClick={() => set('ceremony_photo_url', '')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-sm flex items-center justify-center hover:bg-black/70">✕</button>
              </div>
            )}
            <input type="url" value={form.ceremony_photo_url} onChange={e => set('ceremony_photo_url', e.target.value)} className={`${input} mt-3`} placeholder="O pega una URL directamente..." />
          </Field>
        </div>
      )}

      {/* Tab 4: Recepción */}
      {activeTab === 4 && (
        <div className="space-y-6">
          {(form.template === 'magical' || form.template === 'susurro') && (
            <Field title={form.template === 'susurro' ? 'Título (Susurro)' : 'Título (solo Magical)'}>
              <input type="text" value={form.reception_title} onChange={e => set('reception_title', e.target.value)} className={input} placeholder={form.template === 'susurro' ? 'Recepción' : 'La Recepción será en:'} maxLength={form.template === 'susurro' ? 30 : 60} />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-5">
            <Field title="Nombre del salón">
              <textarea rows={2} value={form.reception_venue} onChange={e => set('reception_venue', e.target.value)} className={input} placeholder="Salón Imperial" />
            </Field>
            <Field title="Hora">
              <input type="text" value={form.reception_time} onChange={e => set('reception_time', e.target.value)} className={input} placeholder="5:00 PM" />
            </Field>
          </div>
          <Field title="Dirección completa">
            <input type="text" value={form.reception_address} onChange={e => set('reception_address', e.target.value)} className={input} placeholder="Calle Flores 456, Col. Jardines, CDMX" />
          </Field>
          <Field title="Link de Google Maps">
            <input type="url" value={form.reception_map_link} onChange={e => set('reception_map_link', e.target.value)} className={input} placeholder="https://maps.google.com/..." />
          </Field>
          <Field title="Foto del salón">
            {project?.id ? (
              <MediaUploader sizeHint="Horizontal · 1200 × 800 px (3:2)" projectId={project.id} bucket="invitation-media" accept="image/*" onUploadComplete={url => set('reception_photo_url', url)} label="Subir foto del salón" />
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir imágenes.</p>
            )}
            {form.reception_photo_url && (
              <div className="mt-3 relative rounded-xl overflow-hidden border border-gray-100">
                <img src={form.reception_photo_url} alt="Salón" className="w-full max-h-48 object-cover" />
                <button type="button" onClick={() => set('reception_photo_url', '')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-sm flex items-center justify-center hover:bg-black/70">✕</button>
              </div>
            )}
            <input type="url" value={form.reception_photo_url} onChange={e => set('reception_photo_url', e.target.value)} className={`${input} mt-3`} placeholder="O pega una URL directamente..." />
          </Field>

          {esBoda && (
            <SectionCard title="Hospedaje recomendado" description="Hoteles o posadas cercanas para los invitados. Cada uno con foto, ubicación, sitio web y teléfono.">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-5">
                  <Field title="Título de la sección">
                    <input type="text" value={form.boda_hospedaje_title} onChange={e => set('boda_hospedaje_title', e.target.value)} className={input} placeholder="Hospedaje" />
                  </Field>
                  <Field title="Texto de apoyo">
                    <input type="text" value={form.boda_hospedaje_text} onChange={e => set('boda_hospedaje_text', e.target.value)} className={input} placeholder="Te sugerimos estos lugares cercanos…" />
                  </Field>
                </div>
                {form.boda_hospedajes.map((h, i) => {
                  const actualiza = (campo: keyof typeof h, valor: string) => {
                    const lista = [...form.boda_hospedajes]
                    lista[i] = { ...lista[i], [campo]: valor }
                    set('boda_hospedajes', lista)
                  }
                  return (
                    <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-gray-800">Lugar {i + 1}</p>
                        <button type="button" onClick={() => set('boda_hospedajes', form.boda_hospedajes.filter((_, idx) => idx !== i))} className="text-sm text-red-400 hover:text-red-500">Quitar</button>
                      </div>
                      <input type="text" value={h.nombre} onChange={e => actualiza('nombre', e.target.value)} className={input} placeholder="Nombre del hotel *" />
                      <input type="url" value={h.mapsUrl} onChange={e => actualiza('mapsUrl', e.target.value)} className={input} placeholder="Link de Google Maps" />
                      <input type="url" value={h.sitioWeb} onChange={e => actualiza('sitioWeb', e.target.value)} className={input} placeholder="Sitio web (https://...)" />
                      <input type="tel" value={h.telefono} onChange={e => actualiza('telefono', e.target.value)} className={input} placeholder="Teléfono" />
                      <input type="text" value={h.nota} onChange={e => actualiza('nota', e.target.value)} className={input} placeholder="Nota opcional (ej. tarifa especial, código de la boda)" />
                      <input type="url" value={h.fotoUrl} onChange={e => actualiza('fotoUrl', e.target.value)} className={input} placeholder="Foto (URL)" />
                      {project?.id ? (
                        <MediaUploader
                          sizeHint="Horizontal · 1200 × 750 px (16:10)"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => actualiza('fotoUrl', url)}
                          label="Subir foto del hospedaje"
                        />
                      ) : (
                        <p className="text-xs text-gray-400">Guarda el proyecto primero para subir fotos.</p>
                      )}
                    </div>
                  )
                })}
                <button
                  type="button"
                  onClick={() => set('boda_hospedajes', [...form.boda_hospedajes, { nombre: '', fotoUrl: '', mapsUrl: '', sitioWeb: '', telefono: '', nota: '' }])}
                  className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-xs">+</span>
                  Agregar lugar de hospedaje
                </button>
              </div>
            </SectionCard>
          )}
        </div>
      )}

      {/* Tab 5: Itinerario */}
      {activeTab === 5 && (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Define el programa del evento. El ícono puede ser un emoji, URL de imagen, o ruta de archivo.</p>
          {form.itinerary.map((item, i) => (
            <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-500 uppercase tracking-wide">Paso {i + 1}</span>
                <button
                  type="button"
                  onClick={() => setForm(prev => ({ ...prev, itinerary: prev.itinerary.filter((_, idx) => idx !== i) }))}
                  className="text-sm text-red-400 hover:text-red-600 transition-colors font-medium"
                >
                  Eliminar
                </button>
              </div>
              <div className="grid grid-cols-[120px_1fr] gap-3">
                <input type="text" value={item.time} onChange={e => setItineraryItem(i, 'time', e.target.value)} className={input} placeholder="3:00 PM" />
                <input type="text" value={item.description} onChange={e => setItineraryItem(i, 'description', e.target.value)} className={input} placeholder="Descripción del evento" />
              </div>
              <div className="flex gap-3 items-center">
                {item.icon && item.icon.length <= 4 ? (
                  <span className="w-12 h-12 rounded-xl border border-gray-200 bg-white flex items-center justify-center text-2xl shrink-0">{item.icon}</span>
                ) : item.icon?.startsWith('http') || item.icon?.startsWith('/') ? (
                  <img src={item.icon} alt="" className="w-12 h-12 rounded-xl border border-gray-200 object-contain bg-white shrink-0" />
                ) : null}
                <input type="text" value={item.icon} onChange={e => setItineraryItem(i, 'icon', e.target.value)} className={input} placeholder="⛪ Emoji o URL del ícono" />
              </div>
              {project?.id ? (
                <MediaUploader sizeHint="Cuadrada · 400 × 400 px, PNG con transparencia" projectId={project.id} bucket="invitation-media" onUploadComplete={url => setItineraryItem(i, 'icon', url)} label="Subir ícono personalizado" />
              ) : (
                <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir un ícono.</p>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setForm(prev => ({ ...prev, itinerary: [...prev.itinerary, { time: '', description: '', icon: '' }] }))}
            className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-rose-300 hover:text-rose-400 transition-all font-medium"
          >
            + Agregar paso al itinerario
          </button>
        </div>
      )}

      {/* Tab 6: Estilo */}
      {activeTab === 6 && (
        <div className="space-y-6">
          {form.template === 'zafiro' && (
            <SectionCard title="Flores de las esquinas">
              <Toggle checked={form.show_esquinas} onChange={v => set('show_esquinas', v)} label="Mostrar flores en las esquinas" />
              {form.show_esquinas && (
                <>
                  <p className="text-xs text-gray-400 mt-2 mb-2">Opcional — si no subes una imagen, se usan las flores originales.</p>
                  {([
                    { key: 'esmeralda_decorativo1_url' as const, title: 'Imagen de la esquina superior', label: 'Subir imagen superior', hint: 'Horizontal · PNG con transparencia (se ajusta al ancho de la pantalla)' },
                    { key: 'esmeralda_decorativo2_url' as const, title: 'Imagen de la esquina inferior', label: 'Subir imagen inferior', hint: 'Horizontal · PNG con transparencia (se ajusta al ancho de la pantalla)' },
                  ]).map(({ key, title, label, hint }) => (
                    <Field key={key} title={title}>
                      <input
                        type="url"
                        value={form[key]}
                        onChange={e => set(key, e.target.value)}
                        className={input}
                        placeholder="https://..."
                      />
                      {project?.id ? (
                        <MediaUploader
                          sizeHint={hint}
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => set(key, url)}
                          label={label}
                        />
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                      )}
                    </Field>
                  ))}
                </>
              )}
            </SectionCard>
          )}

          <SectionCard title="Foto de portada" description="Imagen principal que aparece al abrir la invitación">
            {project?.id ? (
              <MediaUploader sizeHint={form.template === 'esmeralda' || form.template === 'esmeralda-especial' ? 'Cuadrada · 1000 × 1000 px (se recorta en círculo, deja el rostro al centro)' : 'Vertical · 1080 × 1350 px (4:5)'} projectId={project.id} bucket="invitation-media" accept="image/*" onUploadComplete={url => set('hero_photo_url', url)} label="Subir foto de portada" />
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir imágenes.</p>
            )}
            {form.hero_photo_url && (
              <div className="relative rounded-xl overflow-hidden border border-gray-100">
                <img src={form.hero_photo_url} alt="Portada" className="w-full max-h-56 object-cover" />
                <button type="button" onClick={() => set('hero_photo_url', '')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-sm flex items-center justify-center hover:bg-black/70">✕</button>
              </div>
            )}
            <input type="url" value={form.hero_photo_url} onChange={e => set('hero_photo_url', e.target.value)} className={input} placeholder="O pega una URL directamente..." />
          </SectionCard>

          {form.template === 'magical' && (
            <SectionCard title="Fondo de la invitación" description="Opcional: una imagen sobre el color de fondo. El color, los títulos, los textos y los botones se eligen en General › Paleta de color.">
              {project?.id ? (
                <MediaUploader sizeHint="Vertical · 1080 × 1920 px (9:16), cubre toda la pantalla" projectId={project.id} bucket="invitation-media" accept="image/*" onUploadComplete={url => set('especial_background_url', url)} label="Subir imagen de fondo" />
              ) : (
                <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir archivos.</p>
              )}
              {form.especial_background_url && (
                <div className="relative rounded-xl overflow-hidden border border-gray-100">
                  <img src={form.especial_background_url} alt="Fondo" className="w-full max-h-56 object-cover" />
                  <button type="button" onClick={() => set('especial_background_url', '')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-sm flex items-center justify-center hover:bg-black/70">✕</button>
                </div>
              )}
              <input type="url" value={form.especial_background_url} onChange={e => set('especial_background_url', e.target.value)} className={input} placeholder="O pega una URL directamente..." />
              <Field title="Opacidad de la imagen">
                <div className="flex items-center gap-3">
                  <input type="range" min={0} max={100} value={form.especial_bg_opacity} onChange={e => set('especial_bg_opacity', e.target.value)} className="flex-1" />
                  <span className="text-sm text-gray-500 w-12 text-right">{form.especial_bg_opacity}%</span>
                </div>
              </Field>
            </SectionCard>
          )}

          {(form.template === 'sobre' || form.template === 'zafiro' || form.template === 'especial') && (
            <SectionCard title="Foto de cierre" description="Imagen del fondo en la última sección. Si no se define, se reutiliza la última foto del álbum o la foto de portada.">
              {project?.id ? (
                <MediaUploader sizeHint="Vertical · 1080 × 1350 px (4:5). Evita poner el rostro abajo: ahí va el nombre" projectId={project.id} bucket="invitation-media" accept="image/*" onUploadComplete={url => set('sobre_final_photo_url', url)} label="Subir foto de cierre" />
              ) : (
                <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir archivos.</p>
              )}
              {form.sobre_final_photo_url && (
                <div className="relative rounded-xl overflow-hidden border border-gray-100">
                  <img src={form.sobre_final_photo_url} alt="Cierre" className="w-full max-h-56 object-cover" />
                  <button type="button" onClick={() => set('sobre_final_photo_url', '')} className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 text-white text-sm flex items-center justify-center hover:bg-black/70">✕</button>
                </div>
              )}
              <input type="url" value={form.sobre_final_photo_url} onChange={e => set('sobre_final_photo_url', e.target.value)} className={input} placeholder="O pega una URL directamente..." />
            </SectionCard>
          )}

          <SectionCard title="Código de vestimenta">
            <Field title="Colores">
              <input type="text" value={form.dress_code_colors} onChange={e => set('dress_code_colors', e.target.value)} className={input} placeholder="Rosa pastel, blanco y dorado" />
            </Field>
            <Field title="Notas adicionales">
              <textarea value={form.dress_code_notes} onChange={e => set('dress_code_notes', e.target.value)} className={input} rows={3} placeholder="Preferiblemente ropa formal, evitar color negro..." />
            </Field>
          </SectionCard>

          <SectionCard title="Paleta de colores (código de vestimenta)">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Mostrar paleta de colores</span>
              <Toggle
                checked={form.show_dress_palette}
                onChange={v => set('show_dress_palette', v)}
                label="Mostrar paleta"
              />
            </div>
            {form.show_dress_palette && (
              <div className="space-y-3 mt-4">
                {form.dress_palette.map((entry, i) => (
                  <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={entry.name}
                        onChange={e => {
                          const updated = [...form.dress_palette]
                          updated[i] = { ...updated[i], name: e.target.value }
                          set('dress_palette', updated)
                        }}
                        className={input}
                        placeholder="Nombre del color"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = form.dress_palette.filter((_, idx) => idx !== i)
                          set('dress_palette', updated)
                        }}
                        className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {entry.colors.map((color, j) => (
                        <div key={j} className="flex items-center gap-1">
                          <input
                            type="color"
                            value={color}
                            onChange={e => {
                              const updated = [...form.dress_palette]
                              const colors = [...updated[i].colors]
                              colors[j] = e.target.value
                              updated[i] = { ...updated[i], colors }
                              set('dress_palette', updated)
                            }}
                            className="w-9 h-9 rounded cursor-pointer border border-gray-200"
                          />
                          {entry.colors.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = [...form.dress_palette]
                                updated[i] = { ...updated[i], colors: updated[i].colors.filter((_, ci) => ci !== j) }
                                set('dress_palette', updated)
                              }}
                              className="text-gray-400 hover:text-red-400 text-xs"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...form.dress_palette]
                          updated[i] = { ...updated[i], colors: [...updated[i].colors, '#ffffff'] }
                          set('dress_palette', updated)
                        }}
                        className="w-9 h-9 rounded border-2 border-dashed border-gray-300 text-gray-400 hover:border-rose-300 hover:text-rose-400 flex items-center justify-center text-sm font-bold transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => set('dress_palette', [...form.dress_palette, { name: '', colors: ['#ffffff'] }])}
                  className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-rose-300 hover:text-rose-400 transition-all font-medium"
                >
                  + Agregar color
                </button>
              </div>
            )}
            <Field title="Imagen de referencia (vestimenta)">
              <input
                type="url"
                value={form.dress_code_image_url}
                onChange={e => set('dress_code_image_url', e.target.value)}
                className={input}
                placeholder="https://..."
              />
              {project?.id ? (
                <MediaUploader
                  projectId={project.id}
                  bucket="invitation-media"
                  accept="image/*"
                  onUploadComplete={url => set('dress_code_image_url', url)}
                  label="Subir imagen de vestimenta"
                />
              ) : (
                <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
              )}
            </Field>
          </SectionCard>
        </div>
      )}

      {/* Tab 7: Media */}
      {activeTab === 7 && (
        <div className="space-y-6">
          {/* Music */}
          <SectionCard title="Música de fondo">
            {project?.id ? (
              <MediaUploader projectId={project.id} bucket="invitation-audio" accept="audio/*" onUploadComplete={url => set('music_url', url)} label="Subir música (MP3)" />
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para poder subir archivos.</p>
            )}
            {form.music_url && <p className="text-sm text-green-600 flex items-center gap-1.5 font-medium">✓ Música cargada</p>}
            <input type="url" value={form.music_url} onChange={e => set('music_url', e.target.value)} className={input} placeholder="O pega la URL del archivo de audio..." />
          </SectionCard>

          {/* Controles flotantes */}
          <SectionCard title="Controles flotantes" description="Botones flotantes en la invitación pública: silenciar música y menú de secciones">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Mostrar controles flotantes</span>
              <Toggle
                checked={form.show_floating_controls}
                onChange={v => set('show_floating_controls', v)}
                label="Mostrar controles"
              />
            </div>
          </SectionCard>

          {/* Gallery — elegance usa campos nombrados, otros templates usan array */}
          {form.template === 'elegance' ? (
            <SectionCard title="Fotos entre secciones" description="Una foto por posición — si está vacía, la sección no aparece en la invitación">
              <div className="space-y-6">
                {([
                  { key: 'elegance_photo_after_hero',       label: 'Foto después del Hero' },
                  { key: 'elegance_photo_after_parents',    label: 'Foto después de Padres y padrinos' },
                  { key: 'elegance_photo_after_locations',  label: 'Foto después de Ubicaciones' },
                  { key: 'elegance_photo_after_gifts',      label: 'Foto después de Regalos' },
                  { key: 'elegance_photo_before_itinerary', label: 'Foto antes del Itinerario' },
                  { key: 'elegance_photo_after_itinerary',  label: 'Foto después del Itinerario' },
                  { key: 'elegance_photo_after_rsvp',       label: 'Foto después del RSVP' },
                ] as const).map(({ key, label }) => {
                  const url = form[key] as string
                  return (
                    <div key={key} className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <p className="text-sm font-semibold text-gray-800">{label}</p>
                      {project?.id && (
                        <MediaUploader sizeHint="Vertical · 1080 × 1350 px (4:5)"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={u => set(key, u)}
                          label={`Subir ${label.toLowerCase()}`}
                        />
                      )}
                      <div className="flex gap-3 items-center">
                        {url ? (
                          <img src={url} alt="" className="w-12 h-12 object-cover rounded-xl border border-gray-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-gray-200 shrink-0 flex items-center justify-center text-gray-300 text-xs">sin foto</div>
                        )}
                        <input type="url" value={url} onChange={e => set(key, e.target.value)} className={input} placeholder="URL de imagen" />
                        {url && <button type="button" onClick={() => set(key, '')} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          ) : (
            <SectionCard title="Galería de fotos" description="Fotos del carrusel que aparecen en la sección Momentos">
              <div className="space-y-6">
                {form.photos.map((url, i) => (
                  <div key={i} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => insertArrayItem('photos', i)}
                      className="w-full text-xs text-gray-300 hover:text-rose-500 font-medium flex items-center gap-2 transition-colors"
                    >
                      <span className="flex-1 border-t border-dashed border-gray-200" />
                      + Insertar aquí
                      <span className="flex-1 border-t border-dashed border-gray-200" />
                    </button>
                    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Foto {i + 1}</p>
                        <p className="text-xs text-gray-400 mt-0.5">Posición {i + 1} en la sección Momentos</p>
                      </div>
                      {project?.id && (
                        <MediaUploader sizeHint="Vertical · 1080 × 1350 px, u horizontal · 1600 × 1067 px (3:2)"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => setArrayItem('photos', i, url)}
                          label={`Subir foto ${i + 1}`}
                        />
                      )}
                      <div className="flex gap-3 items-center">
                        {url ? (
                          <img src={url} alt="" className="w-12 h-12 object-cover rounded-xl border border-gray-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-gray-200 shrink-0 flex items-center justify-center text-gray-300 text-sm">{i + 1}</div>
                        )}
                        <input type="url" value={url} onChange={e => setArrayItem('photos', i, e.target.value)} className={input} placeholder="URL de imagen" />
                        <button type="button" onClick={() => removeArrayItem('photos', i)} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => addArrayItem('photos')} className="text-sm text-rose-500 hover:text-rose-600 font-medium flex items-center gap-2 mt-1">
                  <span className="w-5 h-5 rounded-full bg-rose-100 flex items-center justify-center text-xs">+</span>
                  Agregar posición
                </button>
              </div>
            </SectionCard>
          )}

          {/* Toggle álbum — solo elegance */}
          {form.template === 'elegance' && (
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-gray-800">Álbum de fotos (grid)</p>
                  <p className="text-sm text-gray-400 mt-0.5">Sección con crossfade de fotos retrato y horizontal</p>
                </div>
                <Toggle checked={form.elegance_show_album} onChange={v => set('elegance_show_album', v)} label="Mostrar álbum" />
              </div>
            </div>
          )}

          {/* Grid retrato — solo elegance */}
          {form.template === 'elegance' && form.elegance_show_album && (
            <SectionCard title="Grid — Sección retrato (3:4)" description="4 fotos en crossfade, formato vertical">
              <div className="space-y-6">
                {Array.from({ length: 4 }, (_, i) => {
                  const url = form.elegance_grid_retrato[i] ?? ''
                  return (
                    <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Foto {i + 1} — Retrato</p>
                        <p className="text-xs text-gray-400 mt-0.5">Ciclo {i + 1} de 4 en la sección vertical</p>
                      </div>
                      {project?.id && (
                        <MediaUploader sizeHint="Vertical · 1080 × 1440 px (3:4)"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={u => setForm(prev => { const g = [...prev.elegance_grid_retrato]; g[i] = u; return { ...prev, elegance_grid_retrato: g } })}
                          label={`Subir foto retrato ${i + 1}`}
                        />
                      )}
                      <div className="flex gap-3 items-center">
                        {url ? (
                          <img src={url} alt="" className="w-12 h-12 object-cover rounded-xl border border-gray-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-gray-200 shrink-0 flex items-center justify-center text-gray-300 text-sm">{i + 1}</div>
                        )}
                        <input type="url" value={url} onChange={e => setForm(prev => { const g = [...prev.elegance_grid_retrato]; g[i] = e.target.value; return { ...prev, elegance_grid_retrato: g } })} className={input} placeholder="URL de imagen" />
                        {url && <button type="button" onClick={() => setForm(prev => { const g = [...prev.elegance_grid_retrato]; g[i] = ''; return { ...prev, elegance_grid_retrato: g } })} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          )}

          {/* Grid horizontal — solo elegance */}
          {form.template === 'elegance' && form.elegance_show_album && (
            <SectionCard title="Grid — Sección horizontal (16:9)" description="4 fotos en crossfade, formato panorámico">
              <div className="space-y-6">
                {Array.from({ length: 4 }, (_, i) => {
                  const url = form.elegance_grid_horizontal[i] ?? ''
                  return (
                    <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-gray-800">Foto {i + 1} — Horizontal</p>
                        <p className="text-xs text-gray-400 mt-0.5">Ciclo {i + 1} de 4 en la sección panorámica</p>
                      </div>
                      {project?.id && (
                        <MediaUploader sizeHint="Horizontal · 1600 × 900 px (16:9)"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={u => setForm(prev => { const g = [...prev.elegance_grid_horizontal]; g[i] = u; return { ...prev, elegance_grid_horizontal: g } })}
                          label={`Subir foto horizontal ${i + 1}`}
                        />
                      )}
                      <div className="flex gap-3 items-center">
                        {url ? (
                          <img src={url} alt="" className="w-12 h-12 object-cover rounded-xl border border-gray-200 shrink-0" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl border-2 border-dashed border-gray-200 shrink-0 flex items-center justify-center text-gray-300 text-sm">{i + 1}</div>
                        )}
                        <input type="url" value={url} onChange={e => setForm(prev => { const g = [...prev.elegance_grid_horizontal]; g[i] = e.target.value; return { ...prev, elegance_grid_horizontal: g } })} className={input} placeholder="URL de imagen" />
                        {url && <button type="button" onClick={() => setForm(prev => { const g = [...prev.elegance_grid_horizontal]; g[i] = ''; return { ...prev, elegance_grid_horizontal: g } })} className="w-10 h-10 rounded-xl border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0">✕</button>}
                      </div>
                    </div>
                  )
                })}
              </div>
            </SectionCard>
          )}

          {/* Feature toggles */}
          <div className="space-y-4">
            {/* Video */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-gray-800">Sección de video</p>
                  <p className="text-sm text-gray-400 mt-0.5">YouTube o video subido</p>
                </div>
                <Toggle checked={form.show_video} onChange={v => set('show_video', v)} label="Mostrar video" />
              </div>
              {form.show_video && (
                <div className="px-5 pb-5 space-y-4 border-t border-gray-100 pt-4">
                  <Field title="ID de YouTube">
                    <input type="text" value={form.video_youtube_id} onChange={e => set('video_youtube_id', e.target.value)} className={input} placeholder="Ej. dQw4w9WgXcQ" />
                    <p className="text-xs text-gray-400 mt-1.5">Copia solo el ID de: youtube.com/watch?v=<strong>ESTE_ID</strong></p>
                  </Field>
                  <Field title="O subir video MP4">
                    {project?.id ? (
                      <MediaUploader projectId={project.id} bucket="invitation-media" accept="video/*" onUploadComplete={url => set('video_url', url)} label="Subir video (MP4)" />
                    ) : (
                      <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero.</p>
                    )}
                    {form.video_url && <p className="text-sm text-green-600 font-medium mt-1.5">✓ Video cargado</p>}
                    <input type="url" value={form.video_url} onChange={e => set('video_url', e.target.value)} className={`${input} mt-3`} placeholder="O pega la URL del video..." />
                  </Field>
                </div>
              )}
            </div>

            {/* Buzón de deseos */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-gray-800">Buzón de deseos</p>
                  <p className="text-sm text-gray-400 mt-0.5">Se envía por WhatsApp al teléfono principal; si no hay, a los adicionales (si hay varios, el invitado elige)</p>
                </div>
                <Toggle checked={form.show_buzon} onChange={v => set('show_buzon', v)} label="Mostrar buzón de deseos" />
              </div>
            </div>

            {/* Lluvia de sobres */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-gray-800">Lluvia de sobres</p>
                  <p className="text-sm text-gray-400 mt-0.5">Sección para regalos en efectivo</p>
                </div>
                <Toggle checked={form.show_lluvia_sobres} onChange={v => set('show_lluvia_sobres', v)} label="Mostrar lluvia de sobres" />
              </div>
              {form.show_lluvia_sobres && (
                <div className="px-5 pb-5 border-t border-gray-100 pt-4">
                  <Field title="Texto personalizado">
                    <textarea value={form.lluvia_sobres_text} onChange={e => set('lluvia_sobres_text', e.target.value)} className={input} rows={3} placeholder="Si prefieres obsequiarme un sobre, será recibido con el mismo amor..." />
                  </Field>
                </div>
              )}
            </div>

            {/* Datos bancarios */}
            <div className="rounded-xl border border-gray-100 bg-gray-50/50 overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4">
                <div>
                  <p className="text-base font-semibold text-gray-800">Datos bancarios</p>
                  <p className="text-sm text-gray-400 mt-0.5">CLABE para transferencias</p>
                </div>
                <Toggle checked={form.show_datos_bancarios} onChange={v => set('show_datos_bancarios', v)} label="Mostrar datos bancarios" />
              </div>
              {form.show_datos_bancarios && (
                <div className="px-5 pb-5 space-y-4 border-t border-gray-100 pt-4">
                  <Field title="Tipo de cuenta">
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-medium ${form.bank_account_type === 'clabe' ? 'text-gray-800' : 'text-gray-400'}`}>CLABE</span>
                      <Toggle
                        checked={form.bank_account_type === 'tarjeta'}
                        onChange={v => set('bank_account_type', v ? 'tarjeta' : 'clabe')}
                        label="Tipo de cuenta bancaria"
                      />
                      <span className={`text-sm font-medium ${form.bank_account_type === 'tarjeta' ? 'text-gray-800' : 'text-gray-400'}`}>TARJETA</span>
                    </div>
                  </Field>
                  <div className="grid grid-cols-2 gap-4">
                    <Field title="Beneficiario">
                      <input type="text" value={form.bank_beneficiary} onChange={e => set('bank_beneficiary', e.target.value)} className={input} placeholder="María García López" />
                    </Field>
                    <Field title={form.bank_account_type === 'tarjeta' ? 'Número de tarjeta (16 dígitos)' : 'CLABE (18 dígitos)'}>
                      <input type="text" value={form.bank_account} onChange={e => set('bank_account', e.target.value)} className={input} placeholder={form.bank_account_type === 'tarjeta' ? '0000000000000000' : '000000000000000000'} maxLength={form.bank_account_type === 'tarjeta' ? 16 : 18} />
                    </Field>
                  </div>
                  <Field title="Texto personalizado">
                    <textarea value={form.datos_bancarios_text} onChange={e => set('datos_bancarios_text', e.target.value)} className={input} rows={3} placeholder="Si deseas hacerme un regalo monetario..." />
                  </Field>
                </div>
              )}
            </div>

            {/* Itinerario toggle */}
            <div className="flex items-center justify-between px-5 py-4 rounded-xl border border-gray-100 bg-gray-50/50">
              <div>
                <p className="text-base font-semibold text-gray-800">Programa del evento</p>
                <p className="text-sm text-gray-400 mt-0.5">Muestra el itinerario en la invitación</p>
              </div>
              <Toggle checked={form.show_itinerary} onChange={v => set('show_itinerary', v)} label="Mostrar itinerario" />
            </div>
          </div>

          {/* Mesa de regalos */}
          <SectionCard title="Mesa de regalos">
            <Field title="Tienda">
              <div className="flex flex-wrap gap-3">
                {([
                  { id: 'liverpool', label: 'Liverpool',        logo: '/images/elegance/liverpool.png' },
                  { id: 'amazon',    label: 'Amazon',           logo: '/images/elegance/amazon.svg'    },
                  { id: 'palacio',   label: 'Palacio de Hierro', logo: '/images/elegance/palacio.svg'  },
                  { id: 'sears',     label: 'Sears',            logo: '/images/elegance/sears.svg'    },
                  { id: 'generic',   label: 'Genérico',         logo: '/images/elegance/mesa_regalos.png' },
                ] as const).map(store => (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => set('gift_store', store.id)}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all"
                    style={{ borderColor: form.gift_store === store.id ? '#f43f5e' : '#e5e7eb', background: form.gift_store === store.id ? '#fff1f3' : 'white', minWidth: 90 }}
                  >
                    <img src={store.logo} alt={store.label} style={{ height: 36, objectFit: 'contain' }} />
                    <span className="text-xs text-gray-600 text-center leading-tight">{store.label}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field title={`Link de ${form.gift_store === 'liverpool' ? 'Liverpool' : form.gift_store === 'amazon' ? 'Amazon' : form.gift_store === 'palacio' ? 'Palacio de Hierro' : form.gift_store === 'sears' ? 'Sears' : 'Mesa de Regalos'}`}>
              <input type="url" value={form.liverpool_link} onChange={e => set('liverpool_link', e.target.value)} className={input} placeholder="https://..." />
            </Field>
            <Field title="Texto (opcional)">
              <textarea value={form.mesa_regalos_text} onChange={e => set('mesa_regalos_text', e.target.value)} className={input} rows={2} placeholder="Tu presencia ilumina nuestro evento. Si deseas regalarme algo, te comparto las siguientes opciones:" />
            </Field>
          </SectionCard>
        </div>
      )}

      {/* Tab 8: Especial */}
      {activeTab === 8 && (form.template === 'especial' || form.template === 'esmeralda-especial' || esBoda) && (
        <div className="space-y-6">
          <SectionCard title="Fondo y decoraciones">
            <Field title="Imagen de fondo personalizada">
              {esBoda && (
                <p className="text-xs text-gray-400 mb-2">Opcional — si no subes una, Boda Silueta usa un papel blanco rugoso a plena opacidad.</p>
              )}
              <input
                type="url"
                value={form.especial_background_url}
                onChange={e => set('especial_background_url', e.target.value)}
                className={input}
                placeholder="https://..."
              />
              {project?.id ? (
                <MediaUploader sizeHint="Vertical · 1080 × 1920 px (9:16), cubre toda la pantalla"
                  projectId={project.id}
                  bucket="invitation-media"
                  accept="image/*"
                  onUploadComplete={url => set('especial_background_url', url)}
                  label="Subir imagen de fondo"
                />
              ) : (
                <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
              )}
            </Field>
            <Field title="Opacidad del fondo">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={form.especial_bg_opacity}
                  onChange={e => set('especial_bg_opacity', e.target.value)}
                  className="flex-1"
                />
                <span className="text-sm text-gray-500 w-12 text-right">{form.especial_bg_opacity}%</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Solo afecta el fondo — las fotos y textos de la invitación siempre se ven al 100%.</p>
            </Field>
            {form.template === 'especial' && (
              <Field title="Decoraciones">
                <div className="flex gap-2 flex-wrap">
                  {(['flores', 'mariposas', 'estrellas', 'personalizado'] as const).map(style => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => set('especial_decoration_style', style)}
                      className={`flex-1 min-w-[100px] py-3 rounded-xl border-2 text-sm font-medium capitalize transition-all ${
                        form.especial_decoration_style === style
                          ? 'border-rose-400 bg-rose-50 text-rose-600'
                          : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
                {form.especial_decoration_style === 'personalizado' && (
                  <div className="mt-3 space-y-2">
                    <input
                      type="url"
                      value={form.especial_decoration_url}
                      onChange={e => set('especial_decoration_url', e.target.value)}
                      className={input}
                      placeholder="https://... (imagen de decoración)"
                    />
                    {project?.id ? (
                      <MediaUploader sizeHint="PNG con transparencia · 600 × 600 px"
                        projectId={project.id}
                        bucket="invitation-media"
                        accept="image/*"
                        onUploadComplete={url => set('especial_decoration_url', url)}
                        label="Subir imagen de decoración"
                      />
                    ) : (
                      <p className="text-xs text-gray-400">Guarda el proyecto primero para subir archivos.</p>
                    )}
                  </div>
                )}
              </Field>
            )}
            {form.template === 'especial' && (
              <Field title="Sello personalizado">
                <input
                  type="url"
                  value={form.especial_seal_url}
                  onChange={e => set('especial_seal_url', e.target.value)}
                  className={input}
                  placeholder="https://..."
                />
                {project?.id ? (
                  <MediaUploader sizeHint="Cuadrada · 600 × 600 px, PNG con transparencia"
                    projectId={project.id}
                    bucket="invitation-media"
                    accept="image/*"
                    onUploadComplete={url => set('especial_seal_url', url)}
                    label="Subir sello"
                  />
                ) : (
                  <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                )}
              </Field>
            )}
            {!esBoda && (
            <Field title={form.template === 'esmeralda-especial' ? 'Sobre personalizado (imagen)' : 'Sobre derecho (imagen)'}>
              <input
                type="url"
                value={form.especial_envelope_right_url}
                onChange={e => set('especial_envelope_right_url', e.target.value)}
                className={input}
                placeholder="https://..."
              />
              {project?.id ? (
                <MediaUploader sizeHint={form.template === 'esmeralda-especial' ? 'Vertical · 1080 × 1920 px (9:16), se parte en dos al abrirse' : 'PNG · 1000 px de alto'}
                  projectId={project.id}
                  bucket="invitation-media"
                  accept="image/*"
                  onUploadComplete={url => set('especial_envelope_right_url', url)}
                  label={form.template === 'esmeralda-especial' ? 'Subir imagen del sobre' : 'Subir sobre derecho'}
                />
              ) : (
                <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
              )}
            </Field>
            )}
            {form.template === 'especial' && (
              <Field title="Sobre izquierdo (imagen)">
                <input
                  type="url"
                  value={form.especial_envelope_left_url}
                  onChange={e => set('especial_envelope_left_url', e.target.value)}
                  className={input}
                  placeholder="https://..."
                />
                {project?.id ? (
                  <MediaUploader sizeHint="PNG · 1000 px de alto"
                    projectId={project.id}
                    bucket="invitation-media"
                    accept="image/*"
                    onUploadComplete={url => set('especial_envelope_left_url', url)}
                    label="Subir sobre izquierdo"
                  />
                ) : (
                  <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                )}
              </Field>
            )}
            {form.template === 'especial' && (
              <Field title="Color del sello">
                <div className="flex flex-wrap gap-2 items-center">
                  <button
                    type="button"
                    onClick={() => set('especial_seal_filter', '')}
                    className={`px-3 py-1.5 rounded-lg text-sm border-2 transition-all ${form.especial_seal_filter === '' ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
                  >
                    Del tema
                  </button>
                  <button
                    type="button"
                    onClick={() => set('especial_seal_filter', 'none')}
                    className={`px-3 py-1.5 rounded-lg text-sm border-2 transition-all ${form.especial_seal_filter === 'none' ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
                  >
                    Sin filtro
                  </button>
                  {ESPECIAL_THEMES.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      title={t.label}
                      onClick={() => set('especial_seal_filter', t.filterValue)}
                      style={{
                        width: 26, height: 26, borderRadius: '50%',
                        background: t.primary,
                        border: form.especial_seal_filter === t.filterValue ? '3px solid #f43f5e' : '2px solid #e5e7eb',
                        flexShrink: 0,
                      }}
                    />
                  ))}
                  <input
                    type="color"
                    title="Color personalizado"
                    className="w-8 h-8 rounded cursor-pointer border-2 border-gray-200 p-0.5 bg-white"
                    onChange={e => set('especial_seal_filter', hexToSealFilter(e.target.value))}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Elige el tinte de color del sello. &ldquo;Del tema&rdquo; hereda el color de la invitación.</p>
              </Field>
            )}
            {form.template === 'especial' && (
            <Field title="Posición del sello">
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <label className="text-xs text-gray-400">Eje X</label>
                  <input
                    type="number"
                    value={form.especial_seal_offset_x}
                    onChange={e => set('especial_seal_offset_x', e.target.value)}
                    className={input}
                  />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-gray-400">Eje Y</label>
                  <input
                    type="number"
                    value={form.especial_seal_offset_y}
                    onChange={e => set('especial_seal_offset_y', e.target.value)}
                    className={input}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => { set('especial_seal_offset_x', '0'); set('especial_seal_offset_y', '0') }}
                  className="px-3 py-2.5 rounded-lg text-sm border-2 border-gray-100 bg-white text-gray-500 hover:border-gray-200 transition-all whitespace-nowrap"
                >
                  Centrar
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">Ajusta la posición del sello respecto al centro (0 = posición por defecto).</p>
            </Field>
            )}
          </SectionCard>

          {form.template === 'bodasobre' && (
            <SectionCard title="Frase «Nos casamos» y anillos">
              <Field title="Frase">
                <input
                  type="text"
                  value={form.esmeralda_mis_xv_text}
                  onChange={e => set('esmeralda_mis_xv_text', e.target.value)}
                  className={input}
                  placeholder="¡Nos Casamos!"
                />
                <p className="text-xs text-gray-400 mt-1">Aparece en el sobre y como título al abrirlo. Vacío = «Nos casamos».</p>
              </Field>
              <Field title="Figura de los anillos">
                <div className="flex items-center gap-4 mb-3">
                  <img src={form.boda_anillos_url || '/images/bodasobre/anillos.png'} alt="Anillos" className="w-28 h-24 object-contain rounded-xl border border-gray-100 bg-white p-2" />
                  {form.boda_anillos_url && (
                    <button type="button" onClick={() => set('boda_anillos_url', '')} className="px-3 py-2.5 rounded-lg text-sm border-2 border-gray-100 bg-white text-gray-500 hover:border-gray-200 transition-all">
                      Usar la original
                    </button>
                  )}
                </div>
                <input type="url" value={form.boda_anillos_url} onChange={e => set('boda_anillos_url', e.target.value)} className={input} placeholder="O pega una URL directamente..." />
                {project?.id ? (
                  <MediaUploader sizeHint="Horizontal · 600 × 500 px, PNG con transparencia. Se muestra bajo la foto de portada"
                    projectId={project.id}
                    bucket="invitation-media"
                    accept="image/*"
                    onUploadComplete={url => set('boda_anillos_url', url)}
                    label="Subir figura"
                  />
                ) : (
                  <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                )}
              </Field>
            </SectionCard>
          )}

          {(form.template === 'esmeralda-especial' || esBoda) && (
            <SectionCard title={esBoda ? 'Portada, adornos y pétalos' : 'Elementos decorativos'}>
              {form.template === 'esmeralda-especial' && (
              <>
              <p className="text-xs text-gray-400 -mt-2 mb-2">Opcional — si no subes una imagen, se usa el elemento original de Esmeralda.</p>
              {([
                { key: 'esmeralda_estrella_url' as const,    title: 'Estrella',  label: 'Subir estrella' },
                { key: 'esmeralda_regalo_url' as const,      title: 'Regalo',    label: 'Subir regalo' },
                { key: 'esmeralda_decorativo1_url' as const, title: 'Decorativo 1', label: 'Subir decorativo 1' },
                { key: 'esmeralda_decorativo2_url' as const, title: 'Decorativo 2', label: 'Subir decorativo 2' },
                { key: 'esmeralda_decorativo3_url' as const, title: 'Decorativo 3', label: 'Subir decorativo 3' },
                { key: 'esmeralda_decorativo4_url' as const, title: 'Decorativo 4', label: 'Subir decorativo 4' },
                { key: 'esmeralda_decorativo5_url' as const, title: 'Decorativo 5', label: 'Subir decorativo 5' },
                { key: 'esmeralda_separador_url' as const,   title: 'Separador', label: 'Subir separador' },
                { key: 'esmeralda_banda_url' as const,       title: 'Banda (detrás del nombre)', label: 'Subir banda' },
                { key: 'esmeralda_numero_url' as const,      title: 'Número "15"', label: 'Subir número' },
                { key: 'esmeralda_reloj_url' as const,        title: 'Reloj (cuenta regresiva)', label: 'Subir reloj' },
                { key: 'esmeralda_aro_url' as const,          title: 'Aro (marco de la foto)', label: 'Subir aro' },
                { key: 'esmeralda_aro_gif_url' as const,      title: 'Aro animado (GIF)', label: 'Subir GIF del aro' },
              ]).map(({ key, title, label }) => (
                <Field key={key} title={title}>
                  <input
                    type="url"
                    value={form[key]}
                    onChange={e => set(key, e.target.value)}
                    className={input}
                    placeholder="https://..."
                  />
                  {project?.id ? (
                    <MediaUploader sizeHint="Cuadrada · 600 × 600 px, PNG con transparencia"
                      projectId={project.id}
                      bucket="invitation-media"
                      accept="image/*"
                      onUploadComplete={url => set(key, url)}
                      label={label}
                    />
                  ) : (
                    <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                  )}
                </Field>
              ))}
              </>
              )}
              {form.template !== 'bodasobre' && (
                <Field title={esBoda ? 'Título de la portada' : 'Título "Mis XV"'}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`text-sm font-medium ${form.esmeralda_mis_xv_mode !== 'imagen' ? 'text-gray-800' : 'text-gray-400'}`}>Texto</span>
                    <Toggle
                      checked={form.esmeralda_mis_xv_mode === 'imagen'}
                      onChange={v => set('esmeralda_mis_xv_mode', v ? 'imagen' : 'texto')}
                      label="Usar imagen como título"
                    />
                    <span className={`text-sm font-medium ${form.esmeralda_mis_xv_mode === 'imagen' ? 'text-gray-800' : 'text-gray-400'}`}>Imagen</span>
                  </div>
                  {form.esmeralda_mis_xv_mode === 'imagen' ? (
                    <>
                      <input
                        type="url"
                        value={form.esmeralda_mis_xv_image_url}
                        onChange={e => set('esmeralda_mis_xv_image_url', e.target.value)}
                        className={input}
                        placeholder="https://..."
                      />
                      {project?.id ? (
                        <MediaUploader sizeHint="Horizontal · 1000 × 340 px, PNG con transparencia"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => set('esmeralda_mis_xv_image_url', url)}
                          label="Subir imagen del título"
                        />
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                      )}
                      {form.template === 'esmeralda-especial' && (
                      <p className="text-xs text-gray-400 mt-2">
                        Tamaño recomendado: <b>640 × 270 px</b> (proporción 2.4:1), PNG con fondo transparente.
                        Ocupa el mismo alto que el texto (59 px en celular, 90 px en escritorio); si tu imagen
                        es más ancha o más angosta se ajusta sin deformarse.
                      </p>
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      value={form.esmeralda_mis_xv_text}
                      onChange={e => set('esmeralda_mis_xv_text', e.target.value)}
                      className={input}
                      placeholder={esBoda ? '¡Nos Casamos!' : '¡Mis XV!'}
                    />
                  )}
                </Field>
              )}
              {esBoda && (
                <>
                  {([
                    { key: 'esmeralda_decorativo1_url' as const, title: 'Adorno de esquina superior', label: 'Subir adorno superior', hint: 'Cuadrada · 600 × 600 px, PNG con transparencia (esquina superior izquierda)' },
                    { key: 'esmeralda_decorativo2_url' as const, title: 'Adorno de esquina inferior', label: 'Subir adorno inferior', hint: 'Cuadrada · 600 × 600 px, PNG con transparencia (esquina inferior derecha)' },
                    { key: 'esmeralda_decorativo3_url' as const, title: 'Separador entre secciones', label: 'Subir separador', hint: 'Horizontal · 800 × 160 px, PNG con transparencia' },
                  ]).map(({ key, title, label, hint }) => (
                    <Field key={key} title={title}>
                      <input
                        type="url"
                        value={form[key]}
                        onChange={e => set(key, e.target.value)}
                        className={input}
                        placeholder="https://..."
                      />
                      {project?.id ? (
                        <MediaUploader
                          sizeHint={hint}
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => set(key, url)}
                          label={label}
                        />
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                      )}
                    </Field>
                  ))}
                  <Field title="Pétalos que caen">
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={30}
                        value={form.boda_petalo_cantidad}
                        onChange={e => set('boda_petalo_cantidad', e.target.value)}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-500 w-20 text-right">{Number(form.boda_petalo_cantidad) === 0 ? 'Sin efecto' : `${form.boda_petalo_cantidad} pétalos`}</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1 mb-3">Cantidad de pétalos en pantalla mientras se recorre la invitación (0 lo desactiva).</p>
                    <input
                      type="url"
                      value={form.boda_petalo_url}
                      onChange={e => set('boda_petalo_url', e.target.value)}
                      className={input}
                      placeholder="https://... (opcional: imagen propia en lugar del pétalo rosa)"
                    />
                    {project?.id ? (
                      <MediaUploader
                        sizeHint="Cuadrada · 200 × 200 px, PNG con transparencia (confeti, flores, corazones…)"
                        projectId={project.id}
                        bucket="invitation-media"
                        accept="image/*"
                        onUploadComplete={url => set('boda_petalo_url', url)}
                        label="Subir imagen del pétalo"
                      />
                    ) : (
                      <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                    )}
                  </Field>
                </>
              )}
            </SectionCard>
          )}

          {(form.template === 'esmeralda-especial' || esBoda) && (
            <SectionCard title="Íconos de secciones">
              <p className="text-xs text-gray-400 -mt-2 mb-2">Opcional — el ícono que aparece arriba del título de cada sección. Si no subes nada, se usa el original de Esmeralda.</p>
              {([
                { key: 'esmeralda_icono_vestimenta_url' as const,     title: 'Código de Vestimenta', label: 'Subir ícono' },
                { key: 'esmeralda_icono_sobre_url' as const,          title: 'Lluvia de Sobres',     label: 'Subir ícono' },
                { key: 'esmeralda_icono_datos_bancarios_url' as const, title: 'Datos Bancarios',      label: 'Subir ícono' },
                { key: 'esmeralda_icono_mesa_regalos_url' as const,   title: 'Mesa de Regalos',       label: 'Subir ícono' },
                { key: 'esmeralda_icono_buzon_url' as const,          title: 'Buzón de Deseos',       label: 'Subir ícono' },
                { key: 'esmeralda_icono_instagram_url' as const,      title: 'Hashtag en Instagram',  label: 'Subir ícono' },
                { key: 'esmeralda_icono_tienda_url' as const,         title: 'Logo de la tienda (Mesa de Regalos)', label: 'Subir logo' },
              ]).filter(f => !(esBoda && f.key === 'esmeralda_icono_buzon_url')).map(({ key, title, label }) => (
                <Field key={key} title={title}>
                  <input
                    type="url"
                    value={form[key]}
                    onChange={e => set(key, e.target.value)}
                    className={input}
                    placeholder="https://..."
                  />
                  {project?.id ? (
                    <MediaUploader sizeHint="Cuadrada · 600 × 600 px, PNG con transparencia"
                      projectId={project.id}
                      bucket="invitation-media"
                      accept="image/*"
                      onUploadComplete={url => set(key, url)}
                      label={label}
                    />
                  ) : (
                    <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                  )}
                </Field>
              ))}
            </SectionCard>
          )}

          <SectionCard title="Textos opcionales">
            {(form.template === 'esmeralda-especial' || esBoda) && (
              <Field title="Fuente de los títulos">
                <select
                  value={form.esmeralda_titulo_fuente}
                  onChange={e => set('esmeralda_titulo_fuente', e.target.value)}
                  className={input}
                >
                  {TITULO_FUENTES.map(f => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  Aplica a &ldquo;Mis XV&rdquo;, el nombre de la quinceañera y los títulos de cada sección. Cámbiala y abre la invitación para ver cómo queda.
                </p>
              </Field>
            )}
            <Field title="Texto del banner (nombre del invitado)">
              <input
                type="text"
                value={form.especial_banner_text}
                onChange={e => set('especial_banner_text', e.target.value)}
                className={input}
                placeholder="Nombre de la quinceañera"
              />
            </Field>
            <Field title="Texto de cierre">
              <textarea
                value={form.especial_footer_text}
                onChange={e => set('especial_footer_text', e.target.value)}
                className={input}
                rows={2}
                placeholder="¡Te Esperamos!"
              />
            </Field>
          </SectionCard>

          {(form.template === 'especial' || form.template === 'esmeralda-especial' || esBoda) && (
          <SectionCard title="Mesas de Regalos">
            {(form.template === 'esmeralda-especial' || esBoda) && (
              <p className="text-xs text-gray-400 -mt-2 mb-2">Se muestran junto con la mesa principal del tab General (si la hay): primero esa y después estas.</p>
            )}
            <div className="space-y-4">
              {form.especial_gift_registries.map((reg, i) => (
                <div key={i} className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">Mesa {i + 1}</span>
                    <button
                      type="button"
                      onClick={() => set('especial_gift_registries', form.especial_gift_registries.filter((_, idx) => idx !== i))}
                      className="w-8 h-8 rounded-lg border border-red-200 text-red-400 hover:bg-red-50 flex items-center justify-center text-sm transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {([
                      { id: 'liverpool', label: 'Liverpool',         logo: '/images/elegance/liverpool.png' },
                      { id: 'amazon',    label: 'Amazon',            logo: '/images/elegance/amazon.svg'    },
                      { id: 'palacio',   label: 'Palacio de Hierro', logo: '/images/elegance/palacio.svg'   },
                      { id: 'sears',     label: 'Sears',             logo: '/images/elegance/sears.svg'    },
                      { id: 'generic',   label: 'Genérico',          logo: '/images/elegance/mesa_regalos.png' },
                    ] as const).map(store => (
                      <button
                        key={store.id}
                        type="button"
                        onClick={() => {
                          const updated = [...form.especial_gift_registries]
                          updated[i] = { ...updated[i], giftStore: store.id }
                          set('especial_gift_registries', updated)
                        }}
                        className="flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all"
                        style={{
                          borderColor: reg.giftStore === store.id ? '#f43f5e' : '#e5e7eb',
                          background: reg.giftStore === store.id ? '#fff1f3' : 'white',
                          minWidth: 80,
                        }}
                      >
                        <img src={store.logo} alt={store.label} style={{ height: 32, objectFit: 'contain' }} />
                        <span className="text-xs text-gray-600 text-center leading-tight">{store.label}</span>
                      </button>
                    ))}
                  </div>
                  <input
                    type="url"
                    value={reg.liverpoolLink}
                    onChange={e => {
                      const updated = [...form.especial_gift_registries]
                      updated[i] = { ...updated[i], liverpoolLink: e.target.value }
                      set('especial_gift_registries', updated)
                    }}
                    className={input}
                    placeholder="https://..."
                  />
                  {(form.template === 'esmeralda-especial' || esBoda) && (
                    <div className="pt-2 border-t border-gray-100">
                      <label className="text-xs text-gray-500">Imagen personalizada de esta mesa (opcional — reemplaza el logo de la tienda)</label>
                      <input
                        type="url"
                        value={reg.iconUrl ?? ''}
                        onChange={e => {
                          const updated = [...form.especial_gift_registries]
                          updated[i] = { ...updated[i], iconUrl: e.target.value }
                          set('especial_gift_registries', updated)
                        }}
                        className={input}
                        placeholder="https://..."
                      />
                      {project?.id ? (
                        <MediaUploader sizeHint="Cuadrada · 600 × 600 px, PNG con transparencia"
                          projectId={project.id}
                          bucket="invitation-media"
                          accept="image/*"
                          onUploadComplete={url => {
                            const updated = [...form.especial_gift_registries]
                            updated[i] = { ...updated[i], iconUrl: url }
                            set('especial_gift_registries', updated)
                          }}
                          label="Subir imagen de la mesa"
                        />
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">Guarda el proyecto primero para subir archivos.</p>
                      )}
                    </div>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => set('especial_gift_registries', [...form.especial_gift_registries, { giftStore: 'liverpool', liverpoolLink: '' }])}
                className="w-full py-4 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-rose-300 hover:text-rose-400 transition-all font-medium"
              >
                + Agregar mesa de regalos
              </button>
            </div>
          </SectionCard>
          )}
        </div>
      )}

      {/* Tab 9: Álbum digital */}
      {activeTab === 9 && (
        <div className="space-y-6">
          <SectionCard title="Álbum digital" description="Los invitados escanean un QR y suben fotos/videos directo desde su celular (requiere activar el modo &quot;Álbum digital&quot; en la pestaña Contacto).">
            {project?.id ? (
              <AlbumMediaAdminPanel projectId={project.id} slug={form.slug} />
            ) : (
              <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">Guarda el proyecto primero para activar el álbum digital.</p>
            )}
          </SectionCard>
        </div>
      )}

      {/* ── Módulo Lista de Invitados ── */}
      <SectionCard title="Lista de invitados" description="Activa el portal de administración con PIN para gestionar invitados, envíos por WhatsApp, confirmaciones y boletos PDF.">
        <div className="flex items-center justify-between mb-4">
          <label className="text-sm font-medium text-gray-700">Activar módulo</label>
          <Toggle checked={form.tiene_lista_invitados} onChange={v => set('tiene_lista_invitados', v)} label="" />
        </div>
        {form.tiene_lista_invitados && (
          <Field title="PIN de acceso (4 dígitos)">
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={form.pin_admin}
              onChange={e => set('pin_admin', e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="••••"
              className={input + ' tracking-widest text-center text-lg font-bold'}
            />
            <p className="text-xs text-gray-400 mt-1">Dejar vacío para conservar el PIN actual. Mínimo 4 dígitos numéricos.</p>
          </Field>
        )}
      </SectionCard>

      {/* Error */}
      {error && (
        <div className="mt-6 bg-red-50 border border-red-200 text-red-700 text-base rounded-xl px-4 py-3.5 flex items-center gap-2">
          <span>⚠</span> {error}
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 flex flex-wrap items-center gap-3 pt-6 border-t border-gray-100">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSubmit('draft')}
          className="px-5 py-3 border border-gray-200 text-gray-600 rounded-xl text-base font-medium hover:bg-gray-50 disabled:opacity-50 transition-all"
        >
          Guardar borrador
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleSubmit('published')}
          className={`px-6 py-3 rounded-xl text-base font-medium disabled:opacity-50 transition-all shadow-sm ${
            saved
              ? 'bg-green-500 text-white shadow-green-200'
              : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-200'
          }`}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Guardando...
            </span>
          ) : saved ? '✓ Guardado' : 'Guardar y publicar'}
        </button>
        {project && (
          <a
            href={`/i/${project.slug}`}
            target="_blank"
            rel="noreferrer"
            className="ml-auto px-5 py-3 text-rose-500 border border-rose-200 rounded-xl text-base font-medium hover:bg-rose-50 transition-all"
          >
            Ver invitación ↗
          </a>
        )}
      </div>
    </div>
  )
}
