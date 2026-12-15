import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {internationalizedArray} from 'sanity-plugin-internationalized-array'
import {languages} from './localization'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

const singletonTypes = new Set([
  'featured',
  'guruYangMenginspirasi',
  'alumni',
  'sahabatSai',
  'lokusSai',
  'kegiatan',
  'unitUsaha',
  'aboutPage',
  'sekolah',
  'socialSettings',
])
const singletonActions = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'sekolah-alam',

  projectId: 'zqys07gr',
  dataset: 'production',

  plugins: [
    internationalizedArray({
      languages: [...languages],
      defaultLanguages: ['id'],
      fieldTypes: ['string', 'text', 'localizedPortableText'],
      buttonLocations: ['field', 'fieldMenu', 'document'],
      languageDisplay: 'titleAndCode',
    }),
    structureTool({
      structure,
    }),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },

  document: {
    actions: (prev, context) => {
      if (singletonTypes.has(context.schemaType)) {
        return prev.filter(({action}) => action && singletonActions.has(action))
      }

      return prev
    },
  },
})
