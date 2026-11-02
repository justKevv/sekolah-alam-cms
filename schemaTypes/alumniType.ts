import {defineField, defineType} from 'sanity'

export const alumniType = defineType({
  name: 'alumni',
  title: 'Alumni',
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
      name: 'alumni',
      type: 'array',
      of: [
        defineField({
          name: 'alumniPerson',
          title: 'Alumni',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'journey',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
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
  preview: { prepare: () => ({title: 'Alumni'}) },
})
