import { getPublishedProject } from '@/lib/projects/public'
import { notFound, redirect } from 'next/navigation'
import { AdminShell } from '@/components/lista/AdminShell'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function AdminPage({ params }: Props) {
  const { slug } = await params
  const project = await getPublishedProject(slug)
  if (!project) notFound()
  if (!project.tiene_lista_invitados) redirect(`/i/${slug}`)

  return (
    <AdminShell
      slug={slug}
      festejada={project.quinceanera_name}
      eventDate={project.event_date}
      rsvpPhone={project.rsvp_phone ?? ''}
      mapsUrl={(project.ceremony as { mapsUrl?: string } | null)?.mapsUrl ?? ''}
    />
  )
}
