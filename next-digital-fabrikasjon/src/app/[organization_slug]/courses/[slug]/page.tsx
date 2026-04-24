import { notFound } from 'next/navigation'
import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import Header from '@/components/ui/Header'
import MainWrapper from '@/components/templates/MainWrapper'
import { portableTextComponents } from '@/lib/portableTextComponents'
import { getCourseBySlug } from '@/lib/sanity/queries/course'
import { getTranslations } from '@/lib/i18n'

type Props = {
  params: Promise<{ organization_slug: string; slug: string }>
  searchParams: Promise<{ s?: string }>
}

const portableTextClass =
  'text-base leading-relaxed text-black [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1 [&_strong]:font-bold [&_a]:underline [&_a]:text-[#488B90]'

export default async function CoursePage({ params, searchParams }: Props) {
  const { organization_slug, slug } = await params
  const { s } = await searchParams
  const { t } = await getTranslations()

  const course = await getCourseBySlug(organization_slug, slug)
  if (!course) notFound()

  const sections = course.sections ?? []
  const hasSections = sections.length > 0
  const currentIndex = hasSections
    ? Math.min(Math.max(parseInt(s ?? '0', 10) || 0, 0), sections.length - 1)
    : 0
  const currentSection = sections[currentIndex]
  const isLastSection = currentIndex === sections.length - 1

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={course.title.toUpperCase()} />

      <section className="flex-1">
        <div className="w-full py-12">
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[420px_1fr]">

            {/* Sidebar – visual progress only, not navigable */}
            <aside className="flex flex-col items-start self-start">
              <div className="w-full space-y-6">
                {hasSections && sections.map((sec, i) => (
                  <span
                    key={sec._key}
                    className={`block w-full px-8 py-6 text-left text-lg text-white shadow-lg cursor-default select-none ${
                      i === currentIndex ? 'bg-[#214C50] font-semibold' : 'bg-[#488B90]'
                    }`}
                  >
                    {sec.title}
                  </span>
                ))}
                <span className="block w-full bg-[#488B90] px-8 py-6 text-left text-lg text-white shadow-lg cursor-default select-none opacity-50">
                  {t('course.quizTitle')}
                </span>
                <span className="block w-full bg-[#488B90] px-8 py-6 text-left text-lg text-white shadow-lg cursor-default select-none opacity-50">
                  {t('course.registrationTitle')}
                </span>
              </div>
            </aside>

            {/* Main content */}
            <div className="w-full pr-0 lg:pr-15">
              <section className="w-full rounded-2xl bg-white p-12 shadow-lg text-left">
                {hasSections && currentSection ? (
                  <>
                    <div className="flex flex-col gap-2 mb-8">
                      <h2 className="text-2xl font-bold">{currentSection.title}</h2>
                      <span className="h-1 w-full bg-[#488B90]" />
                    </div>
                    {currentSection.content?.length > 0 && (
                      <div className={portableTextClass}>
                        <PortableText value={currentSection.content} components={portableTextComponents} />
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex flex-col gap-2 mb-8">
                      <h2 className="text-2xl font-bold">{course.title}</h2>
                      <span className="h-1 w-full bg-[#488B90]" />
                    </div>
                    {course.description && (
                      <p className="mb-6 text-lg font-medium text-black">{course.description}</p>
                    )}
                    {course.content?.length > 0 && (
                      <div className={portableTextClass}>
                        <PortableText value={course.content} components={portableTextComponents} />
                      </div>
                    )}
                  </>
                )}

                {/* Prev / Next navigation */}
                {hasSections && (
                  <div className={`mt-12 flex items-center gap-4 ${currentIndex > 0 ? 'justify-between' : 'justify-end'}`}>
                    {currentIndex > 0 && (
                      <Link
                        href={`?s=${currentIndex - 1}`}
                        className="rounded-2xl bg-[#488B90] px-8 py-3 text-base font-bold text-white shadow hover:bg-[#214C50] transition"
                      >
                        ← {t('course.prev')}
                      </Link>
                    )}

                    {isLastSection ? (
                      <Link
                        href={`/${organization_slug}/courses/${slug}/quiz`}
                        className="rounded-2xl bg-[#214C50] px-8 py-3 text-base font-bold text-white shadow hover:bg-[#488B90] transition"
                      >
                        {t('course.startQuizBtn')} →
                      </Link>
                    ) : (
                      <Link
                        href={`?s=${currentIndex + 1}`}
                        className="rounded-2xl bg-[#214C50] px-8 py-3 text-base font-bold text-white shadow hover:bg-[#488B90] transition"
                      >
                        {t('course.next')} →
                      </Link>
                    )}
                  </div>
                )}
              </section>
            </div>

          </div>
        </div>
      </section>
    </MainWrapper>
  )
}
