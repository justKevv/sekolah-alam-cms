import {defineField, defineType} from 'sanity'
import {sharedSlugField} from './documentIdentity'
import {localizedPreviewValue} from './localizedPreview'

export const programType = defineType({
  name: 'program',
  title: 'Program',
  type: 'document',
  fields: [
    ...sharedSlugField('name'),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'internationalizedArrayString',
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
            }),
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
  preview: {
    select: {
      title: 'name',
      media: 'gallery.0.image',
    },
    prepare({title, media}) {
      return {
        title: localizedPreviewValue(title) || 'Untitled program',
        media,
      }
    },
  },
})
