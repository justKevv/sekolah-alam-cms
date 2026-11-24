import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './schemaTypes'
import {structure} from './structure'

const singletonTypes = new Set(['featured', 'guruYangMenginspirasi', 'alumni', 'sahabatSai', 'lokusSai', 'kegiatan', 'unitUsaha', 'aboutPage', 'sekolah', 'socialSettings'])
const singletonActions = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'sekolah-alam',

  projectId: 'zqys07gr',
  dataset: 'production',

  plugins: [
    structureTool({
      structure,
    }),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({schemaType}) => !singletonTypes.has(schemaType)),
  },

document: {
    actions: (prev, context) => singletonTypes.has(context.schemaType) ? prev.filter(({action}) => action && singletonActions.has(action)) : prev,
  },
})