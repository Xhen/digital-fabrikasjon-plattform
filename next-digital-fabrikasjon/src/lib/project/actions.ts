'use server'

import { revalidatePath } from 'next/cache'
import { getWriteClient } from '@/lib/sanity/client'
import DOMPurify from 'isomorphic-dompurify'

const ALLOWED_HTML_TAGS = ['h1','h2','h3','p','strong','em','ul','ol','li','br']

function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: ALLOWED_HTML_TAGS, ALLOWED_ATTR: [] })
}

export interface CreateProjectInput {
  title: string
  password: string
  description?: string
  organizationId: string
  coverImageFile?: FormData
}

/** Lager slug fra tittel (enkel slugify) */
function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'o')
    .replace(/å/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/** Oppretter nytt prosjekt i Sanity. Returnerer prosjekt-slug eller kaster feil. */
export async function createProject(formData: FormData): Promise<{ slug: string; id: string }> {
  const writeClient = getWriteClient()

  const title = formData.get('title') as string
  const password = formData.get('password') as string
  const organizationId = formData.get('organizationId') as string
  const candidatesRaw = formData.get('candidates') as string | null
  const visibility = (formData.get('visibility') as string | null) ?? 'private'
  const technologyIds = formData.getAll('technologies') as string[]
  const projectCategoryId = formData.get('projectCategory') as string | null

  const candidates = candidatesRaw
    ? candidatesRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  if (!title || !password || !organizationId) {
    throw new Error('Tittel, passord og organisasjon er påkrevd')
  }

  const slug = slugify(title)

  // Sjekk at slug ikke allerede finnes
  const existing = await writeClient.fetch(
    `*[_type == "project" && slug.current == $slug][0]._id`,
    { slug }
  )
  if (existing) {
    throw new Error(`Et prosjekt med dette navnet finnes allerede: "${slug}"`)
  }

  const doc = {
    _type: 'project',
    title,
    slug: { _type: 'slug', current: slug },
    editPassword: password,
    organization: { _type: 'reference', _ref: organizationId },
    status: 'pending',
    visibility,
    ...(candidates.length ? { candidates } : {}),
    ...(technologyIds.length ? { technologies: technologyIds.map((id) => ({ _type: 'reference', _ref: id, _key: id })) } : {}),
    ...(projectCategoryId ? { projectCategory: { _type: 'reference', _ref: projectCategoryId } } : {}),
  }

  const created = await writeClient.create(doc)

  return { slug, id: created._id }
}

/** Oppdaterer et eksisterende prosjekt. Krever at brukeren har gyldig cookie. */
export async function updateProject(
  projectId: string,
  formData: FormData
): Promise<void> {
  const writeClient = getWriteClient()

  const title = formData.get('title') as string
  const imageFile = formData.get('coverImage') as File | null
  const visibility = formData.get('visibility') as string | null
  const candidatesRaw = formData.get('candidates') as string | null
  const technologies = formData.getAll('technologies') as string[]
  const projectCategory = formData.get('projectCategory') as string | null
  const semester = formData.get('semester') as string | null
  const backgroundColor = formData.get('backgroundColor') as string | null
  const description = formData.get('description') as string | null
  const processDescription = formData.get('processDescription') as string | null
  const resultDescription = formData.get('resultDescription') as string | null

  const candidates = candidatesRaw
    ? candidatesRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : []

  const patch = writeClient.patch(projectId)

  if (title) {
    const newSlug = slugify(title)
    const conflict = await writeClient.fetch<string | null>(
      `*[_type == "project" && slug.current == $slug && _id != $id][0]._id`,
      { slug: newSlug, id: projectId }
    )
    if (conflict) throw new Error(`Et annet prosjekt bruker allerede slug "${newSlug}". Endre tittelen litt.`)
    patch.set({ title, slug: { _type: 'slug', current: newSlug } })
  }
  if (visibility) patch.set({ visibility })
  if (candidates.length) patch.set({ candidates })
  if (technologies.length) {
    patch.set({ technologies: technologies.map((id) => ({ _type: 'reference', _ref: id, _key: id })) })
  }
  if (projectCategory) {
    patch.set({ projectCategory: { _type: 'reference', _ref: projectCategory } })
  }
  if (semester?.trim()) patch.set({ semester: semester.trim() })
  if (backgroundColor) {
    if (!/^#[0-9a-fA-F]{6}$/.test(backgroundColor)) {
      throw new Error('Ugyldig farge – må være en hex-farge, f.eks. #DBD6C2')
    }
    patch.set({ backgroundColor })
  }
  if (description !== null) patch.set({ description: sanitizeHtml(description) })
  if (processDescription !== null) patch.set({ processDescription: sanitizeHtml(processDescription) })
  if (resultDescription !== null) patch.set({ resultDescription: sanitizeHtml(resultDescription) })

  if (imageFile && imageFile.size > 0) {
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer())
    const uploadedAsset = await writeClient.assets.upload('image', imageBuffer, {
      filename: imageFile.name,
      contentType: imageFile.type,
    })
    patch.set({
      coverImage: {
        _type: 'image',
        asset: { _type: 'reference', _ref: uploadedAsset._id },
      },
    })
  }

  await patch.commit()

  // Arbeidsfiler – upload and append separately after main patch
  const newFiles = formData.getAll('newAttachments') as File[]
  const newAttachments: object[] = []
  for (const file of newFiles) {
    if (!file || file.size === 0) continue
    const buffer = Buffer.from(await file.arrayBuffer())
    const uploaded = await writeClient.assets.upload('file', buffer, {
      filename: file.name,
      contentType: file.type,
    })
    newAttachments.push({
      _type: 'file',
      _key: `att_${uploaded._id.replace(/[^a-zA-Z0-9]/g, '_')}`,
      asset: { _type: 'reference', _ref: uploaded._id },
    })
  }

  if (newAttachments.length > 0) {
    await writeClient
      .patch(projectId)
      .setIfMissing({ attachments: [] })
      .append('attachments', newAttachments)
      .commit()
  }
}

/** Admin-funksjon: Setter nytt passord på prosjekt */
export async function adminSetProjectPassword(projectId: string, password: string): Promise<void> {
  if (!password || password.length < 8) throw new Error('Passord må være minst 8 tegn')
  const writeClient = getWriteClient()
  await writeClient.patch(projectId).set({ editPassword: password }).commit()
}

/** Admin-funksjon: Endrer status på prosjekt */
export async function adminUpdateProjectStatus(
  projectDocId: string,
  status: 'draft' | 'pending' | 'approved' | 'rejected'
): Promise<void> {
  const writeClient = getWriteClient()
  await writeClient.patch(projectDocId).set({ status }).commit()
  revalidatePath('/admin/projects')
}
