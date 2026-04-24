'use client'

import { useState } from 'react'
import { set, unset } from 'sanity'
import { TextInput, Button, Flex } from '@sanity/ui'
import type { StringInputProps } from 'sanity'

export function PasswordInput(props: StringInputProps) {
  const [show, setShow] = useState(false)

  return (
    <Flex gap={2} align="center">
      <div style={{ flex: 1 }}>
        <TextInput
          type={show ? 'text' : 'password'}
          value={props.value ?? ''}
          onChange={(e) => {
            const val = (e.target as HTMLInputElement).value
            props.onChange(val ? set(val) : unset())
          }}
        />
      </div>
      <Button
        mode="ghost"
        tone="default"
        text={show ? 'Skjul' : 'Vis'}
        onClick={() => setShow((s) => !s)}
        type="button"
      />
    </Flex>
  )
}
