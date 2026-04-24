import { defineField, defineType, defineArrayMember } from 'sanity'
import { SystemSlugInput } from '../../components/SystemSlugInput'

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'settings',
      title: 'Settings',
    },
  ],
  fields: [
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Whether this page is visible on the site',
      initialValue: false,
      group: 'content',
    }),
    defineField({
      name: 'organization',
      title: 'Organization',
      type: 'reference',
      to: [{ type: 'organization' }],
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'name',
      title: 'Page Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      components: { input: SystemSlugInput },
      options: {
        source: 'name',
        maxLength: 200,
        isUnique: async (slug, context) => {
          const { document, getClient } = context
          const client = getClient({ apiVersion: '2024-01-01' })
          const orgRef = (document as { organization?: { _ref?: string } })?.organization?._ref
          if (!orgRef) return true
          const rawId = (document?._id ?? '').replace(/^drafts\./, '')
          const count = await client.fetch<number>(
            `count(*[_type == "page" && slug.current == $slug && organization._ref == $orgRef && _id != $id && _id != $draftId])`,
            { slug, orgRef, id: rawId, draftId: `drafts.${rawId}` }
          )
          return count === 0
        },
      },
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'isSystemPage',
      title: 'System page (slug locked)',
      type: 'boolean',
      description: 'Auto-created by the system. Slug cannot be changed.',
      initialValue: false,
      hidden: true,
      group: 'settings',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 2,
      description: 'Short description for SEO and previews',
      group: 'content',
    }),
    defineField({
      name: 'parentPage',
      title: 'Parent page',
      type: 'reference',
      to: [{ type: 'page' }],
      description: 'Set this to make the page appear as a sub-tab under another page (SectionedPage nav)',
      options: {
        filter: ({ document }) => {
          const orgRef = (document as { organization?: { _ref?: string } })?.organization?._ref
          if (!orgRef) return { filter: '_type == "page"' }
          return {
            filter: '_type == "page" && organization._ref == $orgRef && !defined(parentPage)',
            params: { orgRef },
          }
        },
      },
      group: 'content',
    }),
    defineField({
      name: 'pageGroup',
      title: 'Page group',
      type: 'string',
      hidden: true,
      group: 'settings',
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'image',
      description: 'Icon shown on technology overview cards',
      options: { hotspot: false },
      group: 'content',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Display order within the category (lower numbers appear first)',
      initialValue: 0,
      group: 'settings',
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      description: 'Full: standard content page. Sections: left sidebar nav + content panel (like "Om oss")',
      options: {
        list: [
          { title: 'Full width', value: 'full' },
          { title: 'Sections (sidebar nav)', value: 'sections' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'full',
      group: 'settings',
    }),
    defineField({
      name: 'blocks',
      title: 'Page Content',
      type: 'array',
      description: 'Build your page by adding and arranging content blocks',
      group: 'content',
      hidden: ({ document }) => document?.layout === 'sections',
      of: [
        defineArrayMember({ type: 'heroBlock' }),
        defineArrayMember({ type: 'textBlock' }),
        defineArrayMember({ type: 'imageBlock' }),
        defineArrayMember({ type: 'imageGalleryBlock' }),
        defineArrayMember({ type: 'ctaBlock' }),
        defineArrayMember({ type: 'videoBlock' }),
        defineArrayMember({ type: 'accordionBlock' }),
        defineArrayMember({ type: 'cardGridBlock' }),
        defineArrayMember({ type: 'dividerBlock' }),
        defineArrayMember({ type: 'versionListBlock' }),
        defineArrayMember({ type: 'guideBlock' }),
        defineArrayMember({ type: 'materialCardBlock' }),
        defineArrayMember({ type: 'staffGridBlock' }),
        defineArrayMember({ type: 'textImageBlock' }),
        defineArrayMember({ type: 'courseLinkBlock' }),
        defineArrayMember({ type: 'tabsBlock' }),
        defineArrayMember({ type: 'numberedListBlock' }),
      ],
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      description: 'Each section = one nav button on the left + content on the right',
      group: 'content',
      hidden: ({ document }) => document?.layout !== 'sections',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Section title',
              type: 'string',
            }),
            defineField({
              name: 'align',
              title: 'Content alignment',
              type: 'string',
              options: {
                list: [
                  { title: 'Left', value: 'left' },
                  { title: 'Center', value: 'center' },
                  { title: 'Right', value: 'right' },
                ],
                layout: 'radio',
                direction: 'horizontal',
              },
              initialValue: 'left',
            }),
            defineField({
              name: 'content',
              title: 'Content',
              type: 'array',
              of: [
                defineArrayMember({ type: 'textBlock' }),
                defineArrayMember({ type: 'imageBlock' }),
                defineArrayMember({ type: 'imageGalleryBlock' }),
                defineArrayMember({ type: 'videoBlock' }),
                defineArrayMember({ type: 'staffGridBlock' }),
                defineArrayMember({ type: 'materialCardBlock' }),
                defineArrayMember({ type: 'ctaBlock' }),
                defineArrayMember({ type: 'textImageBlock' }),
                defineArrayMember({ type: 'courseLinkBlock' }),
                defineArrayMember({ type: 'tabsBlock' }),
                defineArrayMember({ type: 'numberedListBlock' }),
              ],
            }),
          ],
          preview: {
            select: { title: 'title' },
          },
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
    {
      title: 'Name',
      name: 'nameAsc',
      by: [{ field: 'name', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'name',
      active: 'active',
      pageGroup: 'pageGroup',
      organization: 'organization.name',
    },
    prepare({ title, active, pageGroup, organization }) {
      const status = active ? 'Active' : 'Draft'
      const groupText = pageGroup ? ` | ${pageGroup}` : ''
      return {
        title,
        subtitle: `${organization || 'No org'} - ${status}${groupText}`,
      }
    },
  },
})
