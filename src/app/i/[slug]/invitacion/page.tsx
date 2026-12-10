import { getPublishedProject } from '@/lib/projects/public'
import { notFound } from 'next/navigation'
import { TemplateRenderer } from '@/components/templates/TemplateRenderer'
import { GuestProvider } from '@/lib/lista/GuestContext'
import { isProtected } from '@/lib/enlaces/server'
import { Gate } from '@/components/enlaces/Gate'

interface Props {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ token?: string }>
}

export default async function InvitacionPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { token } = await searchParams

  const project = await getPublishedProject(slug)
  if (!project) notFound()

  // Con enlaces protegidos esta ruta no puede ser una puerta alterna.
  if (await isProtected(project.id)) {
    return <Gate slug={slug} token="" festejada={project.quinceanera_name} access={{ state: 'invalid' }} />
  }

  return (
    <GuestProvider
      token={project.tiene_lista_invitados ? (token ?? null) : null}
      slug={slug}
      rsvpPhone={project.rsvp_phone ?? ''}
      festejada={project.quinceanera_name}
    >
      <TemplateRenderer project={project} />
    </GuestProvider>
  )
}
