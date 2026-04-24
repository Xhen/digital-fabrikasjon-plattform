'use server'

import { revalidatePath } from 'next/cache'
import { getWriteClient } from '@/lib/sanity/client'
import { getCurrentUserWithRole } from '@/lib/supabase/server'
import { isSuperAdmin } from '@/lib/auth/roles'

async function requireSuperAdmin() {
  const user = await getCurrentUserWithRole()
  if (!user || !isSuperAdmin(user.role)) {
    throw new Error('Kun SUPER_ADMIN kan administrere organisasjoner')
  }
}

export async function createOrganization(formData: FormData): Promise<void> {
  await requireSuperAdmin()

  const name = formData.get('name') as string
  const url = formData.get('url') as string
  const slug = formData.get('slug') as string

  if (!name?.trim() || !url?.trim() || !slug?.trim()) throw new Error('Navn, slug og URL er påkrevd')

  const writeClient = getWriteClient()
  const org = await writeClient.create({
    _type: 'organization',
    name: name.trim(),
    slug: { _type: 'slug', current: slug },
    url: url.trim(),
    active: true,
  })

  const orgRef = { _type: 'reference', _ref: org._id }

  const defaultCategories = ['Utendørs', 'Bærekraft', 'Husholdning', 'Gadget', 'Leker og spill', 'Interiør', 'Annet']
  const defaultTechnologies = ['3D-printing', 'Laserkutting', 'Vinylkutter', 'Airbrushing']

  await Promise.all([
    ...defaultCategories.map((name) =>
      writeClient.create({ _type: 'projectCategory', name, organization: orgRef })
    ),
    ...defaultTechnologies.map((name) =>
      writeClient.create({ _type: 'technologyTag', name, organization: orgRef })
    ),
  ])

  revalidatePath('/admin/organizations')
}

export async function toggleOrganizationActive(orgId: string, active: boolean): Promise<void> {
  await requireSuperAdmin()

  const writeClient = getWriteClient()
  await writeClient.patch(orgId).set({ active }).commit()

  revalidatePath('/admin/organizations')
}

export async function updateOrganization(orgId: string, formData: FormData): Promise<void> {
  await requireSuperAdmin()

  const name = formData.get('name') as string
  const url = formData.get('url') as string

  if (!name?.trim() || !url?.trim()) throw new Error('Navn og URL er påkrevd')

  const writeClient = getWriteClient()
  await writeClient.patch(orgId).set({ name: name.trim(), url: url.trim() }).commit()

  revalidatePath('/admin/organizations')
}
