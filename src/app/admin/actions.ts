'use server'

import { createClient } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth/is-admin'
import { ensureTicketLink } from '@/lib/boletos/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import bcrypt from 'bcryptjs'
import type { Project, TemplateId } from '@/types/invitation'

export interface ProjectFormData {
  slug: string
  template: TemplateId
  status: 'draft' | 'published'
  quinceanera_name: string
  guest_name: string
  event_date: string
  rsvp_phone: string
  hashtag: string
  instagram_mode: string
  show_instagram_album: boolean
  music_url: string
  hero_photo_url: string
  parent_names: string[]
  padrinos: string[]
  ceremony_title: string
  ceremony_venue: string
  ceremony_address: string
  ceremony_time: string
  ceremony_map_link: string
  ceremony_photo_url: string
  reception_title: string
  reception_venue: string
  reception_address: string
  reception_time: string
  reception_map_link: string
  reception_photo_url: string
  itinerary: Array<{ time: string; description: string; icon: string }>
  dress_code_colors: string
  dress_code_notes: string
  photos: string[]
  liverpool_link: string
  bank_account: string
  bank_beneficiary: string
  bank_account_type: string
  gift_store: string
  parents_title: string
  padrinos_title: string
  nickname: string
  color_theme: string
  invitation_text: string
  show_video: boolean
  video_youtube_id: string
  video_url: string
  show_lluvia_sobres: boolean
  show_buzon: boolean
  show_esquinas: boolean
  lluvia_sobres_text: string
  show_datos_bancarios: boolean
  datos_bancarios_text: string
  show_itinerary: boolean
  show_floating_controls: boolean
  confirmation_phrase: string
  confirmation_highlight_date: string
  important_info_text: string
  mesa_regalos_text: string
  especial_background_url: string
  especial_bg_opacity: string
  especial_custom_color: string
  especial_decoration_url: string
  especial_decoration_style: string
  especial_banner_text: string
  especial_footer_text: string
  show_dress_palette: boolean
  dress_palette: Array<{ name: string; colors: string[] }>
  especial_gift_registries: Array<{ giftStore: string; liverpoolLink: string; iconUrl?: string }>
  rsvp_phones: Array<{ phone: string; label: string }>
  rsvp_email: string
  especial_seal_url: string
  especial_seal_filter: string
  especial_seal_offset_x: string
  especial_seal_offset_y: string
  dress_code_image_url: string
  especial_envelope_right_url: string
  especial_envelope_left_url: string
  esmeralda_estrella_url: string
  esmeralda_regalo_url: string
  esmeralda_decorativo1_url: string
  esmeralda_decorativo2_url: string
  esmeralda_decorativo3_url: string
  esmeralda_decorativo4_url: string
  esmeralda_decorativo5_url: string
  esmeralda_separador_url: string
  esmeralda_banda_url: string
  esmeralda_numero_url: string
  esmeralda_mis_xv_text: string
  esmeralda_mis_xv_mode: string
  esmeralda_mis_xv_image_url: string
  esmeralda_titulos_color: string
  esmeralda_titulo_fuente: string
  esmeralda_boton_texto_color: string
  magical_texto_color: string
  magical_fondo_color: string
  magical_boton_color: string
  esmeralda_reloj_url: string
  esmeralda_aro_url: string
  esmeralda_aro_gif_url: string
  esmeralda_icono_vestimenta_url: string
  esmeralda_icono_sobre_url: string
  esmeralda_icono_datos_bancarios_url: string
  esmeralda_icono_mesa_regalos_url: string
  esmeralda_icono_buzon_url: string
  esmeralda_icono_instagram_url: string
  esmeralda_icono_tienda_url: string
  // Módulo Lista de Invitados
  tiene_lista_invitados: boolean
  pin_admin: string  // PIN en texto plano; se hashea en el servidor
  sobre_final_photo_url: string
  elegance_photo_after_hero: string
  elegance_photo_after_parents: string
  elegance_photo_after_locations: string
  elegance_photo_after_gifts: string
  elegance_photo_before_itinerary: string
  elegance_photo_after_itinerary: string
  elegance_photo_after_rsvp: string
  elegance_show_album: boolean
  elegance_grid_retrato: string[]
  elegance_grid_horizontal: string[]
  // Boda Silueta
  boda_novia: string
  boda_novio: string
  boda_padres_novio: string[]
  boda_padres_novio_title: string
  boda_hospedajes: Array<{ nombre: string; fotoUrl: string; mapsUrl: string; sitioWeb: string; telefono: string; nota: string }>
  boda_hospedaje_title: string
  boda_hospedaje_text: string
  boda_petalo_url: string
  boda_anillos_url: string
  boda_familia_frase: string
  boda_familia_foto_novia: string
  boda_familia_foto_novio: string
  boda_familia_foto_padrinos: string
  boda_petalo_cantidad: string
}

async function formDataToProject(data: ProjectFormData) {
  let pin_admin: string | null = null
  if (data.tiene_lista_invitados && data.pin_admin?.match(/^\d{4}$/)) {
    pin_admin = await bcrypt.hash(data.pin_admin, 10)
  }

  // En Boda Silueta el nombre que se muestra es "Novia & Novio"; se guarda en la columna de siempre.
  const esBoda = data.template === 'bodasilueta' || data.template === 'bodasobre'
  const nombreMostrado = esBoda
    ? [data.boda_novia, data.boda_novio].map(n => n.trim()).filter(Boolean).join(' & ')
    : data.quinceanera_name

  return {
    slug: data.slug,
    template: data.template,
    status: data.status,
    quinceanera_name: nombreMostrado,
    guest_name: data.guest_name || null,
    event_date: data.event_date,
    rsvp_phone: data.rsvp_phone || null,
    hashtag: data.hashtag || null,
    instagram_mode: data.instagram_mode || 'instagram',
    show_instagram_album: data.show_instagram_album,
    music_url: data.music_url || null,
    hero_photo_url: data.hero_photo_url || null,
    parent_names: data.parent_names.filter(Boolean),
    padrinos: data.padrinos.filter(Boolean),
    ceremony: (data.ceremony_venue || data.ceremony_address || (data.template === 'susurro' && (data.ceremony_time || data.ceremony_title?.trim()))) ? {
      ...(data.ceremony_title?.trim() ? { title: data.ceremony_title.trim() } : {}),
      venue: data.ceremony_venue,
      address: data.ceremony_address,
      time: data.ceremony_time,
      mapsUrl: data.ceremony_map_link,
      mapLink: data.ceremony_map_link,
      photoUrl: data.ceremony_photo_url || undefined,
    } : null,
    reception: (data.reception_venue || data.reception_address || (data.template === 'susurro' && (data.reception_time || data.reception_title?.trim()))) ? {
      ...(data.reception_title?.trim() ? { title: data.reception_title.trim() } : {}),
      venue: data.reception_venue,
      address: data.reception_address,
      time: data.reception_time,
      mapsUrl: data.reception_map_link,
      mapLink: data.reception_map_link,
      photoUrl: data.reception_photo_url || undefined,
    } : null,
    itinerary: data.itinerary
      .filter(i => i.time || i.description)
      .map(i => ({
        title: i.description,
        time: i.time,
        iconSrc: i.icon,
        description: i.description,
        icon: i.icon,
      })),
    dress_code: (data.dress_code_colors || data.dress_code_notes) ? {
      colors: data.dress_code_colors,
      notes: data.dress_code_notes,
    } : null,
    photos: data.photos.filter(Boolean),
    gift_registry: (data.liverpool_link || data.bank_account) ? {
      liverpoolLink: data.liverpool_link || undefined,
      bankAccount: data.bank_account || undefined,
      bankBeneficiary: data.bank_beneficiary || undefined,
      bankAccountType: (data.bank_account_type || 'clabe') as 'clabe' | 'tarjeta',
      giftStore: (data.gift_store || 'liverpool') as 'liverpool' | 'amazon' | 'palacio' | 'sears' | 'generic',
    } : null,
    color_theme: data.color_theme || 'rosagold',
    invitation_text: data.invitation_text || null,
    show_video: data.show_video,
    video_youtube_id: data.video_youtube_id || null,
    video_url: data.video_url || null,
    show_lluvia_sobres: data.show_lluvia_sobres,
    lluvia_sobres_text: data.lluvia_sobres_text || null,
    show_datos_bancarios: data.show_datos_bancarios,
    datos_bancarios_text: data.datos_bancarios_text || null,
    show_itinerary: data.show_itinerary,
    show_floating_controls: data.show_floating_controls,
    confirmation_phrase: data.confirmation_phrase || null,
    confirmation_highlight_date: data.confirmation_highlight_date || null,
    important_info_text: data.important_info_text || null,
    mesa_regalos_text: data.mesa_regalos_text || null,
    extra_config: {
      ...(data.parents_title  ? { parents_title:  data.parents_title  } : {}),
      ...(data.padrinos_title ? { padrinos_title: data.padrinos_title } : {}),
      ...(data.nickname?.trim() ? { nickname: data.nickname.trim().slice(0, 30) } : {}),
      // dress code palette / reference image — disponible para todas las plantillas
      ...(data.show_dress_palette ? { show_dress_palette: true } : {}),
      ...(data.dress_palette.length > 0 ? { dress_palette: data.dress_palette } : {}),
      ...(data.dress_code_image_url  ? { dress_code_image_url:  data.dress_code_image_url  } : {}),
      // especial fields
      ...(data.especial_background_url  ? { background_url:      data.especial_background_url  } : {}),
      ...(data.especial_bg_opacity !== '' && data.especial_bg_opacity !== '50'
        ? { bg_opacity: Number(data.especial_bg_opacity) } : {}),
      ...(data.color_theme === 'custom' && data.especial_custom_color
        ? { custom_color: data.especial_custom_color } : {}),
      ...(data.especial_decoration_url  ? { decoration_url:      data.especial_decoration_url  } : {}),
      ...(data.especial_decoration_style !== 'flores' ? { decoration_style: data.especial_decoration_style } : {}),
      ...(data.especial_banner_text     ? { banner_text:         data.especial_banner_text     } : {}),
      ...(data.especial_footer_text     ? { footer_text:         data.especial_footer_text     } : {}),
      ...(data.especial_gift_registries.filter(r => r.liverpoolLink).length > 0
        ? { gift_registries: data.especial_gift_registries.filter(r => r.liverpoolLink) }
        : {}),
      ...(data.rsvp_phones.filter(p => p.phone).length > 0
        ? { rsvp_phones: data.rsvp_phones.filter(p => p.phone) }
        : {}),
      ...(data.rsvp_email ? { rsvp_email: data.rsvp_email } : {}),
      ...(data.especial_seal_url    ? { seal_url:    data.especial_seal_url    } : {}),
      ...(data.especial_seal_filter !== '' ? { seal_filter: data.especial_seal_filter } : {}),
      ...(Number(data.especial_seal_offset_x) !== 0 ? { seal_offset_x: Number(data.especial_seal_offset_x) } : {}),
      ...(Number(data.especial_seal_offset_y) !== 0 ? { seal_offset_y: Number(data.especial_seal_offset_y) } : {}),
      ...(data.especial_envelope_right_url    ? { envelope_right_url:    data.especial_envelope_right_url    } : {}),
      ...(data.especial_envelope_left_url     ? { envelope_left_url:     data.especial_envelope_left_url     } : {}),
      ...(data.esmeralda_estrella_url   ? { estrella_url:   data.esmeralda_estrella_url   } : {}),
      ...(data.esmeralda_regalo_url     ? { regalo_url:     data.esmeralda_regalo_url     } : {}),
      ...(data.esmeralda_decorativo1_url ? { decorativo1_url: data.esmeralda_decorativo1_url } : {}),
      ...(data.esmeralda_decorativo2_url ? { decorativo2_url: data.esmeralda_decorativo2_url } : {}),
      ...(data.esmeralda_decorativo3_url ? { decorativo3_url: data.esmeralda_decorativo3_url } : {}),
      ...(data.esmeralda_decorativo4_url ? { decorativo4_url: data.esmeralda_decorativo4_url } : {}),
      ...(data.esmeralda_decorativo5_url ? { decorativo5_url: data.esmeralda_decorativo5_url } : {}),
      ...(data.esmeralda_separador_url  ? { separador_url:  data.esmeralda_separador_url  } : {}),
      ...(data.esmeralda_banda_url      ? { banda_url:      data.esmeralda_banda_url      } : {}),
      ...(data.esmeralda_numero_url     ? { numero_url:     data.esmeralda_numero_url     } : {}),
      ...(data.show_buzon === false ? { show_buzon: false } : {}),
      ...(data.show_esquinas === false ? { show_esquinas: false } : {}),
      ...(data.esmeralda_mis_xv_text    ? { mis_xv_text:    data.esmeralda_mis_xv_text    } : {}),
      ...(data.esmeralda_mis_xv_mode === 'imagen' ? { mis_xv_mode: 'imagen' } : {}),
      ...(data.esmeralda_mis_xv_image_url ? { mis_xv_image_url: data.esmeralda_mis_xv_image_url } : {}),
      ...(data.esmeralda_titulos_color  ? { titulos_color:  data.esmeralda_titulos_color  } : {}),
      ...(data.esmeralda_titulo_fuente && data.esmeralda_titulo_fuente !== 'carattere' ? { titulo_fuente: data.esmeralda_titulo_fuente } : {}),
      ...(data.esmeralda_boton_texto_color ? { boton_texto_color: data.esmeralda_boton_texto_color } : {}),
      ...((data.template === 'magical' || data.template === 'zafiro') && data.magical_texto_color ? { texto_color: data.magical_texto_color } : {}),
      ...(data.template === 'magical' && data.magical_fondo_color ? { fondo_color: data.magical_fondo_color } : {}),
      ...(data.template === 'magical' && data.magical_boton_color ? { boton_color: data.magical_boton_color } : {}),
      ...(data.esmeralda_reloj_url   ? { reloj_url:   data.esmeralda_reloj_url   } : {}),
      ...(data.esmeralda_aro_url     ? { aro_url:     data.esmeralda_aro_url     } : {}),
      ...(data.esmeralda_aro_gif_url ? { aro_gif_url: data.esmeralda_aro_gif_url } : {}),
      ...(data.esmeralda_icono_vestimenta_url      ? { icono_vestimenta_url:      data.esmeralda_icono_vestimenta_url      } : {}),
      ...(data.esmeralda_icono_sobre_url           ? { icono_sobre_url:           data.esmeralda_icono_sobre_url           } : {}),
      ...(data.esmeralda_icono_datos_bancarios_url ? { icono_datos_bancarios_url: data.esmeralda_icono_datos_bancarios_url } : {}),
      ...(data.esmeralda_icono_mesa_regalos_url    ? { icono_mesa_regalos_url:    data.esmeralda_icono_mesa_regalos_url    } : {}),
      ...(data.esmeralda_icono_buzon_url           ? { icono_buzon_url:           data.esmeralda_icono_buzon_url           } : {}),
      ...(data.esmeralda_icono_instagram_url       ? { icono_instagram_url:       data.esmeralda_icono_instagram_url       } : {}),
      ...(data.esmeralda_icono_tienda_url          ? { icono_tienda_url:          data.esmeralda_icono_tienda_url          } : {}),
      ...(data.sobre_final_photo_url           ? { final_photo_url:        data.sobre_final_photo_url           } : {}),
      ...(data.elegance_photo_after_hero       ? { photo_after_hero:       data.elegance_photo_after_hero       } : {}),
      ...(data.elegance_photo_after_parents    ? { photo_after_parents:    data.elegance_photo_after_parents    } : {}),
      ...(data.elegance_photo_after_locations  ? { photo_after_locations:  data.elegance_photo_after_locations  } : {}),
      ...(data.elegance_photo_after_gifts      ? { photo_after_gifts:      data.elegance_photo_after_gifts      } : {}),
      ...(data.elegance_photo_before_itinerary ? { photo_before_itinerary: data.elegance_photo_before_itinerary } : {}),
      ...(data.elegance_photo_after_itinerary  ? { photo_after_itinerary:  data.elegance_photo_after_itinerary  } : {}),
      ...(data.elegance_photo_after_rsvp       ? { photo_after_rsvp:       data.elegance_photo_after_rsvp       } : {}),
      // Boda Silueta
      ...(esBoda && data.boda_novia ? { nombre_novia: data.boda_novia } : {}),
      ...(esBoda && data.boda_novio ? { nombre_novio: data.boda_novio } : {}),
      ...(esBoda && data.boda_padres_novio.filter(Boolean).length > 0 ? { padres_novio: data.boda_padres_novio.filter(Boolean) } : {}),
      ...(esBoda && data.boda_padres_novio_title ? { padres_novio_title: data.boda_padres_novio_title } : {}),
      ...(esBoda && data.boda_hospedajes.filter(h => h.nombre.trim()).length > 0
        ? { hospedajes: data.boda_hospedajes.filter(h => h.nombre.trim()) }
        : {}),
      ...(esBoda && data.boda_hospedaje_title ? { hospedaje_title: data.boda_hospedaje_title } : {}),
      ...(esBoda && data.boda_hospedaje_text ? { hospedaje_text: data.boda_hospedaje_text } : {}),
      ...(esBoda && data.boda_petalo_url ? { petalo_url: data.boda_petalo_url } : {}),
      ...(data.template === 'bodasobre' && data.boda_anillos_url ? { anillos_url: data.boda_anillos_url } : {}),
      ...(data.template === 'bodasobre' ? { show_dress_palette: !!data.show_dress_palette, dress_code_image_url: data.dress_code_image_url } : {}),
      ...(data.template === 'bodasobre' && data.boda_familia_frase ? { familia_frase: data.boda_familia_frase } : {}),
      ...(data.template === 'bodasobre' && data.boda_familia_foto_novia ? { familia_foto_novia: data.boda_familia_foto_novia } : {}),
      ...(data.template === 'bodasobre' && data.boda_familia_foto_novio ? { familia_foto_novio: data.boda_familia_foto_novio } : {}),
      ...(data.template === 'bodasobre' && data.boda_familia_foto_padrinos ? { familia_foto_padrinos: data.boda_familia_foto_padrinos } : {}),
      ...(esBoda && data.boda_petalo_cantidad !== '' && data.boda_petalo_cantidad !== '14'
        ? { petalo_cantidad: Number(data.boda_petalo_cantidad) } : {}),
      ...(data.elegance_show_album ? { show_album: true } : {}),
      ...(data.elegance_grid_retrato.filter(Boolean).length > 0
        ? { grid_retrato: data.elegance_grid_retrato.filter(Boolean) }
        : {}),
      ...(data.elegance_grid_horizontal.filter(Boolean).length > 0
        ? { grid_horizontal: data.elegance_grid_horizontal.filter(Boolean) }
        : {}),
    },
    tiene_lista_invitados: data.tiene_lista_invitados,
    ...(pin_admin ? { pin_admin } : {}),
  }
}

export async function createProject(data: ProjectFormData): Promise<void> {
  const supabase = await createClient()
  const { data: created, error } = await supabase
    .from('projects')
    .insert(await formDataToProject(data))
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  if (data.status === 'published' && await isAdmin(supabase)) await ensureTicketLink(created.id)
  revalidatePath('/admin')
  redirect(`/admin/projects/${created.id}`)
}

export async function updateProject(id: string, data: ProjectFormData): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('projects')
    .update(await formDataToProject(data))
    .eq('id', id)

  if (error) throw new Error(error.message)
  if (data.status === 'published' && await isAdmin(supabase)) await ensureTicketLink(id)
  revalidatePath(`/admin/projects/${id}`)
  revalidatePath('/admin')
}

export async function togglePublish(id: string, newStatus: 'draft' | 'published'): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('projects')
    .update({ status: newStatus })
    .eq('id', id)

  if (error) throw new Error(error.message)
  if (newStatus === 'published' && await isAdmin(supabase)) await ensureTicketLink(id)
  revalidatePath('/admin')
}

export async function deleteProject(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/admin')
  redirect('/admin')
}

export async function uploadMedia(
  projectId: string,
  formData: FormData,
  bucket: 'invitation-media' | 'invitation-audio'
): Promise<string> {
  const supabase = await createClient()
  const file = formData.get('file') as File
  const ext = file.name.split('.').pop()
  const path = `${projectId}/${Date.now()}.${ext}`

  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, file)

  if (error) throw new Error(error.message)

  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(path)

  return publicUrl
}
