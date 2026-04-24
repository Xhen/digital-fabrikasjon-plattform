import { defineField, defineType, defineArrayMember } from 'sanity'

export const course = defineType({
  name: 'course',
  title: 'Course',
  type: 'document',
  groups: [
    { name: 'content', title: 'Content', default: true },
    { name: 'quiz', title: 'Quiz' },
    { name: 'settings', title: 'Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 200 },
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'description',
      title: 'Short description',
      type: 'text',
      rows: 2,
      description: 'Shown on the course listing page',
      group: 'content',
    }),
    defineField({
      name: 'content',
      title: 'Course content (legacy)',
      type: 'blockContent',
      description: 'Legacy single-page content. Use "Course sections" instead for multi-section courses.',
      group: 'content',
      hidden: ({ document }) => Array.isArray((document as { sections?: unknown[] })?.sections) && ((document as { sections?: unknown[] }).sections?.length ?? 0) > 0,
    }),
    defineField({
      name: 'sections',
      title: 'Course sections',
      type: 'array',
      group: 'content',
      description: 'Each section appears as a sidebar item with its own content and prev/next navigation.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'courseSection',
          title: 'Section',
          fields: [
            defineField({
              name: 'title',
              title: 'Section title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'content',
              title: 'Section content',
              type: 'blockContent',
            }),
          ],
          preview: { select: { title: 'title' } },
        }),
      ],
    }),
    defineField({
      name: 'organization',
      title: 'Organization',
      type: 'reference',
      to: [{ type: 'organization' }],
      validation: (Rule) => Rule.required(),
      group: 'settings',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'category' }],
      description: 'Optional: group this course under a category',
      group: 'settings',
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'image',
      description: 'Icon shown on the course listing card',
      options: { hotspot: false },
      group: 'content',
    }),
    defineField({
      name: 'courseType',
      title: 'Course type',
      type: 'string',
      options: {
        list: [
          { title: 'Digital', value: 'digital' },
          { title: 'Physical', value: 'physical' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
      initialValue: 'digital',
      group: 'settings',
    }),
    defineField({
      name: 'mandatory',
      title: 'Mandatory',
      type: 'boolean',
      description: 'Mark as mandatory (shown in the "Mandatory courses" section)',
      initialValue: false,
      hidden: ({ document }) => document?.courseType === 'physical',
      group: 'settings',
    }),
    defineField({
      name: 'externalUrl',
      title: 'Registration URL',
      type: 'url',
      description: 'Required for physical courses – users are sent directly to this URL',
      hidden: ({ document }) => document?.courseType !== 'physical',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if ((context.document as { courseType?: string })?.courseType === 'physical' && !value) {
            return 'Registration URL is required for physical courses'
          }
          return true
        }),
      group: 'settings',
    }),
    defineField({
      name: 'active',
      title: 'Active',
      type: 'boolean',
      description: 'Only active courses are visible on the site',
      initialValue: false,
      group: 'settings',
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Display order on the course listing page',
      initialValue: 0,
      group: 'settings',
    }),
    defineField({
      name: 'quizQuestions',
      title: 'Quiz questions',
      type: 'array',
      group: 'quiz',
      hidden: ({ document }) => document?.courseType === 'physical',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'quizQuestion',
          title: 'Question',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'options',
              title: 'Answer options',
              type: 'array',
              of: [{ type: 'string' }],
              description: 'Minimum 2, maximum 6 options',
              validation: (Rule) => Rule.min(2).max(6).required(),
            }),
            defineField({
              name: 'correctOptionIndex',
              title: 'Correct answer (index)',
              type: 'number',
              description: '0 = first option, 1 = second option, etc.',
              validation: (Rule) => Rule.required().min(0),
            }),
            defineField({
              name: 'explanation',
              title: 'Explanation (shown after answering)',
              type: 'text',
              rows: 2,
            }),
          ],
          preview: {
            select: { title: 'question' },
          },
        }),
      ],
    }),
    defineField({
      name: 'passingScore',
      title: 'Passing score (%)',
      type: 'number',
      description: 'Minimum percentage of correct answers to pass (e.g. 70 = 70%)',
      initialValue: 70,
      validation: (Rule) => Rule.min(1).max(100),
      hidden: ({ document }) => document?.courseType === 'physical',
      group: 'quiz',
    }),
  ],
  orderings: [
    {
      title: 'Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      active: 'active',
      organization: 'organization.name',
      courseType: 'courseType',
      mandatory: 'mandatory',
    },
    prepare({ title, active, organization, courseType, mandatory }) {
      const type = courseType === 'physical' ? 'Physical' : 'Digital'
      const mand = mandatory ? ' · Mandatory' : ''
      return {
        title,
        subtitle: `${organization || 'No org'} – ${type}${mand} – ${active ? 'Active' : 'Draft'}`,
      }
    },
  },
})
