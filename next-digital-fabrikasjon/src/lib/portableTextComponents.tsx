import Image from 'next/image'
import { urlFor } from '@/components/blocks/sanityImage'
import type { PortableTextComponents } from '@portabletext/react'

export const portableTextComponents: PortableTextComponents = {
  types: {
    iconRow: ({ value }: { value: { icon?: { asset: unknown }; label?: string } }) => {
      if (!value.label) return null
      return (
        <div className="flex items-center gap-2 mt-4 mb-1 not-prose">
          {value.icon?.asset && (
            <Image
              src={urlFor(value.icon.asset).width(24).height(24).url()}
              alt=""
              width={24}
              height={24}
              className="object-contain flex-shrink-0"
            />
          )}
          <span className="font-bold text-base">{value.label}</span>
        </div>
      )
    },
  },
}
