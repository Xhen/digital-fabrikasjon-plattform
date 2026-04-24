import Image from 'next/image'
import { PortableText } from '@portabletext/react'
import type { TextImageBlockProps } from './types'
import { urlFor } from './sanityImage'
import { portableTextComponents } from '@/lib/portableTextComponents'

export function TextImageBlock({ heading, content, image, imagePosition = 'right' }: TextImageBlockProps) {
  if (!image?.asset) {
    return (
      <section className="w-full text-left">
        {heading && <h2 className="text-3xl font-bold text-[#214C50] mb-6">{heading}</h2>}
        <div className="prose prose-p:my-1 prose-p:leading-normal max-w-none text-left prose-headings:text-[#214C50] prose-a:text-[#488B90] prose-a:underline">
          <PortableText value={content} components={portableTextComponents} />
        </div>
      </section>
    )
  }

  const textCol = (
    <div className="flex-1 min-w-0 text-left">
      {heading && <h2 className="text-3xl font-bold text-[#214C50] mb-6">{heading}</h2>}
      <div className="prose prose-p:my-1 prose-p:leading-normal max-w-none text-left prose-headings:text-[#214C50] prose-a:text-[#488B90] prose-a:underline">
        <PortableText value={content} components={portableTextComponents} />
      </div>
    </div>
  )

  const imageCol = (
    <div className="flex-shrink-0 w-full md:w-80">
      <div className="relative overflow-hidden rounded-xl shadow-md">
        <Image
          src={urlFor(image.asset).width(640).quality(85).url()}
          alt={image.alt || ''}
          width={640}
          height={427}
          className="w-full h-auto object-cover"
        />
      </div>
      {image.caption && (
        <p className="mt-2 text-sm text-gray-500 text-center">{image.caption}</p>
      )}
    </div>
  )

  return (
    <section className="w-full text-left">
      <div className={`flex flex-col gap-8 md:flex-row md:items-start ${imagePosition === 'left' ? 'md:flex-row-reverse' : ''}`}>
        {textCol}
        {imageCol}
      </div>
    </section>
  )
}
