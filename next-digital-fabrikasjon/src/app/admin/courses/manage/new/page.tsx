import { redirect } from 'next/navigation'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin, isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import { CourseForm } from '../CourseForm'

export default async function NewCoursePage() {
  const user = await getCurrentUserWithRole()
  if (!user || !isAdmin(user.role)) redirect('/admin')

  const organizations = isSuperAdmin(user.role)
    ? await client.fetch<{ _id: string; name: string }[]>(
        `*[_type == "organization" && active == true] | order(name asc) { _id, name }`
      )
    : []

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#214C50] mb-8">Nytt kurs</h1>
      <CourseForm organizations={organizations} />
    </div>
  )
}
