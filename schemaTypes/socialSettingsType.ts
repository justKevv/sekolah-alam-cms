import {defineField, defineType} from 'sanity'

export const socialSettingsType = defineType({
  name: 'socialSettings',
  title: 'Social Settings',
  type: 'document',
  __experimental_omnisearch_visibility: false,
  fields: [
    defineField({
      name: 'address',
      title: 'Address',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      validation: (Rule) =>
        Rule.regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).error('Enter a valid email address'),
    }),
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      description: 'Use the 62 country code, e.g. 628123456789',
    }),
    defineField({
      name: 'facebook',
      title: 'Facebook Username',
      type: 'string',
      description: 'Username only; the link is managed on the main website.',
    }),
    defineField({
      name: 'youtube',
      title: 'YouTube Username',
      type: 'string',
      description: 'Username only; the link is managed on the main website.',
    }),
    defineField({
      name: 'instagram',
      title: 'Instagram Username',
      type: 'string',
      description: 'Username only; the link is managed on the main website.',
    }),
  ],
  preview: {
    prepare: () => ({title: 'Social Settings'}),
  },
})