import {defineField, defineType} from 'sanity'
import {sharedSlugField} from './documentIdentity'
import {localizedPreviewValue} from './localizedPreview'

export const karyaType = defineType({
  name: 'karya',
  title: 'Karya',
  type: 'document',
  fields: [
    ...sharedSlugField(),
    defineField({
      name: 'title',
      title: 'Title',
      type: 'internationalizedArrayString',
    }),
    defineField({
      name: 'dateAdded',
      title: 'Date added',
      type: 'datetime',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'internationalizedArrayLocalizedPortableText',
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
    defineField({
      name: 'karyas',
      title: 'Tracks / items',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'karyaItem',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'internationalizedArrayString',
            }),
            defineField({
              name: 'link',
              title: 'Link',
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
        title: localizedPreviewValue(title) || 'Untitled karya',
        media,
      }
    },
  },
})
