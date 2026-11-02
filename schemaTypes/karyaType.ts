import {defineField, defineType} from 'sanity'

export const karyaType = defineType({
  name: 'karya',
  title: 'Karya',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
    }),
    defineField({
      name: 'dateAdded',
      title: 'Date added',
      type: 'datetime',
    }),
    defineField({
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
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
    defineField({
      name: 'karyas',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'karyaItem',
          fields: [
            defineField({
              name: 'title',
              type: 'string',
            }),
            defineField({
              name: 'link',
              type: 'string',
            }),
          ],
        },
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      media: 'image',
    },
    prepare({title, media}) {
      return {
        title: title || 'Untitled karya',
        media,
      }
    },
  },
})
