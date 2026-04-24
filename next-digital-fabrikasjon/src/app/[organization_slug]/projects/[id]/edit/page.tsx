import { notFound, redirect } from 'next/navigation'
import { getProjectById, getProjectCategoriesByOrg, getTechnologyTagsByOrg } from '@/lib/sanity/queries/project'
import { getProjectAccess } from '@/lib/project/auth'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth/roles'
import MainWrapper from '@/components/templates/MainWrapper'
import EditProjectHero from './EditProjectHero'

interface Props {
  params: Promise<{ organization_slug: string; id: string }>
}

export default async function EditProjectPage({ params }: Props) {
  const { organization_slug, id } = await params

  const project = await getProjectById(id)
  if (!project) notFound()

  const [projectAccess, adminUser, categories, technologyTags] = await Promise.all([
    getProjectAccess(project.slug.current),
    getCurrentUserWithRole(),
    getProjectCategoriesByOrg(organization_slug),
    getTechnologyTagsByOrg(organization_slug),
  ])

  const hasAccess = projectAccess || isAdmin(adminUser?.role)
  if (!hasAccess) {
    redirect(`/${organization_slug}/projects/login`)
  }

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <EditProjectHero
        projectId={project._id}
        projectSlug={project.slug.current}
        organizationSlug={organization_slug}
        initialTitle={project.title}
        initialImageUrl={project.coverImage?.asset?.url}
        initialVisibility={project.visibility ?? 'private'}
        initialCandidates={(project.candidates ?? []).join(', ')}
        initialTechnologies={project.technologies ?? []}
        initialProjectCategory={project.projectCategory}
        initialSemester={project.semester ?? ''}
        initialBackgroundColor={project.backgroundColor ?? ''}
        initialDescription={project.description ?? ''}
        initialProcessDescription={project.processDescription ?? ''}
        initialResultDescription={project.resultDescription ?? ''}
        categories={categories}
        technologyTags={technologyTags}
      />
    </MainWrapper>
  )
}
