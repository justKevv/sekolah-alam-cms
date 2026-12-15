import {defineType} from 'sanity'

/**
 * Portable Text alias used by sanity-plugin-internationalized-array.
 * Each language row stores its own block array in `value`.
 */
export const localizedPortableTextType = defineType({
  name: 'localizedPortableText',
  title: 'Localized Portable Text',
  type: 'array',
  of: [{type: 'block'}],
})
