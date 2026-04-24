'use client'

import Link from 'next/link'
import CardButton from '@/components/ui/Cardbutton'
import { useTranslation } from '@/providers/LanguageProvider'

interface Props {
  orgSlug: string
  disabledSlugs?: string[]
}

export default function OrgMenu({ orgSlug, disabledSlugs = [] }: Props) {
  const { t } = useTranslation()

  const items = [
    { key: 'menu.technologies', href: `/${orgSlug}/technology`, slug: null,      icon: '/icons/technologies_button_icon.svg' },
    { key: 'menu.about',        href: `/${orgSlug}/about-us`,   slug: 'about-us', icon: '/icons/study_button_icon.svg' },
    { key: 'menu.courses',      href: `/${orgSlug}/courses`,    slug: null,      icon: '/icons/course_button_icon.svg' },
    { key: 'menu.projects',     href: `/${orgSlug}/projects`,   slug: null,      icon: '/icons/project_button_icon.svg' },
  ] as const

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10 place-content-center place-items-center mx-auto w-fit mt-10 sm:mt-16 pb-16">
      {items
        .filter(({ slug }) => slug == null || !disabledSlugs.includes(slug))
        .map(({ key, href, icon }) => (
          <Link key={key} href={href}>
            <CardButton icon={icon}>{t(key)}</CardButton>
          </Link>
        ))}
    </section>
  )
}
