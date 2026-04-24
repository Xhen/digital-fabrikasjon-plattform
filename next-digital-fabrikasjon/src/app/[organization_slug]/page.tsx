import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import OrgMenu from './OrgMenu'
import ChatBot from '@/components/ui/ChatBot'
import { pageExists } from '@/lib/sanity/queries/page'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function MenuPage({ params }: Props) {
  const { organization_slug } = await params

  const hasAboutUs = await pageExists(organization_slug, 'about-us')

  const disabledSlugs = [
    ...(!hasAboutUs ? ['about-us'] : []),
  ]

  return (
    <MainWrapper classNames="pt-0 bg-[#FFF5E8]">
      <Header bgColor="transparent" />
      <OrgMenu orgSlug={organization_slug} disabledSlugs={disabledSlugs} />
      <ChatBot />
    </MainWrapper>
  )
}
