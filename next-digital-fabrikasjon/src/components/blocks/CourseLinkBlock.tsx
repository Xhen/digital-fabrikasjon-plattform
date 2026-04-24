import Image from 'next/image'
import Link from 'next/link'
import type { CourseLinkBlockProps } from './types'
import { urlFor } from './sanityImage'

export function CourseLinkBlock({ label, buttonLabel = 'Gå', icon, courseRef, href }: CourseLinkBlockProps) {
  const target = courseRef
    ? `/${courseRef.orgSlug}/courses/${courseRef.slug.current}`
    : href

  const iconUrl = icon?.asset ? urlFor(icon.asset).width(48).height(48).url() : null

  const inner = (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#C2D8DA] px-4 py-3 max-w-xl hover:bg-[#488B90]/30 transition-colors my-[10px]">
      <div className="flex items-center gap-3">
        {iconUrl && (
          <Image src={iconUrl} alt="" aria-hidden="true" width={36} height={36} className="object-contain flex-shrink-0" />
        )}
        <span className="text-base font-semibold text-[#214C50]">{label}</span>
      </div>
      <span className="rounded-2xl bg-[#214C50] px-5 py-2 text-white font-bold text-sm flex-shrink-0">
        {buttonLabel}
      </span>
    </div>
  )

  if (target) {
    return <Link href={target}>{inner}</Link>
  }

  return inner
}
