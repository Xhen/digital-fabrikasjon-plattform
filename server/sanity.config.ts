import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {presentationTool} from 'sanity/presentation'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

export default defineConfig({
  name: 'default',
  title: 'digital-fabrikasjon-platform',

  projectId: 'rnl5hcxh',
  dataset: 'production',

  plugins: [
    structureTool({ structure }),
    presentationTool({
      previewUrl: {
        origin: 'http://localhost:3000',
        preview: '/',
        draftMode: {
          enable: '/api/draft-mode/enable',
        },
      },
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        id: 'page-technology',
        title: 'Technology page',
        schemaType: 'page',
        value: { pageGroup: 'technology' },
      },
      {
        id: 'page-technology-category',
        title: 'Technology category page',
        schemaType: 'page',
        parameters: [{ name: 'orgId', title: 'Organization ID', type: 'string' }],
        value: ({ orgId }: { orgId: string }) => ({
          pageGroup: 'technology',
          organization: { _type: 'reference', _ref: orgId.replace(/^drafts\./, '') },
        }),
      },
      {
        id: 'page-technology-child',
        title: 'Technology sub-page',
        schemaType: 'page',
        parameters: [
          { name: 'parentId', title: 'Parent Page ID', type: 'string' },
          { name: 'orgId', title: 'Organization ID', type: 'string' },
        ],
        value: ({ parentId, orgId }: { parentId: string; orgId: string }) => ({
          pageGroup: 'technology',
          parentPage: { _type: 'reference', _ref: parentId.replace(/^drafts\./, '') },
          organization: { _type: 'reference', _ref: orgId.replace(/^drafts\./, '') },
        }),
      },
      {
        id: 'page-system',
        title: 'System page',
        schemaType: 'page',
        value: { isSystemPage: true, layout: 'sections', active: true },
      },
    ],
  },
})
