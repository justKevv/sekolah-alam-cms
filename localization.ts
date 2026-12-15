export const supportedLocales = ['id', 'en'] as const

export type Locale = (typeof supportedLocales)[number]

export const baseLocale: Locale = 'id'

export const languages: ReadonlyArray<{id: Locale; title: string}> = [
  {id: 'id', title: 'Bahasa Indonesia'},
  {id: 'en', title: 'English'},
]

/** Collections that keep one document/reference and store translations on each field. */
export const fieldLocalizedCollectionTypes = [
  'berita',
  'artikel',
  'opini',
  'blog',
  'program',
  'karya',
] as const

export type FieldLocalizedCollectionType = (typeof fieldLocalizedCollectionTypes)[number]

/** Singleton and collection documents whose translatable fields share one document ID. */
export const fieldLocalizedDocumentTypes = [
  'aboutPage',
  'kegiatan',
  'lokusSai',
  'sahabatSai',
  'unitUsaha',
  'alumni',
  'guruYangMenginspirasi',
  ...fieldLocalizedCollectionTypes,
] as const

/** Reserved for future collections that need independent documents per locale. */
export const documentLocalizedTypes = [] as const

export type DocumentLocalizedType = (typeof documentLocalizedTypes)[number]
export type LocalizedEntryType = DocumentLocalizedType | FieldLocalizedCollectionType

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && supportedLocales.includes(value as Locale)
}

/** Pass these params from the frontend server function to every localized GROQ query. */
export function localeParams(locale: Locale) {
  return {locale, baseLocale}
}
