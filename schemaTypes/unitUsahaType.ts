import {defineField, defineType} from 'sanity'

export const unitUsahaType = defineType({
  name: 'unitUsaha',
  title: 'Unit Usaha',
  type: 'document',
  fields: [
    defineField({
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
    }),
    defineField({
      name: 'units',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'unit',
          fields: [
            defineField({
              name: 'name',
              type: 'string',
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
        },
      ],
    }),
  ],
  preview: {
    prepare: () => ({title: 'Unit Usaha'}),
  },
})
