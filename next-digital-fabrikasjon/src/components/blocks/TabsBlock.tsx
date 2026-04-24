'use client'

import { useState } from 'react'
import { BlockRenderer } from './BlockRenderer'
import type { TabsBlockProps } from './types'

export function TabsBlock({ tabs }: TabsBlockProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!tabs?.length) return null

  const active = tabs[activeIndex]

  return (
    <div className="w-full">
      <div className="flex flex-wrap gap-3 mb-6">
        {tabs.map((tab, i) => (
          <button
            key={tab._key}
            onClick={() => setActiveIndex(i)}
            className={`px-6 py-3 rounded-xl font-semibold text-base transition-colors border-2 border-[#E69138] ${
              i === activeIndex
                ? 'bg-[#E69138] text-white'
                : 'bg-transparent text-[#E69138] hover:bg-[#E69138]/10'
            }`}
          >
            {tab.title}
          </button>
        ))}
      </div>

      <div>
        <BlockRenderer blocks={active.content ?? []} />
      </div>
    </div>
  )
}
