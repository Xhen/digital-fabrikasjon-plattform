import { defineField, defineType } from 'sanity'
import { PasswordInput } from '../../components/PasswordInput'

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  groups: [
    { name: 'info', title: 'Info', default: true },
    { name: 'meta', title: 'Details' },
    { name: 'settings', title: 'Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
      group: 'info',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 200 },
      validation: (Rule) => Rule.required(),
      group: 'info',
    }),
    defineField({
      name: 'candidates',
      title: 'Participants',
      type: 'array',
      of: [{ type: 'string' }],
      description: 'Names of the project participants',
      group: 'info',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      description: 'Preview image shown in the project overview',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
      ],
      group: 'info',
    }),
    defineField({
      name: 'description',
      title: 'Project Description',
      type: 'text',
      description: 'What, why, how',
      group: 'info',
    }),
    defineField({
      name: 'processDescription',
      title: 'Process Description',
      type: 'text',
      description: 'Use of technology, development',
      group: 'info',
    }),
    defineField({
      name: 'resultDescription',
      title: 'Result Description',
      type: 'text',
      description: 'Prototype, findings',
      group: 'info',
    }),
    defineField({
      name: 'content',
      title: 'Rich Content',
      type: 'blockContent',
      group: 'info',
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background Color (hex)',
      type: 'string',
      description: 'Hex color, e.g. #DBD6C2',
      validation: (Rule) =>
        Rule.regex(/^#[0-9a-fA-F]{6}$/, {
          name: 'hex color',
          invert: false,
        }).warning('Must be a valid hex color, e.g. #DBD6C2'),
      group: 'meta',
    }),
    defineField({
      name: 'projectCategory',
      title: 'Category',
      type: 'reference',
      to: [{ type: 'projectCategory' }],
      options: {
        filter: 'organization._ref == ^.organization._ref',
      },
      group: 'meta',
    }),
    defineField({
      name: 'technologies',
      title: 'Technologies used',
      type: 'array',
      of: [{
        type: 'reference',
        to: [{ type: 'technologyTag' }],
        options: {
          filter: 'organization._ref == ^.^.organization._ref',
        },
      }],
      group: 'meta',
    }),
    defineField({
      name: 'semester',
      title: 'Semester',
      type: 'string',
      description: 'e.g. "Vår 2025" or "Høst 2024"',
      group: 'meta',
    }),
    defineField({
      name: 'visibility',
      title: 'Visibility',
      type: 'string',
      options: {
        list: [
          { title: 'Public – visible in the project listing', value: 'public' },
          { title: 'Private – only accessible via direct link', value: 'private' },
        ],
        layout: 'radio',
      },
      initialValue: 'private',
      group: 'settings',
    }),
    defineField({
      name: 'editPassword',
      title: 'Edit Password',
      type: 'string',
      description: 'Password for editing this project',
      validation: (Rule) => Rule.required(),
      components: { input: PasswordInput },
      group: 'settings',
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
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {
        list: [
          { title: 'Pending Approval', value: 'pending' },
          { title: 'Approved', value: 'approved' },
          { title: 'Rejected', value: 'rejected' },
        ],
        layout: 'radio',
      },
      initialValue: 'pending',
      group: 'settings',
    }),
    defineField({
      name: 'attachments',
      title: 'Attachments',
      type: 'array',
      of: [
        {
          type: 'file',
          fields: [
            defineField({ name: 'description', title: 'Description', type: 'string' }),
          ],
        },
      ],
      group: 'info',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      organization: 'organization.name',
      status: 'status',
      visibility: 'visibility',
    },
    prepare({ title, organization, status, visibility }) {
      const vis = visibility === 'public' ? '🌍' : '🔒'
      return {
        title,
        subtitle: `${organization || 'No org'} – ${status || 'pending'} ${vis}`,
      }
    },
  },
})
