'use client'

import { PortableText } from '@portabletext/react'
import { BlockRenderer } from './BlockRenderer'
import { portableTextComponents } from '@/lib/portableTextComponents'
import type { NumberedListBlockProps } from './types'

export function NumberedListBlock({ items }: NumberedListBlockProps) {
  if (!items?.length) return null

  return (
    <div className="w-full space-y-8">
      {items.map((item, i) => {
        const isOrange = i % 2 === 0

        return (
          <div key={item._key} className="flex gap-5 items-start">
            <div
              className={`flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold border-2 border-[#E69138] ${
                isOrange ? 'bg-[#E69138] text-white' : 'bg-white text-[#E69138]'
              }`}
            >
              {i + 1}
            </div>

            <div className="flex-1 pt-3">
              {item.text && (
                <div className="prose max-w-none prose-p:my-1 prose-p:leading-normal prose-headings:text-[#214C50] prose-a:text-[#488B90] prose-a:underline">
                  <PortableText value={item.text} components={portableTextComponents} />
                </div>
              )}
              {!!item.content?.length && (
                <div className="mt-3">
                  <BlockRenderer blocks={item.content} />
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
