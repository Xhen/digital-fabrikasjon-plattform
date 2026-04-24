'use client'

import { useState } from 'react'
import Link from 'next/link'
import { submitQuiz } from '@/lib/course/quiz'
import type { QuizQuestion } from '@/lib/sanity/queries/course'
import { useTranslation } from '@/providers/LanguageProvider'

interface QuizFormProps {
  orgSlug: string
  courseSlug: string
  courseTitle: string
  questions: QuizQuestion[]
  passingScore: number
}

export function QuizForm({
  orgSlug,
  courseSlug,
  courseTitle,
  questions,
  passingScore,
}: QuizFormProps) {
  const { t } = useTranslation()
  const [answers, setAnswers] = useState<(number | null)[]>(
    Array(questions.length).fill(null)
  )
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{
    passed: boolean
    score: number
    total: number
    percentage: number
  } | null>(null)

  const allAnswered = answers.every((a) => a !== null)

  async function handleSubmit() {
    if (!allAnswered) return
    setSubmitting(true)
    try {
      const res = await submitQuiz(orgSlug, courseSlug, answers as number[], '')
      setResult(res)
    } finally {
      setSubmitting(false)
    }
  }

  function handleRetry() {
    setAnswers(Array(questions.length).fill(null))
    setResult(null)
  }

  function getOptionClass(q: QuizQuestion, qIndex: number, optIndex: number): string {
    if (!result) {
      return answers[qIndex] === optIndex
        ? 'bg-[#214C50] text-white'
        : 'bg-[#C2D8DA] text-[#214C50] hover:bg-[#9FBBBE]'
    }
    const isCorrect = optIndex === q.correctOptionIndex
    const isSelected = answers[qIndex] === optIndex
    if (isCorrect) return 'bg-green-600 text-white'
    if (isSelected && !isCorrect) return 'bg-red-500 text-white'
    return 'bg-[#C2D8DA] text-[#214C50] opacity-50'
  }

  return (
    <div>
      <div className="flex flex-col gap-2 mb-8">
        <h2 className="text-2xl font-bold">{t('course.quizTitle')} – {courseTitle}</h2>
        <span className="h-1 w-full bg-[#488B90]" />
      </div>

      <p className="mb-8 ml-4 text-lg font-medium text-black">
        {t('course.quizIntro', { n: questions.length, pct: passingScore })}
      </p>

      <div className="ml-4 w-full max-w-4xl space-y-8">
        {questions.map((q, i) => (
          <div key={q._key} className="flex flex-col gap-4">
            <p className="text-lg font-semibold text-black">
              {t('course.questionLabel', { n: i + 1 })} {q.question}
            </p>

            <div className="flex flex-wrap gap-4">
              {q.options.map((option, optIndex) => (
                <button
                  key={optIndex}
                  type="button"
                  disabled={!!result}
                  onClick={() => {
                    if (result) return
                    const updated = [...answers]
                    updated[i] = optIndex
                    setAnswers(updated)
                  }}
                  className={`rounded-lg px-10 py-3 text-base font-bold shadow-sm transition ${getOptionClass(q, i, optIndex)} disabled:cursor-default`}
                >
                  {option}
                </button>
              ))}
            </div>

            {result && q.explanation && (
              <p className="text-sm text-gray-600 italic mt-1">{q.explanation}</p>
            )}
          </div>
        ))}
      </div>

      {/* Submit button or result */}
      {!result ? (
        <div className="mt-12 ml-4 flex">
          <button
            onClick={handleSubmit}
            disabled={!allAnswered || submitting}
            className="rounded-md bg-[#214C50] px-8 py-3 text-white shadow hover:bg-[#122B2D] transition disabled:opacity-40"
          >
            {submitting ? t('course.checking') : t('course.checkAnswers')}
          </button>
        </div>
      ) : (
        <div className="mt-12 ml-4 flex flex-col gap-4">
          <div className={`text-2xl font-bold ${result.passed ? 'text-green-700' : 'text-red-600'}`}>
            {result.passed ? t('course.passed') : t('course.failed')}
          </div>
          <p className="text-lg text-black">
            {t('course.resultLabel', { score: result.score, total: result.total, pct: result.percentage })}
          </p>
          <p className="text-sm text-gray-500">
            {t('course.passingNote', { pct: passingScore })}
          </p>

          {result.passed ? (
            <Link
              href={`/${orgSlug}/courses/${courseSlug}/registration`}
              className="w-fit rounded-2xl bg-[#214C50] px-10 py-3 text-base font-bold text-white shadow hover:bg-[#488B90] transition"
            >
              {t('course.goToRegistration')} →
            </Link>
          ) : (
            <button
              onClick={handleRetry}
              className="w-fit rounded-2xl bg-[#E69138] px-10 py-3 text-base font-bold text-white shadow hover:bg-[#d47e20] transition"
            >
              {t('course.tryAgain')}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
