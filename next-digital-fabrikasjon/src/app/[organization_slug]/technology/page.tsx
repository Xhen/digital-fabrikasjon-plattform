import Link from 'next/link'
import Image from 'next/image'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import { getPagesByCategory } from '@/lib/sanity/queries/page'
import { urlFor } from '@/components/blocks/sanityImage'
import { getTranslations } from '@/lib/i18n'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function TechnologyPage({ params }: Props) {
  const { organization_slug } = await params
  const [{ t }, pages] = await Promise.all([
    getTranslations(),
    getPagesByCategory(organization_slug, 'technology'),
  ])

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={t('technology.title')} />

      <nav aria-label="Brødsmulesti" className="px-4 sm:px-10 pt-4 pb-2 text-sm text-black">
        <Link href={`/${organization_slug}`} className="hover:underline">Hjem</Link>
        <span className="mx-2">{'>'}</span>
        <span className="font-bold">{t('technology.title')}</span>
      </nav>

      <section className="mx-auto w-full max-w-6xl px-4 sm:px-10 pb-8 sm:pb-10">
        <h2 className="mb-15 text-2xl">{t('technology.subtitle')}</h2>

        {pages.length === 0 ? (
          <p className="text-gray-500 mt-8">{t('technology.noPages')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 mt-10">
            {pages.map((page) => (
              <Link
                key={page._id}
                href={`/${organization_slug}/${page.slug.current}`}
                className="w-full h-[230px] sm:h-[260px]
                  rounded-[36px] bg-[#488B90]
                  shadow-[0_12px_30px_rgba(0,0,0,0.18)]
                  hover:shadow-[0_16px_36px_rgba(0,0,0,0.22)]
                  transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#214C50]
                  flex flex-col items-center justify-center text-center
                  px-6 uppercase tracking-wide text-xl sm:text-2xl font-bold text-white"
              >
                {page.icon?.asset && (
                  <Image
                    src={urlFor(page.icon.asset).width(140).height(140).url()}
                    alt=""
                    aria-hidden="true"
                    width={140}
                    height={140}
                    className="object-contain mb-4 opacity-90"
                  />
                )}
                <span className="leading-tight">{page.name}</span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </MainWrapper>
  )
}
