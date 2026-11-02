import {defineField, defineType} from 'sanity'

export const kegiatanType = defineType({
  name: 'kegiatan',
  title: 'Kegiatan',
  type: 'document',
  fields: [
    defineField({
      name: 'yangAkanDatang',
      type: 'object',
      fields: [
        defineField({
          name: 'images',
          type: 'array',
          of: [
            {
              type: 'image',
              fields: [
                defineField({
                  name: 'alt',
                  type: 'string',
                }),
              ],
            },
          ],
        }),
      ],
    }),
    defineField({
      name: 'kegiatanTerlaksana',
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
              type: 'string',
            }),
            defineField({
              name: 'description',
              type: 'array',
              of: [{type: 'block'}],
            }),
            defineField({
              name: 'images',
              type: 'array',
              of: [
                {
                  type: 'image',
                  fields: [
                    defineField({
                      name: 'alt',
                      type: 'string',
                    }),
                  ],
                },
              ],
            }),
          ],
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Kegiatan'}),
  },
})
