import {defineField, defineType} from 'sanity'
import {localizedPreviewValue} from './localizedPreview'

export const alumniType = defineType({
  name: 'alumni',
  title: 'Alumni',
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
      name: 'alumni',
      title: 'Alumni',
      type: 'array',
      of: [
        defineField({
          name: 'alumniPerson',
          title: 'Alumni',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Name',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'journey',
              title: 'Journey',
              type: 'internationalizedArrayString',
              validation: (rule) => rule.required(),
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
          preview: {
            select: {
              title: 'name',
              media: 'image',
            },
            prepare: ({title, media}) => ({
              title: title || 'Untitled alumni',
              media,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Alumni'})},
})
