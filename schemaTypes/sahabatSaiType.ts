import {defineField, defineType} from 'sanity'
import {localizedPreviewValue} from './localizedPreview'

export const sahabatSaiType = defineType({
  name: 'sahabatSai',
  title: 'Sahabat SAI',
  type: 'document',
  fields: [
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
              options: {hotspot: true},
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
    defineField({
      name: 'partners',
      title: 'Partners',
      type: 'array',
      of: [
        defineField({
          name: 'partner',
          title: 'Partner',
          type: 'object',
          fields: [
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
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Sahabat SAI'})},
})
