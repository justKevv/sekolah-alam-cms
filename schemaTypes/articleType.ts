import {defineField, defineType} from 'sanity'
import {sharedSlugField} from './documentIdentity'
import {localizedPreviewValue} from './localizedPreview'

export const articleType = defineType({
  name: 'artikel',
  title: 'Artikel',
  type: 'document',
  fields: [
    ...sharedSlugField(),
    defineField({
      name: 'title',
      type: 'internationalizedArrayString',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publishedAt',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'image',
      type: 'image',
    }),
    defineField({
      name: 'body',
      type: 'internationalizedArrayLocalizedPortableText',
    }),
  ],
  preview: {
    select: {title: 'title', media: 'image'},
    prepare({title, media}) {
      return {title: localizedPreviewValue(title) || 'Untitled article', media}
    },
  },
})
