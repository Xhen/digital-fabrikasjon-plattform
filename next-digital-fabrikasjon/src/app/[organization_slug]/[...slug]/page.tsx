import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getPageBySlug } from '@/lib/sanity/queries/page'
import { BlockRenderer } from '@/components/blocks'
import MainWrapper from '@/components/templates/MainWrapper'
import Header from '@/components/ui/Header'
import SectionedPage from '@/components/templates/SectionedPage'
import { getTranslations } from '@/lib/i18n'
import type { ChildPageRef } from '@/lib/sanity/queries/page'

type Props = {
  params: Promise<{ organization_slug: string; slug: string[] }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { organization_slug, slug } = await params
  const pageSlug = slug[slug.length - 1]
  const page = await getPageBySlug(organization_slug, pageSlug)

  if (!page) return {}

  return {
    title: page.name,
    description: page.description,
  }
}

export default async function DynamicPage({ params }: Props) {
  const { organization_slug, slug } = await params
  const pageSlug = slug[slug.length - 1]

  const [page, { t }] = await Promise.all([
    getPageBySlug(organization_slug, pageSlug),
    getTranslations(),
  ])

  if (!page) {
    notFound()
  }

  const blocks = (page.blocks ?? []).map((block) =>
    block._type === 'versionListBlock' ? { ...block, selectLabel: t('common.select') } : block
  )

  // Breadcrumb: pageGroup → current
  const groupRouteMap: Record<string, { label: string; href: string }> = {
    technology: { label: 'Teknologier', href: `/${organization_slug}/technology` },
  }
  const groupCrumb = page.pageGroup ? groupRouteMap[page.pageGroup] ?? null : null

  // Child/sibling page navigation
  const childPages: ChildPageRef[] = page.childPages ?? []
  const siblingPages: ChildPageRef[] = page.siblingPages ?? []
  const hasChildNav = (childPages.length > 0 || siblingPages.length > 0) && page.layout !== 'full'

  // Determine nav pages and active slug
  const navPages = siblingPages.length > 0 ? siblingPages : childPages
  const activeSlug = pageSlug

  // SectionedPage layout (embedded sections in Sanity)
  if (page.layout === 'sections') {
    const parentCrumb = page.parentPage
      ? { label: page.parentPage.name, href: `/${organization_slug}/${page.parentPage.slug.current}` }
      : null

    return (
      <MainWrapper classNames="bg-[#FFFCF8]">
        <Header title={page.name} />
        <nav aria-label="Brødsmulesti" className="px-4 sm:px-10 pt-4 pb-2 text-sm text-black">
          <Link href={`/${organization_slug}`} className="hover:underline">Hjem</Link>
          {groupCrumb && (
            <>
              <span className="mx-2">{'>'}</span>
              <Link href={groupCrumb.href} className="hover:underline">{groupCrumb.label}</Link>
            </>
          )}
          {parentCrumb && (
            <>
              <span className="mx-2">{'>'}</span>
              <Link href={parentCrumb.href} className="hover:underline">{parentCrumb.label}</Link>
            </>
          )}
          <span className="mx-2">{'>'}</span>
          <span className="font-bold">{page.name}</span>
        </nav>
        <SectionedPage sections={page.sections ?? []} />
      </MainWrapper>
    )
  }

  // Layout with child/sibling page sidebar navigation
  if (hasChildNav) {
    // Breadcrumb: show parent if we are a child
    const parentCrumb = page.parentPage
      ? { label: page.parentPage.name, href: `/${organization_slug}/${page.parentPage.slug.current}` }
      : null

    return (
      <MainWrapper classNames="bg-[#FFFCF8]">
        <Header title={page.parentPage?.name ?? page.name} />
        <nav aria-label="Brødsmulesti" className="px-4 sm:px-10 pt-4 pb-2 text-sm text-black">
          <Link href={`/${organization_slug}`} className="hover:underline">Hjem</Link>
          {parentCrumb && (
            <>
              <span className="mx-2">{'>'}</span>
              <Link href={parentCrumb.href} className="hover:underline">{parentCrumb.label}</Link>
            </>
          )}
          <span className="mx-2">{'>'}</span>
          <span className="font-bold">{page.name}</span>
        </nav>
        <div className="w-full pr-4 pb-12">
          <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[320px_1fr] mx-auto">

            {/* Sidebar nav */}
            <aside className="flex flex-col items-start self-start">
              <nav className="w-full space-y-4">
                {/* If we are the parent, show self + children */}
                {siblingPages.length === 0 && (
                  <Link
                    href={`/${organization_slug}/${pageSlug}`}
                    className="block w-full px-8 py-6 text-left text-lg text-white shadow-lg bg-[#214C50] font-semibold"
                  >
                    {page.name}
                  </Link>
                )}
                {navPages.map((p) => (
                  <Link
                    key={p._id}
                    href={`/${organization_slug}/${p.slug.current}`}
                    className={`block w-full px-8 py-6 text-left text-lg text-white shadow-lg transition ${
                      p.slug.current === activeSlug
                        ? 'bg-[#214C50] font-semibold'
                        : 'bg-[#488B90] hover:bg-[#214C50]'
                    }`}
                  >
                    {p.name}
                  </Link>
                ))}
              </nav>
            </aside>

            {/* Main content */}
            <div className="min-w-0 pr-0 lg:pr-16">
              <div className="min-h-[420px] rounded-2xl bg-white p-10 shadow-[0px_4px_9.8px_0px_#00000040] w-full">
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

  // Standard full-width layout
  return (
    <MainWrapper classNames="bg-[#FFFCF8]">
      <Header title={page.name} />
      <nav aria-label="Brødsmulesti" className="px-4 sm:px-10 pt-4 pb-2 text-sm text-black">
        <Link href={`/${organization_slug}`} className="hover:underline">Hjem</Link>
        {groupCrumb && (
          <>
            <span className="mx-2">{'>'}</span>
            <Link href={groupCrumb.href} className="hover:underline">{groupCrumb.label}</Link>
          </>
        )}
        <span className="mx-2">{'>'}</span>
        <span className="font-bold">{page.name}</span>
      </nav>
      <div className="mx-auto w-full max-w-5xl px-4 pb-8">
        <BlockRenderer blocks={blocks} />
      </div>
    </MainWrapper>
  )
}
