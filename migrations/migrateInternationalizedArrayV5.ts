import {migrateToLanguageField} from 'sanity-plugin-internationalized-array/migrations'
import {documentLocalizedTypes, fieldLocalizedDocumentTypes} from '../localization'

export const internationalizedArrayDocumentTypes = [
  ...fieldLocalizedDocumentTypes,
  ...documentLocalizedTypes,
  'translation.metadata',
]

/**
 * Scan every nested object in localized documents and move v4 language values
 * from `_key` to `language`. This includes translation.metadata references.
 */
export default migrateToLanguageField(internationalizedArrayDocumentTypes)
