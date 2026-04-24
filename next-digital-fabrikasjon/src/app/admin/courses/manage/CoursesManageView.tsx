'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { deleteCourse } from '@/lib/course/actions'

interface Course {
  _id: string
  title: string
  courseType: string
  mandatory: boolean
  orgName: string
}

interface Props {
  courses: Course[]
  superAdmin: boolean
}

function DeleteButton({ courseId }: { courseId: string }) {
  const [isPending, startTransition] = useTransition()
  return (
    <button
      onClick={() => {
        if (confirm('Er du sikker på at du vil slette dette kurset?')) {
          startTransition(() => deleteCourse(courseId))
        }
      }}
      disabled={isPending}
      className="rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700 transition disabled:opacity-50"
    >
      Slett
    </button>
  )
}

export function CoursesManageView({ courses, superAdmin }: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-[#214C50]">Administrer kurs</h1>
        <Link
          href="/admin/courses/manage/new"
          className="rounded-lg bg-[#214C50] px-4 py-2 text-sm font-bold text-white hover:bg-[#488B90] transition"
        >
          + Nytt kurs
        </Link>
      </div>

      {courses.length === 0 ? (
        <p className="text-gray-500">Ingen kurs registrert.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#C2D8DA] text-[#214C50]">
                <th className="px-4 py-3 text-left font-semibold">Tittel</th>
                {superAdmin && <th className="px-4 py-3 text-left font-semibold">Organisasjon</th>}
                <th className="px-4 py-3 text-left font-semibold">Type</th>
                <th className="px-4 py-3 text-left font-semibold">Obligatorisk</th>
                <th className="px-4 py-3 text-left font-semibold">Handlinger</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course._id} className="border-b border-[#C2D8DA] hover:bg-[#C2D8DA]/30">
                  <td className="px-4 py-3 font-medium">{course.title}</td>
                  {superAdmin && <td className="px-4 py-3 text-gray-600">{course.orgName ?? '–'}</td>}
                  <td className="px-4 py-3 text-gray-600 capitalize">{course.courseType}</td>
                  <td className="px-4 py-3">
                    {course.courseType === 'digital' ? (course.mandatory ? '✓' : '–') : '–'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/courses/manage/${course._id}`}
                        className="rounded-lg bg-[#214C50] px-3 py-1 text-xs font-bold text-white hover:bg-[#488B90] transition"
                      >
                        Rediger
                      </Link>
                      <DeleteButton courseId={course._id} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
