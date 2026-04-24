import { client } from '@/lib/sanity/client'

export interface CourseListItem {
  _id: string
  title: string
  slug: { current: string }
  description?: string
  order: number
  courseType: 'digital' | 'physical'
  mandatory: boolean
  iconUrl?: string
  externalUrl?: string
}

export interface QuizQuestion {
  _key: string
  question: string
  options: string[]
  correctOptionIndex: number
  explanation?: string
}

export interface CourseSection {
  _key: string
  title: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any[]
}

export interface CourseDetail {
  _id: string
  title: string
  slug: { current: string }
  description?: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any[]
  sections: CourseSection[]
  quizQuestions: QuizQuestion[]
  passingScore: number
  externalUrl?: string
}

export async function getCoursesByOrganization(orgSlug: string): Promise<CourseListItem[]> {
  return client.fetch(
    `*[_type == "course"
      && organization->slug.current == $orgSlug
      && active == true
    ] | order(order asc) {
      _id,
      title,
      slug,
      description,
      order,
      courseType,
      mandatory,
      externalUrl,
      "iconUrl": icon.asset->url
    }`,
    { orgSlug }
  )
}

export async function getCourseBySlug(
  orgSlug: string,
  slug: string
): Promise<CourseDetail | null> {
  return client.fetch(
    `*[_type == "course"
      && organization->slug.current == $orgSlug
      && slug.current == $slug
      && active == true
    ][0] {
      _id,
      title,
      slug,
      description,
      content,
      sections[]{ _key, title, content },
      quizQuestions[] {
        _key,
        question,
        options,
        correctOptionIndex,
        explanation
      },
      passingScore,
      externalUrl
    }`,
    { orgSlug, slug }
  )
}
