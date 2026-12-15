import {at, defineMigration, set, unset, type NodePatch, type Path} from 'sanity/migrate'
import {
  baseLocale,
  documentLocalizedTypes,
  fieldLocalizedCollectionTypes,
  fieldLocalizedDocumentTypes,
  isLocale,
  type Locale,
} from '../localization'
import {fieldLocalization} from './fieldLocalization'

export type LocalizedKind = 'string' | 'portableText'
export type LocalizedFieldSpec = {
  path: readonly string[]
  kind: LocalizedKind
}
type LocalizationDocument = {_id: string; _type: string; [key: string]: unknown}

const itemTypes = {
  string: 'internationalizedArrayStringValue',
  portableText: 'internationalizedArrayLocalizedPortableTextValue',
} as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Convert legacy plain values to v5 internationalized-array rows, preserving Indonesian content. */
export function toLocalizedValue(
  value: unknown,
  kind: LocalizedKind,
  language: Locale = baseLocale,
): unknown {
  if (value === undefined || value === null) return value

  const itemType = itemTypes[kind]
  const isLocalizedArray =
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((item) => {
      if (!isRecord(item) || (!isLocale(item.language) && !isLocale(item._key))) return false

      const hasLocalizedType =
        typeof item._type === 'string' &&
        item._type.startsWith('internationalizedArray') &&
        item._type.endsWith('Value')

      return hasLocalizedType || 'value' in item
    })

  if (isLocalizedArray) {
    return value.map((item) => {
      const row = item as Record<string, unknown>
      const language = isLocale(row.language) ? row.language : (row._key as string)

      return {
        ...row,
        _key: typeof row._key === 'string' ? row._key : language,
        _type: itemType,
        language,
      }
    })
  }

  return [
    {
      _key: language,
      _type: itemType,
      language,
      value,
    },
  ]
}

/** Merge one language row into another localized value without losing existing rows. */
export function mergeLocalizedValue(
  baseValue: unknown,
  incomingValue: unknown,
  kind: LocalizedKind,
  baseLanguage: Locale,
  incomingLanguage: Locale,
): unknown {
  const baseRows = toLocalizedValue(baseValue, kind, baseLanguage)
  const incomingRows = toLocalizedValue(incomingValue, kind, incomingLanguage)

  if (!Array.isArray(incomingRows)) return baseRows

  const incomingRow = incomingRows.find((row) => isRecord(row) && row.language === incomingLanguage)
  if (!incomingRow) return baseRows
  if (!Array.isArray(baseRows)) return [incomingRow]

  const existingIndex = baseRows.findIndex(
    (row) => isRecord(row) && row.language === incomingLanguage,
  )

  if (existingIndex === -1) return [...baseRows, incomingRow]
  return baseRows.map((row, index) => (index === existingIndex ? incomingRow : row))
}

function collectFieldPatches(
  value: unknown,
  originalValue: unknown,
  spec: LocalizedFieldSpec,
  segmentIndex = 0,
  path: Path = [],
  patches: NodePatch[] = [],
  language: Locale = baseLocale,
) {
  if (segmentIndex === spec.path.length) {
    const localized = toLocalizedValue(value, spec.kind, language)

    if (localized !== undefined && JSON.stringify(localized) !== JSON.stringify(originalValue)) {
      patches.push(at(path, set(localized)))
    }

    return patches
  }

  const segment = spec.path[segmentIndex]

  if (segment === '*') {
    if (!Array.isArray(value)) return patches
    const originalItems = Array.isArray(originalValue) ? originalValue : []

    for (const item of value) {
      if (!isRecord(item) || typeof item._key !== 'string') continue
      const originalItem = originalItems.find(
        (candidate) => isRecord(candidate) && candidate._key === item._key,
      )
      collectFieldPatches(
        item,
        originalItem,
        spec,
        segmentIndex + 1,
        [...path, {_key: item._key}],
        patches,
        language,
      )
    }

    return patches
  }

  if (!isRecord(value) || !(segment in value)) return patches
  const originalObject = isRecord(originalValue) ? originalValue : {}

  return collectFieldPatches(
    value[segment],
    originalObject[segment],
    spec,
    segmentIndex + 1,
    [...path, segment],
    patches,
    language,
  )
}

function slugify(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function getTextValue(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return undefined

  for (const item of value) {
    if (!isRecord(item) || typeof item.value !== 'string') continue
    if (item.language === baseLocale || item._key === baseLocale) return item.value
  }

  return value.find((item) => isRecord(item) && typeof item.value === 'string')?.value as
    | string
    | undefined
}

function createSlug(document: LocalizationDocument) {
  const title =
    getTextValue(document.title)?.trim() || getTextValue(document.name)?.trim() || 'entry'
  const id = document._id.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '')
  const idSuffix = id.split('-').at(-1) || id

  return `${slugify(title) || 'entry'}-${slugify(idSuffix) || 'entry'}`
}

/** Pure patch builder, exported so the migration can be tested without dataset access. */
export function getLocalizationPatches(
  document: LocalizationDocument,
  originalDocument: LocalizationDocument = document,
) {
  const patches: NodePatch[] = []
  const specs = fieldLocalization[document._type as keyof typeof fieldLocalization]
  const language = isLocale(document.language) ? document.language : baseLocale

  if (specs) {
    for (const spec of specs) {
      collectFieldPatches(document, originalDocument, spec, 0, [], patches, language)
    }
  }

  const isDocumentLocalized = documentLocalizedTypes.includes(
    document._type as (typeof documentLocalizedTypes)[number],
  )
  const isFieldLocalizedCollection = fieldLocalizedCollectionTypes.includes(
    document._type as (typeof fieldLocalizedCollectionTypes)[number],
  )

  if (isDocumentLocalized && !isLocale(document.language)) {
    patches.push(at(['language'], set(baseLocale)))
  }

  if (isDocumentLocalized || isFieldLocalizedCollection) {
    const slug = isRecord(document.slug) ? document.slug.current : undefined
    if (typeof slug !== 'string' || !slug.trim()) {
      patches.push(at(['slug'], set({_type: 'slug', current: createSlug(document)})))
    }
  }

  if (isFieldLocalizedCollection && 'language' in document) {
    patches.push(at(['language'], unset()))
  }

  return patches
}

export default defineMigration({
  title: 'Add hybrid Indonesian/English localization to existing content',
  documentTypes: [...fieldLocalizedDocumentTypes, ...documentLocalizedTypes],
  migrate: {
    document(document) {
      return getLocalizationPatches(document)
    },
  },
})
