import {defineField, defineType} from 'sanity'

export const lokusSaiType = defineType({
  name: 'lokusSai',
  title: 'Lokus SAI',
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
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({title: 'Lokus SAI'}) },
})
