import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getPageBySlug } from '@/lib/sanity/queries/page'
import { BlockRenderer } from '@/components/blocks'
import MainWrapper from '@/components/templates/MainWrapper'
import KioskHeader from '@/components/ui/KioskHeader'
import SectionedPage from '@/components/templates/SectionedPage'
import { getTranslations } from '@/lib/i18n'
import type { ChildPageRef } from '@/lib/sanity/queries/page'

type Props = {
  params: Promise<{ organization_slug: string; slug: string[] }>
}

export default async function KioskDynamicPage({ params }: Props) {
  const { organization_slug, slug } = await params
  const pageSlug = slug[slug.length - 1]

  const [page, { t }] = await Promise.all([
    getPageBySlug(organization_slug, pageSlug),
    getTranslations(),
  ])

  if (!page) notFound()

  const blocks = (page.blocks ?? []).map((block) =>
    block._type === 'versionListBlock' ? { ...block, selectLabel: t('common.select') } : block
  )

  const childPages: ChildPageRef[] = page.childPages ?? []
  const siblingPages: ChildPageRef[] = page.siblingPages ?? []
  const hasChildNav = (childPages.length > 0 || siblingPages.length > 0) && page.layout !== 'full'
  const navPages = siblingPages.length > 0 ? siblingPages : childPages
  const activeSlug = pageSlug

  if (page.layout === 'sections') {
    return (
      <MainWrapper classNames="bg-[#FFFCF8]">
        <KioskHeader orgSlug={organization_slug} title={page.name} />
        <SectionedPage sections={page.sections ?? []} />
      </MainWrapper>
    )
  }

  if (hasChildNav) {
    const parentCrumb = page.parentPage
      ? { label: page.parentPage.name, href: `/kiosk/${organization_slug}/${page.parentPage.slug.current}` }
      : null

    return (
      <MainWrapper classNames="bg-[#FFFCF8]">
        <KioskHeader orgSlug={organization_slug} title={page.parentPage?.name ?? page.name} />
        <div className="w-full py-12">
          {parentCrumb && (
            <nav aria-label="Brødsmulesti" className="mb-6 text-sm text-black max-w-6xl mx-auto">
              <Link href={parentCrumb.href} className="hover:underline">{parentCrumb.label}</Link>
              <span className="mx-2">/</span>
              <span className="font-bold">{page.name}</span>
            </nav>
          )}
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[320px_1fr] mx-auto">
            <aside className="flex flex-col items-start self-start">
              <nav className="w-full space-y-4">
                {siblingPages.length === 0 && (
                  <Link
                    href={`/kiosk/${organization_slug}/${pageSlug}`}
                    className="block w-full px-8 py-6 text-left text-lg text-white shadow-lg bg-[#214C50] font-semibold"
                  >
                    {page.name}
                  </Link>
                )}
                {navPages.map((p) => (
                  <Link
                    key={p._id}
                    href={`/kiosk/${organization_slug}/${p.slug.current}`}
                    className={`block w-full px-8 py-6 text-left text-lg text-white shadow-lg transition ${
                      p.slug.current === activeSlug ? 'bg-[#214C50] font-semibold' : 'bg-[#488B90] hover:bg-[#214C50]'
                    }`}
                  >
                    {p.name}
                  </Link>
                ))}
              </nav>
            </aside>
            <div className="min-w-0 pr-0 lg:pr-16">
              <div className="min-h-[420px] rounded-2xl bg-white p-10 shadow-lg w-full">
                <div className="flex flex-col gap-2 mb-8">
                  <h2 className="text-2xl font-bold text-[#214C50]">{page.name}</h2>
                  <span className="h-1 w-full bg-[#488B90] rounded" />
                </div>
                <BlockRenderer blocks={blocks} />
              </div>
            </div>
          </div>
        </div>
      </MainWrapper>
    )
  }

  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <KioskHeader orgSlug={organization_slug} title={page.name} />
      <div className="mx-auto w-full max-w-5xl px-4 py-8">
        <BlockRenderer blocks={blocks} />
      </div>
    </MainWrapper>
  )
}
