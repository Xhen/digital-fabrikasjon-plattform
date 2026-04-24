import { client } from '@/lib/sanity/client'

export interface PageSection {
  _key: string
  title?: string
  align?: 'left' | 'center' | 'right'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  content: any[]
}

export interface ChildPageRef {
  _id: string
  name: string
  slug: { current: string }
}

export interface SanityPage {
  _id: string
  name: string
  slug: { current: string }
  description?: string
  layout: 'full' | 'sections'
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  blocks: any[]
  sections: PageSection[]
  pageGroup: string | null
  parentPage?: { name: string; slug: { current: string } }
  childPages: ChildPageRef[]
  siblingPages: ChildPageRef[]
}

export async function getPageBySlug(
  orgSlug: string,
  slug: string
): Promise<SanityPage | null> {
  return client.fetch(
    `*[_type == "page"
      && organization->slug.current == $orgSlug
      && slug.current == $slug
      && active == true][0] {
      _id,
      name,
      slug,
      description,
      layout,
      pageGroup,
      "parentPage": parentPage->{ name, slug },
      "childPages": *[_type == "page" && parentPage._ref == ^._id && active == true] | order(order asc) { _id, name, slug },
      "siblingPages": *[_type == "page" && defined(^.parentPage._ref) && parentPage._ref == ^.parentPage._ref && active == true] | order(order asc) { _id, name, slug },
      sections[]{
        _key,
        title,
        align,
        content[]{
          ...,
          _type == "cardGridBlock" => {
            "cards": cards[]{
              ...,
              "pageRef": pageRef->{ _id, slug, "orgSlug": organization->slug.current }
            }
          }
        }
      },
      "blocks": blocks[]{
        ...,
        _type == "cardGridBlock" => {
          "cards": cards[]{
            ...,
            "pageRef": pageRef->{ _id, slug, "orgSlug": organization->slug.current }
          }
        },
        _type == "versionListBlock" => {
          "items": items[]{
            ...,
            "pageRef": pageRef->{ _id, slug, "orgSlug": organization->slug.current }
          }
        },
        _type == "guideBlock" => {
          "steps": steps[]{
            ...,
            "courseLink": courseLink{
              label,
              href,
              "courseRef": courseRef->{ _id, slug, "orgSlug": organization->slug.current }
            }
          }
        },
        _type == "numberedListBlock" => {
          "items": items[]{
            _key,
            text,
            "content": content[]{
              ...,
              _type == "courseLinkBlock" => {
                label,
                buttonLabel,
                icon,
                href,
                "courseRef": courseRef->{ _id, slug, "orgSlug": organization->slug.current }
              }
            }
          }
        },
        _type == "tabsBlock" => {
          "tabs": tabs[]{
            _key,
            title,
            "content": content[]{
              ...,
              _type == "courseLinkBlock" => {
                label,
                buttonLabel,
                icon,
                href,
                "courseRef": courseRef->{ _id, slug, "orgSlug": organization->slug.current }
              },
              _type == "guideBlock" => {
                "steps": steps[]{
                  ...,
                  "courseLink": courseLink{
                    label,
                    href,
                    "courseRef": courseRef->{ _id, slug, "orgSlug": organization->slug.current }
                  }
                }
              }
            }
          }
        }
      }
    }`,
    { orgSlug, slug }
  )
}

export interface TechnologyPage {
  _id: string
  name: string
  slug: { current: string }
  icon?: { asset: { _ref: string } }
}

export async function pageExists(orgSlug: string, slug: string): Promise<boolean> {
  const count = await client.fetch<number>(
    `count(*[_type == "page" && organization->slug.current == $orgSlug && slug.current == $slug && active == true])`,
    { orgSlug, slug }
  )
  return count > 0
}

export async function getPagesByCategory(
  orgSlug: string,
  group: string
): Promise<TechnologyPage[]> {
  return client.fetch(
    `*[_type == "page"
      && organization->slug.current == $orgSlug
      && pageGroup == $group
      && active == true
      && !defined(parentPage)
    ] | order(order asc) {
      _id,
      name,
      slug,
      icon { asset }
    }`,
    { orgSlug, group }
  )
}
