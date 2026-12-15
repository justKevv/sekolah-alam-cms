import {defineField} from 'sanity'
import {LocalizedSlugInput} from '../components/LocalizedSlugInput'

/** Slug identity for field-localized collections: one document and one URL per entry. */
export function sharedSlugField(slugSource: 'title' | 'name' = 'title') {
  return [
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'Shared by the Indonesian and English versions of this entry.',
      components: {input: LocalizedSlugInput},
      options: {
        source: slugSource,
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
  ]
}
