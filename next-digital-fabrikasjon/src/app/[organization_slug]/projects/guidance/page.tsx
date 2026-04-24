import { notFound } from 'next/navigation'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import SectionedPage from '@/components/templates/SectionedPage'
import { BlockRenderer } from '@/components/blocks'
import { getPageBySlug } from '@/lib/sanity/queries/page'

type Props = {
  params: Promise<{ organization_slug: string }>
}

export default async function GuidancePage({ params }: Props) {
  const { organization_slug } = await params
  const page = await getPageBySlug(organization_slug, 'guidance')

  if (!page) notFound()

  if (page.layout === 'sections') {
    return (
      <MainWrapper classNames="bg-[#FFFCF8]">
        <Header title={page.name} />
        <SectionedPage sections={page.sections ?? []} />
      </MainWrapper>
    )
  }

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={page.name} />
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <BlockRenderer blocks={page.blocks ?? []} />
      </div>
    </MainWrapper>
  )
}
