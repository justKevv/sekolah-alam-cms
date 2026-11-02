import {defineField, defineType} from 'sanity'

export const sahabatSaiType = defineType({
  name: 'sahabatSai',
  title: 'Sahabat SAI',
  type: 'document',
  fields: [
    defineField({
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'gallery',
      type: 'array',
      of: [
        defineField({
          name: 'galleryImage',
          title: 'Gallery Image',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              validation: (rule) => rule.required(),
              options: { hotspot: true }
            }),
            defineField({
              name: 'alt',
              type: 'string',
            }),
          ],
          preview: {
            select: {
              media: 'image',
              title: 'alt',
            },
          },
        }),
      ],
    }),
    defineField({
      name: 'partners',
      type: 'array',
      of: [
        defineField({
          name: 'partner',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              fields: [
                defineField({
                  name: 'alt',
                  type: 'string',
                }),
              ],
            }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({title: 'Sahabat SAI'}) },
})
