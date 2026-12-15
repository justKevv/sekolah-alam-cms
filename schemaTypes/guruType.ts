import {defineField, defineType} from 'sanity'
import {localizedPreviewValue} from './localizedPreview'

export const guruType = defineType({
  name: 'guruYangMenginspirasi',
  title: 'Guru Yang Menginspirasi',
  type: 'document',
  fields: [
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'image',
      hidden: true,
      readOnly: true,
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'internationalizedArrayLocalizedPortableText',
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery',
      type: 'array',
      of: [
        defineField({
          name: 'galleryImage',
          title: 'Gallery Image',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'alt',
              title: 'Alternative Text',
              type: 'internationalizedArrayString',
            }),
          ],
          preview: {
            select: {
              media: 'image',
              title: 'alt',
            },
            prepare: ({media, title}) => ({
              media,
              title: localizedPreviewValue(title) || 'Gallery image',
            }),
          },
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Guru Yang Menginspirasi'})},
})
