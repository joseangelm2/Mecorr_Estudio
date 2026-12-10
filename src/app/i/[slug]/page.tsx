import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { TemplateRenderer } from '@/components/templates/TemplateRenderer'
import { PINLoginScreen } from '@/components/lista/PINLoginScreen'
import { checkAccess } from '@/lib/enlaces/server'
import { Gate } from '@/components/enlaces/Gate'
import type { Project } from '@/types/invitation'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ p?: string }>
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { p } = await searchParams
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single()

  if (error || !data) notFound()

  const project = data as Project

  // Enlaces protegidos: sin permiso no se envía nada de la plantilla al navegador.
  // Con Lista de invitados y sin `p`, la ruta sigue siendo su portal de admin (PIN).
  if (!project.tiene_lista_invitados || p) {
    const access = await checkAccess(project.id, p)
    if (access.state !== 'allowed') {
      return <Gate slug={slug} token={p ?? ''} festejada={project.quinceanera_name} access={access} />
    }
    if (p) return <TemplateRenderer project={project} />
  }

  // Cuando el módulo está activo, esta ruta es el portal de admin (PIN login).
  // La invitación personalizada del invitado vive en /i/[slug]/invitacion?token=
  if (project.tiene_lista_invitados) {
    return <PINLoginScreen slug={slug} festejada={project.quinceanera_name} />
  }

  return <TemplateRenderer project={project} />
}
