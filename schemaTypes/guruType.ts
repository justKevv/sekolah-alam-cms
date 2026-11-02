import {defineField, defineType} from 'sanity'

export const guruType = defineType({
  name: 'guruYangMenginspirasi',
  title: 'Guru Yang Menginspirasi',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'image',
      type: 'image',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'heroImage',
      type: 'image',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'body',
      type: 'array',
      of: [{type: 'block'}],
      hidden: true,
      readOnly: true,
    }),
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
  ],
  preview: { prepare: () => ({title: 'Guru Yang Menginspirasi'}) },
})