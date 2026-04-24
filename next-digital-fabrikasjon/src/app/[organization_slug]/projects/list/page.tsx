import Image from 'next/image'
import Link from 'next/link'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import { getPublicProjectsByOrganization, getProjectCategoriesByOrg, getTechnologyTagsByOrg } from '@/lib/sanity/queries/project'
import { getTranslations } from '@/lib/i18n'

const DEFAULT_BG = '#DBD6C2'

function generateSemesters(spring: string, fall: string): string[] {
  const list: string[] = []
  for (let y = 2020; y <= 2030; y++) {
    list.push(`${spring} ${y}`, `${fall} ${y}`)
  }
  return list
}

type Props = {
  params: Promise<{ organization_slug: string }>
  searchParams: Promise<{ category?: string; tech?: string; semester?: string }>
}

export default async function ProjectListPage({ params, searchParams }: Props) {
  const { organization_slug } = await params
  const { category, tech, semester } = await searchParams
  const { t } = await getTranslations()

  const [projects, categories, technologyTags] = await Promise.all([
    getPublicProjectsByOrganization(organization_slug, {
      category: category ?? '',
      tech: tech ?? '',
      semester: semester ?? '',
    }),
    getProjectCategoriesByOrg(organization_slug),
    getTechnologyTagsByOrg(organization_slug),
  ])

  const selectClass =
    'rounded-md bg-gray-200 px-8 py-2 text-sm font-medium text-black shadow-sm ring-1 ring-black/5 hover:bg-[#C7C7C7] focus:outline-none focus:ring-2 focus:ring-[#488B90]'

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={t('project.listingTitle')} />

      <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-6">
        <p className="font-normal text-lg text-left mb-10">{t('project.listingIntro')}</p>

        {/* Filters */}
        <form method="GET" className="flex flex-wrap gap-7 mb-10">
          <select name="category" defaultValue={category ?? ''} className={selectClass}>
            <option value="">{t('project.filterCategory')}</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>

          <select name="tech" defaultValue={tech ?? ''} className={selectClass}>
            <option value="">{t('project.filterTech')}</option>
            {technologyTags.map((tag) => (
              <option key={tag._id} value={tag._id}>{tag.name}</option>
            ))}
          </select>

          <select name="semester" defaultValue={semester ?? ''} className={selectClass}>
            <option value="">{t('project.filterSemester')}</option>
            {generateSemesters(t('common.spring'), t('common.fall')).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            type="submit"
            className="rounded-md bg-[#214C50] px-8 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#488B90] transition"
          >
            {t('project.filterApply')}
          </button>

          {(category || tech || semester) && (
            <Link
              href={`/${organization_slug}/projects/list`}
              className="rounded-md border border-gray-300 px-8 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
            >
              {t('project.filterClear')}
            </Link>
          )}
        </form>

        {/* Project cards */}
        {projects.length === 0 ? (
          <p className="text-gray-500 text-center py-16">{t('project.noProjects')}</p>
        ) : (
          <div className="mt-6 space-y-8">
            {projects.map((project) => {
              const imageUrl = project.coverImage?.asset?.url
              const techStr = project.technologies?.map((t) => t.name).join(', ')
              const bg = project.backgroundColor
              const bgColor = (bg && /^#[0-9a-fA-F]{6}$/.test(bg)) ? bg : DEFAULT_BG

              return (
                <Link
                  key={project._id}
                  href={`/${organization_slug}/projects/${project._id}`}
                  className="block overflow-hidden rounded-2xl shadow-lg ring-1 ring-black/5 hover:ring-2 hover:ring-[#E69138] transition-all"
                  style={{ backgroundColor: bgColor }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-5">
                    {/* Left – project info */}
                    <div className="p-6 md:col-span-3 text-left">
                      <h2 className="text-4xl font-semibold tracking-wide text-black">
                        {project.title.toUpperCase()}
                      </h2>

                      <div className="mt-4 space-y-1 text-base text-black">
                        {project.orgName && (
                          <p className="font-semibold">{project.orgName}</p>
                        )}

                        <div className="mt-3 space-y-1">
                          {project.projectCategory && (
                            <p>
                              <span className="font-semibold">{t('project.category')}</span>{' '}
                              {project.projectCategory.name}
                            </p>
                          )}
                          {techStr && (
                            <p>
                              <span className="font-semibold">{t('project.tech')}</span> {techStr}
                            </p>
                          )}
                          {project.semester && (
                            <p>
                              <span className="font-semibold">{t('project.semester')}</span>{' '}
                              {project.semester}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right – cover image */}
                    <div className="relative md:col-span-2 h-56 md:h-auto">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={project.coverImage?.alt ?? project.title}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 100vw, 400px"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center min-h-[14rem]"
                          style={{ backgroundColor: bgColor, filter: 'brightness(0.93)' }}
                        >
                          <span className="text-gray-500 text-sm">{t('project.noImage')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </MainWrapper>
  )
}
