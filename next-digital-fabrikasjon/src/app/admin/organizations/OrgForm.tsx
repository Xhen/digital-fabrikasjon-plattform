'use client'

import { useState } from 'react'
import { createOrganization, updateOrganization } from './actions'
import { useTranslation } from '@/providers/LanguageProvider'

interface OrgFormProps {
  /** If provided, form is in edit mode */
  orgId?: string
  initialName?: string
  initialUrl?: string
  onDone?: () => void
}

export function OrgForm({ orgId, initialName = '', initialUrl = '', onDone }: OrgFormProps) {
  const { t } = useTranslation()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [slug, setSlug] = useState('')
  const isEdit = !!orgId

  function toSlug(value: string) {
    return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    try {
      if (isEdit) {
        await updateOrganization(orgId, formData)
      } else {
        await createOrganization(formData)
        ;(e.target as HTMLFormElement).reset()
      }
      onDone?.()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'w-full rounded-lg border border-[#C2D8DA] bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#488B90]'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#214C50]">{t('admin.orgName')}</label>
          <input
            name="name"
            type="text"
            defaultValue={initialName}
            placeholder="Fablab Oslo"
            required
            onChange={!isEdit ? (e) => setSlug(toSlug(e.target.value)) : undefined}
            className={inputClass}
          />
        </div>
        {!isEdit && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-[#214C50]">Slug</label>
            <input
              name="slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(toSlug(e.target.value))}
              placeholder="fablab-oslo"
              required
              className={inputClass}
            />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#214C50]">{t('admin.orgUrl')}</label>
          <input
            name="url"
            type="url"
            defaultValue={initialUrl}
            placeholder="https://fablab.no"
            required
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#214C50] px-5 py-2 text-sm font-bold text-white hover:bg-[#488B90] transition disabled:opacity-50"
        >
          {loading ? '…' : isEdit ? t('admin.orgSave.btn') : t('admin.orgCreate.btn')}
        </button>
        {onDone && (
          <button
            type="button"
            onClick={onDone}
            className="rounded-lg border border-gray-300 bg-white px-5 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            {t('common.cancel')}
          </button>
        )}
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}
