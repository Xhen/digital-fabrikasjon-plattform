'use client'

import { useState } from 'react'
import Header from '@/components/ui/Header'
import EditProjectForm from './EditProjectForm'
import type { TagRef } from '@/lib/sanity/queries/project'

interface Props {
  projectId: string
  projectSlug: string
  organizationSlug: string
  initialTitle: string
  initialImageUrl?: string
  initialVisibility?: string
  initialCandidates?: string
  initialTechnologies?: TagRef[]
  initialProjectCategory?: TagRef
  initialSemester?: string
  initialBackgroundColor?: string
  initialDescription?: string
  initialProcessDescription?: string
  initialResultDescription?: string
  categories?: TagRef[]
  technologyTags?: TagRef[]
}

export default function EditProjectHero({ initialImageUrl, initialBackgroundColor, ...formProps }: Props) {
  const [liveImageUrl, setLiveImageUrl] = useState(initialImageUrl)
  const [liveBgColor, setLiveBgColor] = useState(initialBackgroundColor ?? '#FFE8C2')

  return (
    <>
      <Header
        title="REDIGER PROSJEKT"
        heroImage={liveImageUrl ? { url: liveImageUrl, bgColor: liveBgColor } : undefined}
      />
      <EditProjectForm
        {...formProps}
        initialImageUrl={liveImageUrl}
        initialBackgroundColor={liveBgColor}
        onImageChange={setLiveImageUrl}
        onColorChange={setLiveBgColor}
      />
    </>
  )
}
