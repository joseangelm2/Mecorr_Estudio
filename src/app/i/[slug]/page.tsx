import { getPublishedProject } from '@/lib/projects/public'
import { notFound } from 'next/navigation'
import { TemplateRenderer } from '@/components/templates/TemplateRenderer'
import { PINLoginScreen } from '@/components/lista/PINLoginScreen'
import { checkAccess } from '@/lib/enlaces/server'
import { Gate } from '@/components/enlaces/Gate'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ p?: string }>
}

export default async function InvitationPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { p } = await searchParams
  const project = await getPublishedProject(slug)
  if (!project) notFound()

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
