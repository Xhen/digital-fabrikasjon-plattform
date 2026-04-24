'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { updateProject } from '@/lib/project/actions'
import { logoutFromProject } from '@/lib/project/auth'
import { useTranslation } from '@/providers/LanguageProvider'
import RichTextEditor from '@/components/ui/RichTextEditor'
import type { TagRef } from '@/lib/sanity/queries/project'

const DEFAULT_BG_COLOR = '#DBD6C2'
const PRESET_COLORS = ['#DBD6C2', '#C2D8DA', '#C8DBC2', '#FFE8C2', '#E8C2C2', '#C2C2E8']

function generateSemesters(spring: string, fall: string): string[] {
  const semesters: string[] = []
  for (let year = 2024; year <= 2030; year++) {
    semesters.push(`${spring} ${year}`, `${fall} ${year}`)
  }
  return semesters
}

interface Props {
  projectId: string
  projectSlug: string
  organizationSlug: string
  initialTitle: string
  initialImageUrl?: string
  initialVisibility?: string
  initialCandidates?: string
  initialTechnologies?: TagRef[]
  initialProjectCategory?: TagRef
  initialSemester?: string
  initialBackgroundColor?: string
  initialDescription?: string
  initialProcessDescription?: string
  initialResultDescription?: string
  onImageChange?: (url: string) => void
  onColorChange?: (color: string) => void
  categories?: TagRef[]
  technologyTags?: TagRef[]
}

export default function EditProjectForm({
  projectId,
  projectSlug,
  organizationSlug,
  initialTitle,
  initialImageUrl,
  initialVisibility = 'private',
  initialCandidates = '',
  initialTechnologies = [],
  initialProjectCategory,
  initialSemester = '',
  initialBackgroundColor = '',
  onImageChange,
  onColorChange,
  initialDescription = '',
  initialProcessDescription = '',
  initialResultDescription = '',
  categories = [],
  technologyTags = [],
}: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const [bgColor, setBgColor] = useState(initialBackgroundColor || DEFAULT_BG_COLOR)

  function handleColorChange(color: string) {
    setBgColor(color)
    onColorChange?.(color)
  }
  const [imagePreview, setImagePreview] = useState<string | null>(initialImageUrl ?? null)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setImagePreview(url)
    onImageChange?.(url)
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setIsSaving(true)
    try {
      const formData = new FormData(e.currentTarget)
      await updateProject(projectId, formData)
      router.push(`/${organizationSlug}/projects/${projectId}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setIsSaving(false)
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true)
    await logoutFromProject(projectSlug)
    router.push(`/${organizationSlug}/projects`)
  }

  const inputClass = 'bg-gray-200 rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-[#488B90]'
  const labelClass = 'block text-xl text-black text-left mb-3'

  return (
    <div className="flex justify-center px-4 pb-14 pt-8">
      <div className="w-full max-w-[980px]">
        <p className="font-normal text-lg text-left mb-8">
          Her skal du oppdatere informasjonen på prosjektet ditt ved å fylle inn informasjon og bilder i tekstboksene.
          Ved ferdig oppdatering trykk på lagre og logg ut.
        </p>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 md:gap-x-10 md:gap-y-4 md:grid-cols-2">
          {/* VENSTRE KOLONNE */}
          <div className="flex flex-col gap-4">
            {/* Prosjektnavn */}
            <div>
              <label className={labelClass}>Prosjektnavn:</label>
              <input
                name="title"
                type="text"
                defaultValue={initialTitle}
                className={inputClass}
                placeholder="Birdhouse"
              />
            </div>

            {/* Prosjektbilde */}
            <div>
              <label className={labelClass}>Prosjektbilde (Utviklet produkt):</label>
              <input
                ref={fileInputRef}
                name="coverImage"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-gray-200 rounded px-3 py-2 w-full text-left hover:bg-gray-300 transition-colors"
              >
                {imagePreview ? '✓ Bilde valgt – klikk for å bytte' : '+ Legg til bilde'}
              </button>
              {imagePreview && (
                <div className="mt-3 relative w-full aspect-video rounded-lg overflow-hidden">
                  <Image src={imagePreview} alt="Forhåndsvisning" fill className="object-cover" />
                </div>
              )}
            </div>

            {/* Bakgrunnsfarge */}
            <div>
              <label className={labelClass}>Bakgrunnsfarge for prosjektet:</label>
              <input type="hidden" name="backgroundColor" value={bgColor} />
              <div className="flex items-center gap-3 flex-wrap">
                {/* Color picker */}
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="h-10 w-14 rounded cursor-pointer border border-gray-300 bg-transparent p-0.5"
                  aria-label="Velg farge"
                />
                {/* Preset swatches */}
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleColorChange(color)}
                    className="h-8 w-8 rounded-full border-2 transition-transform hover:scale-110"
                    style={{
                      backgroundColor: color,
                      borderColor: bgColor === color ? '#214C50' : 'transparent',
                    }}
                    aria-label={color}
                  />
                ))}
                <span className="text-sm text-gray-500 font-mono">{bgColor}</span>
              </div>
              {/* Live preview */}
              <div
                className="mt-2 h-8 w-full rounded"
                style={{ backgroundColor: bgColor }}
              />
            </div>

            {/* Synlighet */}
            <div>
              <p className={labelClass}>
                Ønsker du at prosjektet ditt skal være tilgjengelig for andre?
              </p>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-lg cursor-pointer">
                  <input
                    type="radio"
                    name="visibility"
                    value="private"
                    defaultChecked={initialVisibility === 'private'}
                    className="h-5 w-5 accent-[#214C50]"
                  />
                  <span>Privat</span>
                </label>
                <label className="flex items-center gap-2 text-lg cursor-pointer">
                  <input
                    type="radio"
                    name="visibility"
                    value="public"
                    defaultChecked={initialVisibility === 'public'}
                    className="h-5 w-5 accent-[#214C50]"
                  />
                  <span>Offentlig</span>
                </label>
              </div>
            </div>

            {/* Navn på medlemmer */}
            <div>
              <label className={labelClass}>Navn på medlemmer:</label>
              <textarea
                name="candidates"
                defaultValue={initialCandidates}
                className={`${inputClass} min-h-[80px]`}
                placeholder="Ola Nordmann, Kari Nordmann"
              />
            </div>

            {/* Velg teknologi */}
            <div>
              <label className={labelClass}>Velg teknologi:</label>
              <div className="grid grid-cols-2 gap-2">
                {technologyTags.map((tag) => (
                  <label key={tag._id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      name="technologies"
                      value={tag._id}
                      defaultChecked={initialTechnologies.some((t) => t._id === tag._id)}
                      className="accent-[#214C50]"
                    />
                    <span className="text-sm">{tag.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Velg kategori */}
            <div>
              <label className={labelClass}>Velg kategori:</label>
              <select name="projectCategory" defaultValue={initialProjectCategory?._id ?? ''} className={inputClass}>
                <option value="">Velg kategori</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Dato / semester */}
            <div>
              <label className={labelClass}>Legg til dato for prosjektet:</label>
              <select name="semester" defaultValue={initialSemester} className={inputClass}>
                <option value="">Velg periode</option>
                {generateSemesters(t('common.spring'), t('common.fall')).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* HØYRE KOLONNE */}
          <div className="flex flex-col gap-4">
            {/* Arbeidsfiler */}
            <div>
              <label className={labelClass}>Legg til arbeidsfiler:</label>
              <input
                type="file"
                name="newAttachments"
                multiple
                className="w-full text-sm text-gray-600 file:mr-3 file:rounded file:border-0 file:bg-gray-200 file:px-3 file:py-2 file:text-sm hover:file:bg-gray-300"
              />
            </div>

            {/* Beskrivelse av prosjektet */}
            <div>
              <label className={labelClass}>Beskrivelse av prosjektet:</label>
              <RichTextEditor
                name="description"
                defaultValue={initialDescription}
                placeholder="(Hva, hvorfor, hvordan)"
              />
            </div>

            {/* Beskrivelse av arbeidsprosessen */}
            <div>
              <label className={labelClass}>Beskrivelse av arbeidsprosessen:</label>
              <RichTextEditor
                name="processDescription"
                defaultValue={initialProcessDescription}
                placeholder="(Bruk av teknologi, utvikling)"
              />
            </div>

            {/* Beskrivelse av resultatet */}
            <div>
              <label className={labelClass}>Beskrivelse av resultatet:</label>
              <RichTextEditor
                name="resultDescription"
                defaultValue={initialResultDescription}
                placeholder="(Prototype, funn)"
              />
            </div>
          </div>

          {error && (
            <div className="md:col-span-2">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          {/* KNAPPER NEDERST */}
          <div className="md:col-span-2 flex justify-center gap-4 mt-6 flex-wrap">
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#E69138] text-white font-semibold px-10 py-3 rounded-lg hover:bg-[#d47e20] transition-colors disabled:opacity-60"
            >
              {isSaving ? t('common.loading') : t('project.submitSave')}
            </button>
            <Link
              href={`/${organizationSlug}/projects/${projectId}`}
              className="bg-[#214C50] text-white font-semibold px-10 py-3 rounded-lg hover:bg-[#488B90] transition-colors"
            >
              {t('project.viewBtn')}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="bg-gray-200 text-gray-800 font-semibold px-10 py-3 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-60"
            >
              {isLoggingOut ? '…' : t('project.logoutWithoutSaving')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
