import { notFound } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/ui/Header'
import MainWrapper from '@/components/templates/MainWrapper'
import { getCourseBySlug } from '@/lib/sanity/queries/course'
import { getTranslations } from '@/lib/i18n'
import { RegistrationForm } from './RegistrationForm'

type Props = {
  params: Promise<{ organization_slug: string; slug: string }>
}

export default async function RegistrationPage({ params }: Props) {
  const { organization_slug, slug } = await params
  const { t } = await getTranslations()

  const course = await getCourseBySlug(organization_slug, slug)
  if (!course) notFound()

  const sections = course.sections ?? []

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={course.title.toUpperCase()} />

      <section className="flex-1">
        <div className="w-full px-4 py-12">
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[420px_1fr]">

            <aside className="flex flex-col items-start self-start">
              <nav className="w-full space-y-6" aria-label={t('course.nav.ariaLabel')}>
                {sections.map((sec, i) => (
                  <Link
                    key={sec._key}
                    href={`/${organization_slug}/courses/${slug}?s=${i}`}
                    className="block w-full bg-[#488B90] hover:bg-[#214C50] px-8 py-6 text-left text-lg text-white shadow-lg transition"
                  >
                    {sec.title}
                  </Link>
                ))}
                <Link
                  href={`/${organization_slug}/courses/${slug}/quiz`}
                  className="block w-full bg-[#488B90] hover:bg-[#214C50] px-8 py-6 text-left text-lg text-white shadow-lg transition"
                >
                  {t('course.quizTitle')}
                </Link>
                <span className="block w-full bg-[#214C50] px-8 py-6 text-left text-lg text-white shadow-lg font-semibold">
                  {t('course.registrationTitle')}
                </span>
              </nav>
            </aside>

            <div className="w-full pr-0 lg:pr-15">
              <section className="w-full rounded-2xl bg-white p-12 shadow-lg text-left">
                <div className="flex flex-col gap-2 mb-8">
                  <h2 className="text-2xl font-bold">{t('course.registrationPageTitle')}</h2>
                  <span className="h-1 w-full bg-[#488B90]" />
                </div>
                <RegistrationForm
                  orgSlug={organization_slug}
                  courseSlug={slug}
                  courseTitle={course.title}
                  physicalCourseUrl={course.externalUrl}
                />
              </section>
            </div>

          </div>
        </div>
      </section>
    </MainWrapper>
  )
}
