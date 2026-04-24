import { redirect } from 'next/navigation'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin, isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import { CoursesManageView } from './CoursesManageView'

interface Course {
  _id: string
  title: string
  courseType: string
  mandatory: boolean
  orgName: string
}

export default async function CoursesManagePage() {
  const user = await getCurrentUserWithRole()
  if (!user || !isAdmin(user.role)) redirect('/admin')

  const filter = isSuperAdmin(user.role)
    ? `_type == "course"`
    : `_type == "course" && organization._ref == $orgId`

  const courses = await client.fetch<Course[]>(
    `*[${filter}] | order(title asc) {
      _id,
      title,
      courseType,
      mandatory,
      "orgName": organization->name
    }`,
    { orgId: user.assigned_to ?? '' }
  )

  return <CoursesManageView courses={courses} superAdmin={isSuperAdmin(user.role)} />
}
