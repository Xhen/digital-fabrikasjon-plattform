import { redirect, notFound } from 'next/navigation'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin, isSuperAdmin } from '@/lib/auth/roles'
import { client } from '@/lib/sanity/client'
import { CourseForm } from '../CourseForm'

interface Course {
  _id: string
  title: string
  courseType: string
  mandatory: boolean
  externalUrl?: string
  description?: string
  passingScore?: number
  quizQuestions?: { question: string; options: string[]; correctOptionIndex: number; explanation?: string }[]
  orgRef: string
}

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await getCurrentUserWithRole()
  if (!user || !isAdmin(user.role)) redirect('/admin')

  const superAdmin = isSuperAdmin(user.role)

  const [course, organizations] = await Promise.all([
    client.fetch<Course | null>(
      `*[_type == "course" && _id == $id][0] {
        _id, title, courseType, mandatory, externalUrl, description, passingScore,
        quizQuestions[] { question, options, correctOptionIndex, explanation },
        "orgRef": organization._ref
      }`,
      { id }
    ),
    superAdmin
      ? client.fetch<{ _id: string; name: string }[]>(
          `*[_type == "organization" && active == true] | order(name asc) { _id, name }`
        )
      : Promise.resolve([]),
  ])

  if (!course) notFound()
  if (!superAdmin && course.orgRef !== user.assigned_to) {
    redirect('/admin/courses/manage')
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#214C50] mb-8">Rediger kurs</h1>
      <CourseForm courseId={id} initialValues={course} organizations={organizations} />
    </div>
  )
}
