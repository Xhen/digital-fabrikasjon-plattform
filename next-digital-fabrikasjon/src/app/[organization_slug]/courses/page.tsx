import Link from 'next/link'
import Image from 'next/image'
import Header from '@/components/ui/Header'
import MainWrapper from '@/components/templates/MainWrapper'
import { getCoursesByOrganization } from '@/lib/sanity/queries/course'
import { getTranslations } from '@/lib/i18n'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function DigitalCoursesPage({ params }: Props) {
  const { organization_slug } = await params
  const { t } = await getTranslations()
  const courses = await getCoursesByOrganization(organization_slug)

  const mandatoryDigital = courses.filter((c) => c.courseType !== 'physical' && c.mandatory)
  const optionalDigital = courses.filter((c) => c.courseType !== 'physical' && !c.mandatory)
  const physical = courses.filter((c) => c.courseType === 'physical')

  const hasAnyCourse = courses.length > 0

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={t('course.listTitle')} />

      <div className="mx-auto w-full max-w-6xl px-10 py-14">
        <p className="mb-3 text-lg font-medium text-black">{t('course.listIntro')}</p>

        {!hasAnyCourse ? (
          <p className="mt-10 text-gray-500">{t('course.noCourses')}</p>
        ) : (
          <>
            {/* Digital courses – two columns */}
            {(mandatoryDigital.length > 0 || optionalDigital.length > 0) && (
              <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2">
                {/* Left: mandatory */}
                {mandatoryDigital.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-left mb-6">
                      {t('course.mandatorySection')}
                    </h2>
                    <div className="flex flex-col gap-4">
                      {mandatoryDigital.map((course) => (
                        <CourseCard
                          key={course._id}
                          title={course.title}
                          href={`/${organization_slug}/courses/${course.slug.current}`}
                          btnLabel={t('course.startBtn')}
                          iconUrl={course.iconUrl}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Right: optional digital */}
                {optionalDigital.length > 0 && (
                  <div>
                    <h2 className="text-xl font-bold text-left mb-6">
                      {t('course.digitalSection')}
                    </h2>
                    <div className="flex flex-col gap-4">
                      {optionalDigital.map((course) => (
                        <CourseCard
                          key={course._id}
                          title={course.title}
                          href={`/${organization_slug}/courses/${course.slug.current}`}
                          btnLabel={t('course.startBtn')}
                          iconUrl={course.iconUrl}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Physical courses */}
            {physical.length > 0 && (
              <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2">
                <div>
                  <h2 className="text-xl font-bold text-left mb-2">
                    {t('course.physicalSection')}
                  </h2>
                  <p className="mb-6 text-base font-medium text-black">
                    {t('course.physicalNote')}
                  </p>
                  <div className="flex flex-col gap-4">
                    {physical.map((course) => (
                      <CourseCard
                        key={course._id}
                        title={course.title}
                        href={course.externalUrl ?? '#'}
                        external
                        btnLabel={t('course.goBtn')}
                        iconUrl={course.iconUrl}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </MainWrapper>
  )
}

function CourseCard({
  title,
  href,
  btnLabel,
  iconUrl,
  external,
}: {
  title: string
  href: string
  btnLabel: string
  iconUrl?: string
  external?: boolean
}) {
  const btnClass = 'shrink-0 rounded-2xl bg-[#214C50] px-7 py-2 text-base font-bold text-white shadow hover:bg-[#488B90] transition'
  return (
    <div className="flex items-center justify-between rounded-2xl bg-[#C2D8DA] px-6 py-5 gap-4">
      <div className="flex items-center gap-4">
        {iconUrl && (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center">
            <Image src={iconUrl} alt="" width={48} height={48} className="object-contain" />
          </div>
        )}
        <h3 className="text-lg font-bold tracking-wide text-[#214C50]">
          {title.toUpperCase()}
        </h3>
      </div>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={btnClass}>
          {btnLabel}
        </a>
      ) : (
        <Link href={href} className={btnClass}>
          {btnLabel}
        </Link>
      )}
    </div>
  )
}
