import type { StructureBuilder, StructureResolver } from 'sanity/structure'

export const structure: StructureResolver = (S, context) => {
  const { documentStore } = context

  // Fetch all organizations to build the structure dynamically
  const orgsQuery = `*[_type == "organization"] | order(name asc) { _id, name, slug }`

  return S.list()
    .title('Innhold')
    .items([
      // --- Per-organization section ---
      S.listItem()
        .title('Innhold')
        .icon(() => '🏢')
        .child(
          S.documentTypeList('organization')
            .title('Velg organisasjon')
            .child((orgId) =>
              S.list()
                .title('Innhold')
                .items([
                  S.listItem()
                    .title('System sider')
                    .icon(() => '🏠')
                    .child(
                      S.documentList()
                        .title('System sider')
                        .filter('_type == "page" && organization._ref == $orgId && isSystemPage == true')
                        .params({ orgId })
                        .initialValueTemplates([
                          S.initialValueTemplateItem('page-system'),
                        ])
                    ),

                  S.listItem()
                    .title('Teknologier')
                    .icon(() => '📄')
                    .child(
                      S.documentList()
                        .title('Teknologier')
                        .filter('_type == "page" && organization._ref == $orgId && pageGroup == "technology" && !defined(parentPage)')
                        .params({ orgId })
                        .defaultOrdering([{ field: 'order', direction: 'asc' }])
                        .initialValueTemplates([
                          S.initialValueTemplateItem('page-technology-category', { orgId }),
                        ])
                        .child((pageId) =>
                          S.list()
                            .title('Teknologi')
                            .items([
                              S.documentListItem()
                                .id(pageId)
                                .schemaType('page')
                                .title('Rediger kategori'),
                              S.listItem()
                                .title('Undersider')
                                .icon(() => '📄')
                                .child(
                                  S.documentList()
                                    .title('Undersider')
                                    .filter('_type == "page" && parentPage._ref == $pageId')
                                    .params({ pageId })
                                    .defaultOrdering([{ field: 'order', direction: 'asc' }])
                                    .initialValueTemplates([
                                      S.initialValueTemplateItem('page-technology-child', { parentId: pageId, orgId }),
                                    ])
                                ),
                            ])
                        )
                    ),

                  S.divider(),

                  S.listItem()
                    .title('Kurs')
                    .icon(() => '📚')
                    .child(
                      S.documentList()
                        .title('Kurs')
                        .filter('_type == "course" && organization._ref == $orgId')
                        .params({ orgId })
                        .defaultOrdering([{ field: 'order', direction: 'asc' }])
                    ),

                  S.listItem()
                    .title('Prosjekter')
                    .icon(() => '🛠️')
                    .child(
                      S.documentList()
                        .title('Prosjekter')
                        .filter('_type == "project" && organization._ref == $orgId')
                        .params({ orgId })
                        .defaultOrdering([{ field: '_createdAt', direction: 'desc' }])
                    ),

                  S.divider(),

                  S.listItem()
                    .title('Prosjektkategorier')
                    .icon(() => '🏷️')
                    .child(
                      S.documentList()
                        .title('Prosjektkategorier')
                        .filter('_type == "projectCategory" && organization._ref == $orgId')
                        .params({ orgId })
                        .defaultOrdering([{ field: 'name', direction: 'asc' }])
                    ),

                  S.listItem()
                    .title('Teknologi-tags')
                    .icon(() => '🔧')
                    .child(
                      S.documentList()
                        .title('Teknologi-tags')
                        .filter('_type == "technologyTag" && organization._ref == $orgId')
                        .params({ orgId })
                        .defaultOrdering([{ field: 'name', direction: 'asc' }])
                    ),
                ])
            )
        ),

      S.divider(),

      S.listItem()
        .title('Administrer organisasjoner')
        .icon(() => '⚙️')
        .child(S.documentTypeList('organization').title('Administrer organisasjoner')),
    ])
}
