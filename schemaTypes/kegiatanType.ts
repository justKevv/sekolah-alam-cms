import {defineField, defineType} from 'sanity'
import {localizedPreviewValue} from './localizedPreview'

export const kegiatanType = defineType({
  name: 'kegiatan',
  title: 'Kegiatan',
  type: 'document',
  fields: [
    defineField({
      name: 'yangAkanDatang',
      title: 'Yang Akan Datang',
      type: 'object',
      fields: [
        defineField({
          name: 'images',
          title: 'Images',
          type: 'array',
          of: [
            {
              type: 'image',
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative Text',
                  type: 'internationalizedArrayString',
                }),
              ],
            },
          ],
        }),
      ],
    }),
    defineField({
      name: 'kegiatanTerlaksana',
      title: 'Kegiatan Terlaksana',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'dateAdded',
              title: 'Date added',
              type: 'datetime',
            }),
            defineField({
              name: 'title',
              title: 'Title',
              type: 'internationalizedArrayString',
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'internationalizedArrayLocalizedPortableText',
            }),
            defineField({
              name: 'images',
              title: 'Images',
              type: 'array',
              of: [
                {
                  type: 'image',
                  fields: [
                    defineField({
                      name: 'alt',
                      title: 'Alternative Text',
                      type: 'internationalizedArrayString',
                    }),
                  ],
                },
              ],
            }),
          ],
          preview: {
            select: {
              title: 'title',
              dateAdded: 'dateAdded',
              media: 'images.0',
            },
            prepare({title, dateAdded, media}) {
              const timestamp = typeof dateAdded === 'string' ? Date.parse(dateAdded) : Number.NaN

              return {
                title: localizedPreviewValue(title) || 'Kegiatan terlaksana',
                subtitle: Number.isFinite(timestamp)
                  ? new Intl.DateTimeFormat('id-ID', {dateStyle: 'long'}).format(
                      new Date(timestamp),
                    )
                  : undefined,
                media,
              }
            },
          },
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Kegiatan'}),
  },
})
