import { PortableText } from '@portabletext/react'
import type { TextBlockProps } from './types'
import { portableTextComponents } from '@/lib/portableTextComponents'

const headingSizeMap: Record<string, string> = {
  '16': '16px',
  '20': '20px',
  '30': '30px',
}

export function TextSection({ heading, headingSize = '20', content, textColor, contentColor }: TextBlockProps) {
  const titleColor = textColor && textColor !== 'black' ? textColor : '#214C50'
  const bodyColor = contentColor && contentColor !== 'black' ? contentColor : undefined
  const fontSize = headingSizeMap[headingSize] ?? '20px'

  return (
    <section className="w-full text-left">
      {heading && (
        <h2 className="font-bold" style={{ color: titleColor, fontSize }}>
          {heading}
        </h2>
      )}
      <div
        className="prose max-w-none text-left prose-headings:text-[#214C50] prose-a:text-[#488B90] prose-a:underline prose-p:my-1 prose-p:leading-normal"
        style={bodyColor ? { color: bodyColor } : undefined}
      >
        <PortableText value={content} components={portableTextComponents} />
      </div>
    </section>
  )
}