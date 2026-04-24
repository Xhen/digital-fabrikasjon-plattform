'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createProject } from '@/lib/project/actions'
import { useTranslation } from '@/providers/LanguageProvider'
import type { TagRef } from '@/lib/sanity/queries/project'

interface Props {
  organizationId: string
  organizationSlug: string
  categories?: TagRef[]
  technologyTags?: TagRef[]
}

export default function RegisterProjectForm({ organizationId, organizationSlug, categories = [], technologyTags = [] }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      const formData = new FormData(e.currentTarget)
      formData.set('organizationId', organizationId)
      const { id } = await createProject(formData)
      router.push(`/${organizationSlug}/projects/${id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputClass = 'bg-gray-200 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#488B90]'
  const labelClass = 'block text-xl mb-2 text-left'

  return (
    <div className="flex justify-center mt-10 sm:mt-16 px-4 pb-14">
      <form onSubmit={handleSubmit} className="grid gap-y-6 max-w-[520px] w-full">
        <p className="mb-2 text-lg font-normal">
          {t('project.registerIntro')}
        </p>

        {/* Prosjektnavn */}
        <div>
          <label htmlFor="reg-title" className={labelClass}>{t('project.fieldTitle')}:</label>
          <input id="reg-title" name="title" type="text" required className={inputClass} placeholder="Birdhouse" />
        </div>

        {/* Synlighet */}
        <div>
          <p className={labelClass}>Ønsker du at prosjektet ditt skal være tilgjengelig for andre?</p>
          <div className="flex gap-6 mt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="visibility" value="private" defaultChecked className="accent-[#214C50]" />
              <span>Privat</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="visibility" value="public" className="accent-[#214C50]" />
              <span>Offentlig</span>
            </label>
          </div>
        </div>

        {/* Navn på medlemmer */}
        <div>
          <label htmlFor="reg-candidates" className={labelClass}>Navn på medlemmer:</label>
          <input
            id="reg-candidates"
            name="candidates"
            type="text"
            className={inputClass}
            placeholder="Marianne, Jonas, Jennifer"
          />
          <p className="mt-1 text-sm text-gray-500">{t('project.fieldCandidatesHint')}</p>
        </div>

        {/* Passord */}
        <div>
          <label htmlFor="reg-password" className={labelClass}>Lag ett passord:</label>
          <p className="mb-2 text-sm text-gray-600">{t('project.fieldPasswordHint')}</p>
          <div className="relative w-full">
            <input
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              placeholder="Minst 8 tegn"
              className={`${inputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-600 hover:text-gray-800"
              aria-label={showPassword ? t('project.hidePassword') : t('project.showPassword')}
            >
              {showPassword ? 'Skjul' : 'Vis'}
            </button>
          </div>
        </div>

        {/* Velg teknologi */}
        {technologyTags.length > 0 && (
          <div>
            <label className={labelClass}>{t('project.fieldTechnologies')}:</label>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {technologyTags.map((tag) => (
                <label key={tag._id} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" name="technologies" value={tag._id} className="accent-[#214C50]" />
                  <span className="text-sm">{tag.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Velg kategori */}
        {categories.length > 0 && (
          <div>
            <label htmlFor="reg-category" className={labelClass}>{t('project.fieldCategory')}:</label>
            <select id="reg-category" name="projectCategory" className={inputClass}>
              <option value="">{t('project.fieldCategoryPlaceholder')}</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        {error && <p className="text-red-600 text-sm text-center">{error}</p>}

        <div className="flex justify-center mt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-2xl bg-[#214C50] px-10 py-3 text-lg font-bold text-white shadow-md hover:bg-[#488B90] disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? t('common.loading') : t('project.submitRegister')}
          </button>
        </div>
      </form>
    </div>
  )
}
