'use client'

import { useState } from 'react'
import Link from 'next/link'
import { saveCompletion } from '@/lib/course/quiz'
import { useTranslation } from '@/providers/LanguageProvider'

interface RegistrationFormProps {
  orgSlug: string
  courseSlug: string
  courseTitle: string
  physicalCourseUrl?: string
}

export function RegistrationForm({
  orgSlug,
  courseSlug,
  courseTitle,
  physicalCourseUrl,
}: RegistrationFormProps) {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.includes('@')) {
      setError(t('common.error'))
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await saveCompletion(orgSlug, courseSlug, email)
      setSaved(true)
    } catch {
      setError(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (saved) {
    return (
      <div className="flex flex-col items-center gap-8 py-4">
        <p className="text-lg font-bold text-black text-center">
          {t('course.registrationSuccess', { title: courseTitle })}
        </p>

        <Link
          href={`/${orgSlug}/courses`}
          className="rounded-2xl bg-[#214C50] px-10 py-3 text-lg font-bold text-white shadow hover:bg-[#488B90] transition"
        >
          {t('course.exitCourse')}
        </Link>

        {physicalCourseUrl && (
          <>
            <span className="h-px w-full bg-gray-200" />
            <p className="text-base text-black text-center">
              {t('course.physicalSignupIntro')}
            </p>
            <a
              href={physicalCourseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-[#214C50] px-10 py-3 text-lg font-bold text-white shadow hover:bg-[#488B90] transition"
            >
              {t('course.signupPhysical')}
            </a>
          </>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <p className="text-base text-black">
        {t('course.registrationIntro')}
      </p>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
        <label className="font-semibold text-black whitespace-nowrap" htmlFor="reg-email">
          {t('course.schoolEmail')}:
        </label>
        <input
          id="reg-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 text-base focus:outline-none focus:ring-2 focus:ring-[#214C50]"
          required
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-2xl bg-[#214C50] px-10 py-3 text-lg font-bold text-white shadow hover:bg-[#488B90] transition disabled:opacity-50"
        >
          {submitting ? t('course.saving') : t('course.submitRegistration')}
        </button>
      </div>

      <span className="h-px w-full bg-gray-200" />

      <p className="text-sm text-gray-600">
        {t('course.registrationContactNote')}
      </p>
    </form>
  )
}
