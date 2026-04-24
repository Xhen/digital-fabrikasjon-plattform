import { client } from '@/lib/sanity/client'

export interface SanityImageAsset {
  _id: string
  url: string
}

export interface SanityImage {
  asset: SanityImageAsset
  hotspot?: { x: number; y: number }
  crop?: { top: number; bottom: number; left: number; right: number }
  alt?: string
}

export interface TagRef {
  _id: string
  name: string
}

export interface ProjectSummary {
  _id: string
  title: string
  slug: { current: string }
  status: 'draft' | 'pending' | 'approved' | 'rejected'
  visibility: 'public' | 'private'
  coverImage?: SanityImage
  candidates?: string[]
  projectCategory?: TagRef
  technologies?: TagRef[]
  semester?: string
  backgroundColor?: string
  orgName?: string
}

export interface ProjectAttachment {
  _key: string
  url: string
  filename: string
}

export interface ProjectDetail extends ProjectSummary {
  description?: string
  processDescription?: string
  resultDescription?: string
  backgroundColor?: string
  content?: unknown[]
  attachments?: ProjectAttachment[]
}

/** Henter prosjekt inkl. editPassword – kun bruk server-side! */
export async function getProjectBySlug(slug: string): Promise<(ProjectDetail & { editPassword: string }) | null> {
  return client.fetch(
    `*[_type == "project" && slug.current == $slug][0] {
      _id,
      title,
      slug,
      editPassword,
      status,
      coverImage { asset->{ _id, url }, hotspot, crop, alt },
      content,
      attachments[] { _key, description, asset->{ _id, url } }
    }`,
    { slug }
  )
}

/** Henter prosjekt for visning – uten passord */
export async function getProjectById(id: string): Promise<ProjectDetail | null> {
  return client.fetch(
    `*[_type == "project" && _id == $id][0] {
      _id,
      title,
      slug,
      status,
      visibility,
      candidates,
      "projectCategory": projectCategory->{ _id, name },
      "technologies": technologies[defined(@->_id)]->{ _id, name },
      semester,
      backgroundColor,
      description,
      processDescription,
      resultDescription,
      coverImage { asset->{ _id, url }, hotspot, crop, alt },
      content,
      attachments[] { _key, "url": asset->url, "filename": asset->originalFilename }
    }`,
    { id }
  )
}

/** Henter godkjente, offentlige prosjekter (for publisk visning) med valgfrie filtre */
export async function getPublicProjectsByOrganization(
  orgSlug: string,
  filters: { category?: string; tech?: string; semester?: string } = {}
): Promise<ProjectSummary[]> {
  const { category = '', tech = '', semester = '' } = filters
  return client.fetch(
    `*[_type == "project"
      && organization->slug.current == $orgSlug
      && status == "approved"
      && visibility == "public"
      && ($category == "" || projectCategory._ref == $category)
      && ($tech == "" || $tech in technologies[]._ref)
      && ($semester == "" || semester == $semester)
    ] | order(_createdAt desc) {
      _id, title, slug, status, visibility,
      coverImage { asset->{ _id, url }, hotspot, crop, alt },
      candidates,
      "projectCategory": projectCategory->{ _id, name },
      "technologies": technologies[defined(@->_id)]->{ _id, name },
      semester, backgroundColor,
      "orgName": organization->name
    }`,
    { orgSlug, category, tech, semester }
  )
}

/** Henter alle prosjekter for en organisasjon (brukes av admin og prosjektoversikt) */
export async function getProjectsByOrganization(orgSlug: string): Promise<ProjectSummary[]> {
  return client.fetch(
    `*[_type == "project" && organization->slug.current == $orgSlug] | order(_createdAt desc) {
      _id, title, slug, status, visibility,
      coverImage { asset->{ _id, url }, hotspot, crop, alt },
      candidates,
      "projectCategory": projectCategory->{ _id, name },
      "technologies": technologies[defined(@->_id)]->{ _id, name },
      semester
    }`,
    { orgSlug }
  )
}

/** Henter kategorier for en organisasjon */
export async function getProjectCategoriesByOrg(orgSlug: string): Promise<TagRef[]> {
  return client.fetch(
    `*[_type == "projectCategory" && organization->slug.current == $orgSlug] | order(name asc) { _id, name }`,
    { orgSlug }
  )
}

/** Henter teknologi-tags for en organisasjon */
export async function getTechnologyTagsByOrg(orgSlug: string): Promise<TagRef[]> {
  return client.fetch(
    `*[_type == "technologyTag" && organization->slug.current == $orgSlug] | order(name asc) { _id, name }`,
    { orgSlug }
  )
}

/** Oppdaterer status på et prosjekt – kun admin, krever write-token */
export async function updateProjectStatus(
  projectId: string,
  status: 'draft' | 'pending' | 'approved' | 'rejected',
  writeClient: typeof client
): Promise<void> {
  await writeClient.patch(projectId).set({ status }).commit()
}
