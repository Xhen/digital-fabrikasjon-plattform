'use server'

import { revalidatePath } from 'next/cache'
import { client, getWriteClient } from '@/lib/sanity/client'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin, isSuperAdmin } from '@/lib/auth/roles'

async function requireAdminWithOrg() {
  const user = await getCurrentUserWithRole()
  if (!user || !isAdmin(user.role)) throw new Error('Ikke autorisert')
  return user
}

interface RawQuizQuestion {
  question: string
  options: string[]
  correctOptionIndex: number
  explanation?: string
}

function parseQuizQuestions(json: string) {
  try {
    const raw: RawQuizQuestion[] = JSON.parse(json || '[]')
    return raw.map((q) => ({
      _type: 'quizQuestion',
      _key: Math.random().toString(36).slice(2, 10),
      question: q.question,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      explanation: q.explanation || undefined,
    }))
  } catch {
    return []
  }
}

function toSlug(title: string) {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export async function createCourse(formData: FormData): Promise<void> {
  const user = await requireAdminWithOrg()

  const orgId = isSuperAdmin(user.role)
    ? (formData.get('organizationId') as string)
    : (user.assigned_to as string)

  if (!orgId) throw new Error('Mangler organisasjon')

  const title = (formData.get('title') as string)?.trim()
  if (!title) throw new Error('Tittel er påkrevd')

  const courseType = (formData.get('courseType') as string) || 'digital'
  const mandatory = formData.get('mandatory') === 'on'
  const externalUrl = (formData.get('externalUrl') as string)?.trim() || undefined
  const description = (formData.get('description') as string)?.trim() || undefined
  const passingScore = parseInt(formData.get('passingScore') as string) || 70
  const quizQuestions = parseQuizQuestions(formData.get('quizQuestionsJson') as string)

  const writeClient = getWriteClient()
  await writeClient.create({
    _type: 'course',
    title,
    slug: { _type: 'slug', current: toSlug(title) },
    courseType,
    mandatory: courseType === 'digital' ? mandatory : false,
    externalUrl: courseType === 'physical' ? externalUrl : undefined,
    description,
    passingScore: courseType === 'digital' ? passingScore : undefined,
    quizQuestions: courseType === 'digital' ? quizQuestions : undefined,
    organization: { _type: 'reference', _ref: orgId },
  })

  revalidatePath('/admin/courses/manage')
}

export async function updateCourse(courseId: string, formData: FormData): Promise<void> {
  const user = await requireAdminWithOrg()

  if (!isSuperAdmin(user.role)) {
    const existing = await client.fetch<{ orgRef: string } | null>(
      `*[_type == "course" && _id == $id][0]{ "orgRef": organization._ref }`,
      { id: courseId }
    )
    if (existing?.orgRef !== user.assigned_to) throw new Error('Ikke autorisert for dette kurset')
  }

  const title = (formData.get('title') as string)?.trim()
  if (!title) throw new Error('Tittel er påkrevd')

  const courseType = (formData.get('courseType') as string) || 'digital'
  const mandatory = formData.get('mandatory') === 'on'
  const externalUrl = (formData.get('externalUrl') as string)?.trim() || undefined
  const description = (formData.get('description') as string)?.trim() || undefined
  const passingScore = parseInt(formData.get('passingScore') as string) || 70
  const quizQuestions = parseQuizQuestions(formData.get('quizQuestionsJson') as string)

  const writeClient = getWriteClient()
  await writeClient
    .patch(courseId)
    .set({
      title,
      courseType,
      mandatory: courseType === 'digital' ? mandatory : false,
      externalUrl: courseType === 'physical' ? externalUrl : null,
      description: description ?? null,
      passingScore: courseType === 'digital' ? passingScore : null,
      quizQuestions: courseType === 'digital' ? quizQuestions : [],
    })
    .commit()

  revalidatePath('/admin/courses/manage')
}

export async function deleteCourse(courseId: string): Promise<void> {
  const user = await requireAdminWithOrg()

  if (!isSuperAdmin(user.role)) {
    const existing = await client.fetch<{ orgRef: string } | null>(
      `*[_type == "course" && _id == $id][0]{ "orgRef": organization._ref }`,
      { id: courseId }
    )
    if (existing?.orgRef !== user.assigned_to) throw new Error('Ikke autorisert for dette kurset')
  }

  const writeClient = getWriteClient()
  await writeClient.delete(courseId)
  revalidatePath('/admin/courses/manage')
}
