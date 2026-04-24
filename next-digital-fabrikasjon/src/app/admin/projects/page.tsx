import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import { ProjectsView } from './ProjectsView'

interface ProjectRow {
  _id: string
  title: string
  slug: { current: string }
  status: string
  organization: { name: string; slug: { current: string } }
  _createdAt: string
}

const PAGE_SIZE = 20

async function getProjects(
  orgId: string | null,
  superAdmin: boolean,
  from: number,
  to: number,
): Promise<{ projects: ProjectRow[]; total: number }> {
  const orgFilter = superAdmin || !orgId ? '' : `&& organization._ref == $orgId`
  const params = orgId && !superAdmin ? { orgId, from, to } : { from, to }
  const [projects, total] = await Promise.all([
    client.fetch<ProjectRow[]>(
      `*[_type == "project" ${orgFilter}] | order(_createdAt desc) [$from..$to] {
        _id, title, slug, status, _createdAt,
        organization-> { name, slug }
      }`,
      params,
    ),
    client.fetch<number>(
      `count(*[_type == "project" ${orgFilter}])`,
      orgId && !superAdmin ? { orgId } : {},
    ),
  ])
  return { projects, total }
}

type Props = { searchParams: Promise<{ page?: string }> }

export default async function AdminProjectsPage({ searchParams }: Props) {
  const user = await getCurrentUserWithRole()
  if (!user) return null

  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? '1') || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const superAdmin = isSuperAdmin(user.role)
  const { projects, total } = await getProjects(user.assigned_to ?? null, superAdmin, from, to)

  return <ProjectsView projects={projects} total={total} page={page} pageSize={PAGE_SIZE} />
}
