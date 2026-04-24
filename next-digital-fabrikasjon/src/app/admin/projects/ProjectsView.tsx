'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslation } from '@/providers/LanguageProvider'
import { adminUpdateProjectStatus, adminSetProjectPassword } from '@/lib/project/actions'
import { Pagination } from '@/components/admin/Pagination'

interface ProjectRow {
  _id: string
  title: string
  slug: { current: string }
  status: string
  organization: { name: string; slug: { current: string } }
  _createdAt: string
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-700',
}

interface Props {
  projects: ProjectRow[]
  total: number
  page: number
  pageSize: number
}

function ActionButtons({ projectId, status, orgSlug }: { projectId: string; status: string; orgSlug: string }) {
  const { t } = useTranslation()
  const [isPending, startTransition] = useTransition()
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState(false)
  const router = useRouter()

  function handleApprove() {
    startTransition(async () => {
      await adminUpdateProjectStatus(projectId, 'approved')
      router.refresh()
    })
  }

  function handleReject() {
    startTransition(async () => {
      await adminUpdateProjectStatus(projectId, 'rejected')
      router.refresh()
    })
  }

  function handleSetPassword() {
    setPasswordError(null)
    setPasswordSuccess(false)
    startTransition(async () => {
      try {
        await adminSetProjectPassword(projectId, newPassword)
        setPasswordSuccess(true)
        setNewPassword('')
        setTimeout(() => { setShowPasswordForm(false); setPasswordSuccess(false) }, 1500)
      } catch (e) {
        setPasswordError(e instanceof Error ? e.message : 'Feil')
      }
    })
  }

  return (
    <td className="px-4 py-3">
      <div className="flex gap-2 flex-wrap items-start">
        <Link
          href={`/${orgSlug}/projects/${projectId}`}
          className="rounded-lg bg-[#214C50] px-3 py-1 text-xs font-bold text-white hover:bg-[#488B90] transition"
        >
          {t('admin.viewBtn')}
        </Link>
        {status !== 'approved' && (
          <button
            onClick={handleApprove}
            disabled={isPending}
            className="rounded-lg bg-green-600 px-3 py-1 text-xs font-bold text-white hover:bg-green-700 transition disabled:opacity-50"
          >
            {t('project.approve')}
          </button>
        )}
        {status !== 'rejected' && (
          <button
            onClick={handleReject}
            disabled={isPending}
            className="rounded-lg bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700 transition disabled:opacity-50"
          >
            {t('project.reject')}
          </button>
        )}
        <button
          onClick={() => { setShowPasswordForm((v) => !v); setPasswordError(null); setPasswordSuccess(false) }}
          className="rounded-lg bg-[#488B90] px-3 py-1 text-xs font-bold text-white hover:bg-[#214C50] transition"
        >
          🔑 Passord
        </button>
      </div>
      {showPasswordForm && (
        <div className="mt-2 flex flex-col gap-1">
          <div className="flex gap-1">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Nytt passord (min 8 tegn)"
              className="rounded border border-[#C2D8DA] px-2 py-1 text-xs w-44 focus:outline-none focus:border-[#488B90]"
              minLength={8}
            />
            <button
              onClick={handleSetPassword}
              disabled={isPending || newPassword.length < 8}
              className="rounded bg-[#214C50] px-2 py-1 text-xs font-bold text-white hover:bg-[#488B90] transition disabled:opacity-50"
            >
              Lagre
            </button>
          </div>
          {passwordError && <p className="text-xs text-red-600">{passwordError}</p>}
          {passwordSuccess && <p className="text-xs text-green-600">Passord oppdatert!</p>}
        </div>
      )}
    </td>
  )
}

export function ProjectsView({ projects, total, page, pageSize }: Props) {
  const { t } = useTranslation()

  const STATUS_LABELS: Record<string, string> = {
    pending: t('project.status.pending'),
    approved: t('project.status.approved'),
    rejected: t('project.status.rejected'),
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#214C50] mb-8">{t('nav.projects')}</h1>

      {projects.length === 0 ? (
        <p className="text-gray-500">{t('admin.noProjects')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-[#C2D8DA] text-[#214C50]">
                <th className="px-4 py-3 text-left font-semibold">{t('admin.colTitle')}</th>
                <th className="px-4 py-3 text-left font-semibold">Slug</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.projects.colOrg')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.colStatus')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.projects.colCreated')}</th>
                <th className="px-4 py-3 text-left font-semibold">{t('admin.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p._id} className="border-b border-[#C2D8DA] hover:bg-[#C2D8DA]/30">
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{p.slug?.current ?? '–'}</td>
                  <td className="px-4 py-3 text-gray-600">{p.organization?.name ?? '–'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_COLORS[p.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {STATUS_LABELS[p.status] ?? p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(p._createdAt).toLocaleDateString('nb-NO')}
                  </td>
                  <ActionButtons projectId={p._id} status={p.status} orgSlug={p.organization?.slug?.current ?? ''} />
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination total={total} page={page} pageSize={pageSize} />
        </div>
      )}
    </div>
  )
}
