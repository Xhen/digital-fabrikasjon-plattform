import Link from 'next/link'
import MainWrapper from '@/components/templates/MainWrapper'
import KioskHeader from '@/components/ui/KioskHeader'
import { getTranslations } from '@/lib/i18n'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function KioskProjectsPage({ params }: Props) {
  const { organization_slug } = await params
  const { t } = await getTranslations()

  const cardClass = `w-full h-[180px] sm:h-[210px]
    rounded-[28px] bg-[#488B90]
    shadow-[0_12px_30px_rgba(0,0,0,0.18)]
    hover:shadow-[0_16px_36px_rgba(0,0,0,0.22)]
    transition-transform duration-200 hover:-translate-y-0.5
    grid place-items-center text-center
    uppercase tracking-wide text-xl sm:text-2xl font-bold
    hover:bg-[#214C50] text-white px-6`

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <KioskHeader orgSlug={organization_slug} title={t('project.listTitle')} />

      <div className="mx-auto w-full max-w-6xl px-10 mt-12">
        <p className="text-lg font-medium text-black text-center">{t('project.listIntro')}</p>
      </div>

      <section className="grid grid-cols-1 gap-y-10 place-content-center place-items-center mx-auto w-full max-w-sm mt-10 sm:mt-16 pb-16 px-4">
        <Link href={`/kiosk/${organization_slug}/projects/list`} className={`block w-full ${cardClass}`}>
          {t('project.card.existing')}
        </Link>
      </section>
    </MainWrapper>
  )
}
