import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import CompletionsView from './CompletionsView'

interface CompletionRow {
  _id: string
  courseSlug: string
  email: string
  score: number
  total: number
  passed: boolean
  completedAt: string
  organizationSlug: string
}

interface OrgOption {
  slug: string
  name: string
}

const PAGE_SIZE = 20

type Props = { searchParams: Promise<{ org?: string; email?: string; page?: string }> }

export default async function CourseCompletionsPage({ searchParams }: Props) {
  const user = await getCurrentUserWithRole()
  if (!user) return null

  const superAdmin = isSuperAdmin(user.role)
  const { org, email, page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? '1') || 1)

  let filterSlug: string | null = null
  if (!superAdmin && user.assigned_to) {
    const ownOrg = await client.fetch<{ slug: { current: string } } | null>(
      `*[_type == "organization" && _id == $id][0] { slug }`,
      { id: user.assigned_to }
    )
    filterSlug = ownOrg?.slug?.current ?? null
  } else if (superAdmin && org) {
    filterSlug = org
  }

  const orgFilter = filterSlug ? `&& organizationSlug == $orgSlug` : ''
  const [allRows, organizations] = await Promise.all([
    client.fetch<CompletionRow[]>(
      `*[_type == "quizCompletion" ${orgFilter}] | order(completedAt desc) {
        _id, courseSlug, email, score, total, passed, completedAt, organizationSlug
      }`,
      filterSlug ? { orgSlug: filterSlug } : {}
    ),
    superAdmin
      ? client.fetch<OrgOption[]>(
          `*[_type == "organization" && active == true] | order(name asc) { "slug": slug.current, name }`
        )
      : Promise.resolve([]),
  ])

  const filteredRows = email?.trim()
    ? allRows.filter((r) => r.email.toLowerCase().includes(email.toLowerCase()))
    : allRows

  const total = filteredRows.length
  const from = (page - 1) * PAGE_SIZE
  const rows = filteredRows.slice(from, from + PAGE_SIZE)

  return (
    <CompletionsView
      rows={rows}
      organizations={organizations}
      currentOrg={org}
      currentEmail={email}
      superAdmin={superAdmin}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
    />
  )
}
