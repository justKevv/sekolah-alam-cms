import {defineField, defineType} from 'sanity'

export const unitUsahaType = defineType({
  name: 'unitUsaha',
  title: 'Unit Usaha',
  type: 'document',
  fields: [
    defineField({
      name: 'description',
      title: 'Description',
      type: 'internationalizedArrayLocalizedPortableText',
    }),
    defineField({
      name: 'units',
      title: 'Units',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'unit',
          fields: [
            defineField({
              name: 'name',
              title: 'Name',
              type: 'internationalizedArrayString',
            }),
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative Text',
                  type: 'internationalizedArrayString',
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
