import Link from 'next/link'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import { getTranslations } from '@/lib/i18n'
import { pageExists } from '@/lib/sanity/queries/page'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function ProjectsPage({ params }: Props) {
  const { organization_slug } = await params
  const [{ t }, hasGuidance] = await Promise.all([
    getTranslations(),
    pageExists(organization_slug, 'guidance'),
  ])

  const cardClass = `w-[300px] h-[180px] sm:w-[400px] sm:h-[250px]
    rounded-[40px] bg-[#488B90]
    shadow-[0px_5px_20px_0px_#00000040]
    hover:shadow-[0px_8px_24px_0px_#00000050]
    transition-transform duration-200 hover:-translate-y-0.5
    flex flex-col items-center justify-between py-6 px-6
    uppercase tracking-wide text-xl sm:text-[30px] font-bold
    hover:bg-[#214C50] text-white text-center leading-tight select-none`

  const iconClass = 'w-[70px] sm:w-[90px] h-auto pointer-events-none select-none flex-shrink-0'

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <Header title={t('project.listTitle')} />

      <div className="mx-auto w-full max-w-6xl px-10 mt-12">
        <p className="text-lg font-medium text-black text-center">
          {t('project.listIntro')}
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 place-content-center place-items-center mx-auto w-fit mt-10 sm:mt-16 pb-16">
        {hasGuidance && (
          <Link href={`/${organization_slug}/projects/guidance`} className={cardClass}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icons/project_guidance_icon.svg" alt="" aria-hidden="true" className={iconClass} />
            {t('project.card.guidance')}
          </Link>
        )}

        <Link href={`/${organization_slug}/projects/list`} className={cardClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/exist_project_icon.svg" alt="" aria-hidden="true" className={iconClass} />
          {t('project.card.existing')}
        </Link>

        <Link href={`/${organization_slug}/projects/register`} className={cardClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/register_project_icon.svg" alt="" aria-hidden="true" className={iconClass} />
          {t('project.card.register')}
        </Link>

        <Link href={`/${organization_slug}/projects/login`} className={cardClass}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/update_project_icon.svg" alt="" aria-hidden="true" className={iconClass} />
          {t('project.card.update')}
        </Link>
      </section>
    </MainWrapper>
  )
}
