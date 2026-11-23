import {defineField, defineType} from 'sanity'

export const aboutPageType = defineType({
  name: 'aboutPage',
  title: 'About Page',
  type: 'document',
  __experimental_omnisearch_visibility: false,
  fields: [
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      description: 'Each section has a title and a list of people',
      of: [{type: 'aboutSection'}],
    }),
  ],
  preview: {
    prepare() {
      return {title: 'About Page'}
    },
  },
})
