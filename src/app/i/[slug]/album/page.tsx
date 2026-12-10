import { getPublishedProject } from '@/lib/projects/public'
import { notFound } from 'next/navigation'
import AlbumUploadClient from '@/components/album/AlbumUploadClient'

interface Props {
  params: Promise<{ slug: string }>
}

export default async function AlbumPage({ params }: Props) {
  const { slug } = await params
  const project = await getPublishedProject(slug)
  if (!project) notFound()

  if (project.instagram_mode !== 'album') notFound()

  return <AlbumUploadClient projectId={project.id} projectName={project.quinceanera_name} />
}
