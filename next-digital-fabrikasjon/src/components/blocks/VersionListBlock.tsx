import Image from 'next/image'
import Link from 'next/link'
import { PortableText } from '@portabletext/react'
import type { VersionListBlockProps } from './types'
import { urlFor } from './sanityImage'

export function VersionListBlock({ heading, headingAlignment = 'left', items, selectLabel = 'Velg' }: VersionListBlockProps) {
  if (!items?.length) return null

  const alignClass = headingAlignment === 'center' ? 'text-center' : headingAlignment === 'right' ? 'text-right' : 'text-left'

  return (
    <section className="w-full max-w-6xl mx-auto px-6 py-12">
      {heading && (
        <h2 className={`text-2xl mb-6 ${alignClass}`}>{heading}</h2>
      )}

      <div className="mt-6 flex flex-wrap justify-center items-stretch gap-6 lg:gap-10">
        {items.map((item, index) => {
          const imageUrl = item.image?.asset
            ? urlFor(item.image.asset).width(200).height(180).url()
            : null

          const href = item.pageRef
            ? `/${item.pageRef.orgSlug}/${item.pageRef.slug.current}`
            : item.link

          return (
            <div key={item._key || String(index)} className="flex flex-col w-80 rounded-xl border border-[#488B90] bg-white shadow-sm overflow-hidden">
              {/* Teal header med bilde */}
              <div className="h-48 bg-[#488B90] flex items-center justify-center">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={item.title}
                    width={100}
                    height={160}
                    className="object-contain py-2"
                  />
                ) : (
                  <div className="w-24 h-24 bg-[#214C50]/30 rounded-full" />
                )}
              </div>

              {/* Innhold */}
              <div className="text-left p-7 flex-1">
                <h3 className="font-semibold pb-4 text-lg">{item.title}</h3>
                {item.description && (
                  <div className="text-gray-700 text-sm leading-relaxed prose prose-sm prose-p:my-1 prose-p:leading-normal max-w-none">
                    <PortableText value={item.description} />
                  </div>
                )}
              </div>

              {/* Velg-knapp */}
              <div className="p-4 pt-0 flex justify-end">
                {href ? (
                  <Link href={href} className="bg-[#214C50] rounded-2xl px-5 py-3 text-lg text-white font-semibold shadow-md hover:bg-[#488B90] transition-colors">
                    {selectLabel}
                  </Link>
                ) : (
                  <span className="bg-[#214C50] rounded-2xl px-5 py-3 text-lg text-white font-semibold shadow-md opacity-50">
                    {selectLabel}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
