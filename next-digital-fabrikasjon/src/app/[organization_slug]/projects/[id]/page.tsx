import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProjectById } from '@/lib/sanity/queries/project'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import { getTranslations } from '@/lib/i18n'
import { getProjectAccess } from '@/lib/project/auth'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isAdmin } from '@/lib/auth/roles'

interface Props {
  params: Promise<{ organization_slug: string; id: string }>
}

export default async function ProjectDetailPage({ params }: Props) {
  const { organization_slug, id } = await params
  const { t } = await getTranslations()

  const project = await getProjectById(id)
  if (!project) notFound()

  // Tilgangskontroll: ikke-godkjente prosjekter krever prosjekt-cookie eller admin
  if (project.status !== 'approved') {
    const [projectAccessId, adminUser] = await Promise.all([
      getProjectAccess(project.slug.current),
      getCurrentUserWithRole(),
    ])
    const hasProjectAccess = projectAccessId === project._id
    const hasAdminAccess = isAdmin(adminUser?.role ?? null)
    if (!hasProjectAccess && !hasAdminAccess) notFound()
  }

  const imageUrl = project.coverImage?.asset?.url

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <Header
        title={project.title.toUpperCase()}
        heroImage={imageUrl ? { url: imageUrl, bgColor: project.backgroundColor ?? '#FFE8C2' } : undefined}
      />

      <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href={`/${organization_slug}/projects`}
            className="text-sm font-semibold text-[#214C50] hover:underline"
          >
            ← {t('project.listTitle')}
          </Link>
          <Link
            href={`/${organization_slug}/projects/${id}/edit`}
            className="bg-[#E69138] text-white font-semibold px-6 py-2 rounded-lg hover:bg-[#d47e20] transition-colors"
          >
            {t('project.editBtn')}
          </Link>
        </div>

        <div className="flex flex-col gap-10">
          {/* 2. Beskrivelse av prosjektet */}
          {project.description && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionDescription')}</h2>
              <div
                className="prose prose-p:my-1 prose-p:leading-normal max-w-none"
                dangerouslySetInnerHTML={{ __html: project.description }}
              />
            </section>
          )}

          {/* 3. Arbeidsfiler */}
          {(project.attachments ?? []).length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionFiles')}</h2>
              <ul className="flex flex-col gap-2">
                {project.attachments!.map((file) => (
                  <li key={file._key}>
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#214C50] hover:underline font-medium"
                    >
                      <span>📎</span>
                      {file.filename || t('project.downloadFile')}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 4. Arbeidsprosessen */}
          {project.processDescription && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionProcess')}</h2>
              <div
                className="prose prose-p:my-1 prose-p:leading-normal max-w-none"
                dangerouslySetInnerHTML={{ __html: project.processDescription }}
              />
            </section>
          )}

          {/* 5. Resultat */}
          {project.resultDescription && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionResult')}</h2>
              <div
                className="prose prose-p:my-1 prose-p:leading-normal max-w-none"
                dangerouslySetInnerHTML={{ __html: project.resultDescription }}
              />
            </section>
          )}

          {/* Fallback */}
          {!project.description && !project.processDescription && !project.resultDescription
            && !imageUrl && (project.attachments ?? []).length === 0 && (
            <p className="text-gray-500 text-center py-12">{t('project.noContent')}</p>
          )}
        </div>
      </div>
    </MainWrapper>
  )
}
