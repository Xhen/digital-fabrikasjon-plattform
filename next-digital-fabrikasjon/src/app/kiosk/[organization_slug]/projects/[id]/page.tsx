import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getProjectById } from '@/lib/sanity/queries/project'
import MainWrapper from '@/components/templates/MainWrapper'
import KioskHeader from '@/components/ui/KioskHeader'
import { getTranslations } from '@/lib/i18n'

interface Props {
  params: Promise<{ organization_slug: string; id: string }>
}

export default async function KioskProjectDetailPage({ params }: Props) {
  const { organization_slug, id } = await params
  const { t } = await getTranslations()

  const project = await getProjectById(id)
  if (!project || project.status !== 'approved') notFound()

  const imageUrl = project.coverImage?.asset?.url

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <KioskHeader
        orgSlug={organization_slug}
        title={project.title.toUpperCase()}
        heroImage={imageUrl ? { url: imageUrl, bgColor: project.backgroundColor ?? '#FFE8C2' } : undefined}
      />

      <div className="mx-auto w-full max-w-5xl px-4 pb-12 pt-6">
        <div className="mb-6">
          <Link
            href={`/kiosk/${organization_slug}/projects/list`}
            className="text-sm font-semibold text-[#214C50] hover:underline"
          >
            ← {t('project.listTitle')}
          </Link>
        </div>

        <div className="flex flex-col gap-10">
          {(project.candidates ?? []).length > 0 && (
            <section>
              <h2 className="text-2xl font-bold mb-2">{t('project.sectionMembers')}</h2>
              <p className="text-lg">{project.candidates!.join(', ')}</p>
            </section>
          )}

          {project.description && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionDescription')}</h2>
              <div className="prose prose-p:my-1 prose-p:leading-normal max-w-none" dangerouslySetInnerHTML={{ __html: project.description }} />
            </section>
          )}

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

          {project.processDescription && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionProcess')}</h2>
              <div className="prose prose-p:my-1 prose-p:leading-normal max-w-none" dangerouslySetInnerHTML={{ __html: project.processDescription }} />
            </section>
          )}

          {project.resultDescription && (
            <section>
              <h2 className="text-2xl font-bold mb-3">{t('project.sectionResult')}</h2>
              <div className="prose prose-p:my-1 prose-p:leading-normal max-w-none" dangerouslySetInnerHTML={{ __html: project.resultDescription }} />
            </section>
          )}

          {!project.description && !project.processDescription && !project.resultDescription
            && !imageUrl && (project.attachments ?? []).length === 0 && (
            <p className="text-gray-500 text-center py-12">{t('project.noContent')}</p>
          )}
        </div>
      </div>
    </MainWrapper>
  )
}
