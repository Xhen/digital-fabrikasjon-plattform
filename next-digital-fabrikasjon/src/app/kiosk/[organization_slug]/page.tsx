import Link from 'next/link'
import MainWrapper from '@/components/templates/MainWrapper'
import KioskHeader from '@/components/ui/KioskHeader'
import CardButton from '@/components/ui/Cardbutton'
import { pageExists } from '@/lib/sanity/queries/page'
import { getTranslations } from '@/lib/i18n'
import { defineQuery } from 'next-sanity'
import { client } from '@/lib/sanity/client'

const ORG_NAME_QUERY = defineQuery(
  `*[_type == "organization" && slug.current == $slug][0].name`
)

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function KioskMenuPage({ params }: Props) {
  const { organization_slug } = await params
  const [{ t }, hasAboutUs, orgName] = await Promise.all([
    getTranslations(),
    pageExists(organization_slug, 'about-us'),
    client.fetch<string | null>(ORG_NAME_QUERY, { slug: organization_slug }),
  ])

  const items = [
    { label: t('menu.technologies'), href: `/kiosk/${organization_slug}/technology` },
    ...(hasAboutUs ? [{ label: t('menu.about'), href: `/kiosk/${organization_slug}/about-us` }] : []),
    { label: t('menu.courses'),      href: `/kiosk/${organization_slug}/courses` },
    { label: t('menu.projects'),     href: `/kiosk/${organization_slug}/projects` },
  ]

  return (
    <MainWrapper classNames="pt-0 bg-[#FFFCF8]">
      <KioskHeader orgSlug={organization_slug} orgName={orgName ?? undefined} />
      <section className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 place-content-center place-items-center mx-auto w-fit mt-10 sm:mt-16 pb-16">
        {items.map(({ label, href }) => (
          <Link key={href} href={href}>
            <CardButton>{label}</CardButton>
          </Link>
        ))}
      </section>
    </MainWrapper>
  )
}
