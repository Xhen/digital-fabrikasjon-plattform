'use client'

import { useFormValue, set, unset } from 'sanity'
import { Select, Card } from '@sanity/ui'
import type { ObjectInputProps } from 'sanity'

const SYSTEM_SLUGS = [
  { title: 'Om oss  →  /about-us', value: 'about-us' },
  { title: 'Veiledning  →  /projects/guidance', value: 'guidance' },
]

export function SystemSlugInput(props: ObjectInputProps) {
  const isSystemPage = useFormValue(['isSystemPage']) as boolean | undefined

  if (!isSystemPage) {
    return props.renderDefault(props)
  }

  const currentValue = (props.value as { current?: string } | undefined)?.current ?? ''

  return (
    <Card>
      <Select
        value={currentValue}
        onChange={(e) => {
          const val = (e.target as HTMLSelectElement).value
          props.onChange(val ? set({ _type: 'slug', current: val }) : unset())
        }}
      >
        <option value="">Velg side-slug…</option>
        {SYSTEM_SLUGS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.title}
          </option>
        ))}
      </Select>
    </Card>
  )
}
