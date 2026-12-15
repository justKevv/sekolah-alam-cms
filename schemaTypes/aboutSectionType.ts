import {defineField, defineType} from 'sanity'
import {localizedPreviewValue} from './localizedPreview'

export const aboutSectionType = defineType({
  name: 'aboutSection',
  title: 'Section',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'internationalizedArrayString',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'people',
      title: 'People',
      type: 'array',
      of: [{type: 'aboutPerson'}],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      people: 'people',
    },
    prepare({title, people}) {
      const count = people?.length ?? 0
      return {
        title: localizedPreviewValue(title) || 'Untitled',
        subtitle: `${count} ${count === 1 ? 'person' : 'people'}`,
      }
    },
  },
})
