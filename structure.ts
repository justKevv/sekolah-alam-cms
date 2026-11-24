import type {StructureResolver} from 'sanity/structure'

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Menu')
    .items([
      S.listItem()
        .title('Featured Posts')
        .child(
          S.document()
            .schemaType('featured')
            .documentId('homepageSettings'),
        ),
      
      S.listItem()
        .title('About Page')
        .child(
          S.document()
            .schemaType('aboutPage')
            .documentId('aboutContent'),
        ),

      S.divider(),

      S.listItem()
        .title('School of life')
        .child(
          S.list()
            .title('School of life')
            .items([
              S.listItem()
                .title('Sekolah')
                .child(
                  S.document()
                    .schemaType('sekolah')
                    .documentId('sekolahContent'),
                ),
            ]),
        ),

      S.listItem()
        .title('Impactful Actions')
        .child(
          S.list()
            .title('Impactful Actions')
            .items([
              S.documentTypeListItem('program').title('Programs'),
              S.listItem()
                .title('Kegiatan')
                .child(
                  S.document()
                    .schemaType('kegiatan')
                    .documentId('kegiatanContent'),
                ),
              S.documentTypeListItem('karya').title('Karya'),
            ]),
        ),
      
      S.listItem()
        .title('Insight & Solution')
        .child(
          S.list()
            .title('Insight & Solution')
            .items([
              S.listItem()
                .title('Inspirasi')
                .child(
                  S.list()
                    .title('Inspirasi')
                    .items([
                      S.documentTypeListItem('berita').title('News'),
                      S.documentTypeListItem('artikel').title('Articles'),
                      S.documentTypeListItem('opini').title('Opinions'),
                      S.documentTypeListItem('blog').title('Blog'),
                    ]),
                ),
            ]),
        ),
      
      S.listItem()
        .title('Collaboration')
        .child(
          S.list()
            .title('Collaboration')
            .items([
              S.listItem()
                .title('Lokus SAI')
                .child(
                  S.document()
                    .schemaType('lokusSai')
                    .documentId('lokusSaiContent'),
                ),
              S.listItem()
                .title('Sahabat SAI')
                .child(
                  S.document()
                    .schemaType('sahabatSai')
                    .documentId('sahabatSaiContent'),
                ),
              S.listItem()
                .title('Alumni')
                .child(
                  S.document()
                    .schemaType('alumni')
                    .documentId('alumniContent'),
                ),
              S.listItem()
                .title('Unit Usaha')
                .child(
                  S.document()
                    .schemaType('unitUsaha')
                    .documentId('unitUsahaContent'),
                ),
            ]),
        ),
      
      S.listItem()
        .title("Let's Jump")
        .child(
          S.list()
            .title("Let's Jump")
            .items([
              S.listItem()
                .title('Guru Yang Menginspirasi')
                .child(
                  S.document()
                    .schemaType('guruYangMenginspirasi')
                    .documentId('guruContent'),
                ),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title('Social Settings')
        .child(
          S.document()
            .schemaType('socialSettings')
            .documentId('socialSettingsContent'),
        ),
    ])