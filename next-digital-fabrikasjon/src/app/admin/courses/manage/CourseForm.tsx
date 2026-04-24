'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createCourse, updateCourse } from '@/lib/course/actions'

interface QuizQuestion {
  question: string
  options: string[]
  correctOptionIndex: number
  explanation?: string
}

interface InitialValues {
  title?: string
  courseType?: string
  mandatory?: boolean
  externalUrl?: string
  description?: string
  passingScore?: number
  quizQuestions?: QuizQuestion[]
}

interface Props {
  courseId?: string
  initialValues?: InitialValues
  organizations?: { _id: string; name: string }[]
}

function emptyQuestion(): QuizQuestion {
  return { question: '', options: ['', ''], correctOptionIndex: 0, explanation: '' }
}

export function CourseForm({ courseId, initialValues = {}, organizations = [] }: Props) {
  const [courseType, setCourseType] = useState(initialValues.courseType ?? 'digital')
  const [questions, setQuestions] = useState<QuizQuestion[]>(initialValues.quizQuestions ?? [])
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()])
  }

  function removeQuestion(qi: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== qi))
  }

  function updateQuestion(qi: number, field: keyof QuizQuestion, value: unknown) {
    setQuestions((prev) => prev.map((q, i) => i === qi ? { ...q, [field]: value } : q))
  }

  function addOption(qi: number) {
    setQuestions((prev) => prev.map((q, i) => {
      if (i !== qi || q.options.length >= 6) return q
      return { ...q, options: [...q.options, ''] }
    }))
  }

  function removeOption(qi: number, oi: number) {
    setQuestions((prev) => prev.map((q, i) => {
      if (i !== qi || q.options.length <= 2) return q
      const newOptions = q.options.filter((_, j) => j !== oi)
      const newCorrect = q.correctOptionIndex >= oi
        ? Math.max(0, q.correctOptionIndex - 1)
        : q.correctOptionIndex
      return { ...q, options: newOptions, correctOptionIndex: newCorrect }
    }))
  }

  function updateOption(qi: number, oi: number, value: string) {
    setQuestions((prev) => prev.map((q, i) => {
      if (i !== qi) return q
      const newOptions = q.options.map((o, j) => j === oi ? value : o)
      return { ...q, options: newOptions }
    }))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    formData.set('quizQuestionsJson', JSON.stringify(questions))
    startTransition(async () => {
      try {
        if (courseId) {
          await updateCourse(courseId, formData)
        } else {
          await createCourse(formData)
        }
        router.push('/admin/courses/manage')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Noe gikk galt')
      }
    })
  }

  const inputClass = 'w-full rounded-lg border border-[#C2D8DA] bg-white px-3 py-2 text-sm focus:border-[#488B90] focus:outline-none'
  const labelClass = 'block text-sm font-semibold text-[#214C50] mb-1'

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl flex flex-col gap-6">
      {error && <p className="rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700">{error}</p>}

      {/* Organisasjon (kun for super-admin) */}
      {organizations.length > 0 && (
        <div>
          <label className={labelClass}>Organisasjon *</label>
          <select name="organizationId" required className={inputClass}>
            <option value="">Velg organisasjon...</option>
            {organizations.map((org) => (
              <option key={org._id} value={org._id}>{org.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Tittel */}
      <div>
        <label className={labelClass}>Tittel *</label>
        <input name="title" required defaultValue={initialValues.title} className={inputClass} />
      </div>

      {/* Kurstype */}
      <div>
        <label className={labelClass}>Kurstype</label>
        <select
          name="courseType"
          value={courseType}
          onChange={(e) => setCourseType(e.target.value)}
          className={inputClass}
        >
          <option value="digital">Digital</option>
          <option value="physical">Fysisk</option>
        </select>
      </div>

      {/* Digital-spesifikke felt */}
      {courseType === 'digital' && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="mandatory"
            name="mandatory"
            defaultChecked={initialValues.mandatory}
            className="h-4 w-4 accent-[#214C50]"
          />
          <label htmlFor="mandatory" className="text-sm font-semibold text-[#214C50]">Obligatorisk kurs</label>
        </div>
      )}

      {/* Physical-spesifikke felt */}
      {courseType === 'physical' && (
        <div>
          <label className={labelClass}>Ekstern URL (påkrevd for fysisk kurs)</label>
          <input
            name="externalUrl"
            type="url"
            required
            defaultValue={initialValues.externalUrl}
            placeholder="https://..."
            className={inputClass}
          />
        </div>
      )}

      {/* Beskrivelse */}
      <div>
        <label className={labelClass}>Beskrivelse</label>
        <textarea name="description" rows={3} defaultValue={initialValues.description} className={inputClass} />
      </div>

      {/* Quiz – kun for digital */}
      {courseType === 'digital' && (
        <div className="flex flex-col gap-4">
          <div className="border-t border-[#C2D8DA] pt-4">
            <h2 className="text-lg font-bold text-[#214C50] mb-4">Quiz-spørsmål</h2>

            {/* Beståttgrense */}
            <div className="mb-4 max-w-xs">
              <label className={labelClass}>Beståttgrense (%)</label>
              <input
                name="passingScore"
                type="number"
                min={1}
                max={100}
                defaultValue={initialValues.passingScore ?? 70}
                className={inputClass}
              />
            </div>

            {/* Spørsmålsliste */}
            {questions.map((q, qi) => (
              <div key={qi} className="bg-[#F5F0E8] rounded-xl p-4 mb-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#214C50]">Spørsmål {qi + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeQuestion(qi)}
                    className="text-xs text-red-600 hover:text-red-800 font-semibold"
                  >
                    Fjern spørsmål
                  </button>
                </div>

                <div>
                  <label className={labelClass}>Spørsmål *</label>
                  <input
                    value={q.question}
                    onChange={(e) => updateQuestion(qi, 'question', e.target.value)}
                    required
                    className={inputClass}
                    placeholder="Skriv inn spørsmål..."
                  />
                </div>

                <div>
                  <label className={labelClass}>Svaralternativer (merk riktig svar)</label>
                  <div className="flex flex-col gap-2">
                    {q.options.map((opt, oi) => (
                      <div key={oi} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={q.correctOptionIndex === oi}
                          onChange={() => updateQuestion(qi, 'correctOptionIndex', oi)}
                          className="h-4 w-4 accent-[#214C50] flex-shrink-0"
                          title="Riktig svar"
                        />
                        <input
                          value={opt}
                          onChange={(e) => updateOption(qi, oi, e.target.value)}
                          required
                          className="flex-1 rounded-lg border border-[#C2D8DA] bg-white px-3 py-1.5 text-sm focus:border-[#488B90] focus:outline-none"
                          placeholder={`Alternativ ${oi + 1}`}
                        />
                        {q.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(qi, oi)}
                            className="text-xs text-red-500 hover:text-red-700 font-semibold flex-shrink-0"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {q.options.length < 6 && (
                    <button
                      type="button"
                      onClick={() => addOption(qi)}
                      className="mt-2 text-xs text-[#488B90] hover:text-[#214C50] font-semibold"
                    >
                      + Legg til alternativ
                    </button>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Forklaring (vises etter svar, valgfritt)</label>
                  <textarea
                    value={q.explanation}
                    onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)}
                    rows={2}
                    className={inputClass}
                    placeholder="Forklar hvorfor svaret er riktig..."
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addQuestion}
              className="rounded-lg border-2 border-dashed border-[#488B90] px-4 py-2 text-sm font-semibold text-[#488B90] hover:bg-[#C2D8DA]/30 transition w-full"
            >
              + Legg til spørsmål
            </button>
          </div>
        </div>
      )}

      {/* Lagre / Avbryt */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-[#214C50] px-5 py-2 text-sm font-bold text-white hover:bg-[#488B90] transition disabled:opacity-50"
        >
          {isPending ? 'Lagrer...' : 'Lagre'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/courses/manage')}
          className="rounded-lg border border-[#C2D8DA] px-5 py-2 text-sm font-semibold text-[#214C50] hover:bg-[#C2D8DA]/40 transition"
        >
          Avbryt
        </button>
      </div>
    </form>
  )
}
