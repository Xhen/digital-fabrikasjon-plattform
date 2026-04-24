import { redirect } from 'next/navigation'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import { OrganizationsView } from './OrganizationsView'

interface Organization {
  _id: string
  name: string
  slug: { current: string }
  url: string
  active: boolean
}

const PAGE_SIZE = 20

type Props = { searchParams: Promise<{ page?: string }> }

export default async function OrganizationsPage({ searchParams }: Props) {
  const user = await getCurrentUserWithRole()

  if (!user || !isSuperAdmin(user.role)) {
    redirect('/admin')
  }

  const { page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam ?? '1') || 1)
  const from = (page - 1) * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  const [organizations, total] = await Promise.all([
    client.fetch<Organization[]>(
      `*[_type == "organization"] | order(name asc) [$from..$to] { _id, name, slug, url, active }`,
      { from, to }
    ),
    client.fetch<number>(`count(*[_type == "organization"])`),
  ])

  return (
    <OrganizationsView
      organizations={organizations}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
    />
  )
}
