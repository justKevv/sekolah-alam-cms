import {defineMigration, del, patch} from 'sanity/migrate'
import {baseLocale, fieldLocalizedCollectionTypes, isLocale, type Locale} from '../localization'
import {
  getLocalizationPatches,
  mergeLocalizedValue,
  type LocalizedFieldSpec,
} from './addHybridLocalization'
import {fieldLocalization} from './fieldLocalization'

type ContentDocument = {_id: string; _type: string; [key: string]: unknown}

// The English Karya edits were saved in the Indonesian draft. Preserve them as
// the English row instead of discarding that draft during consolidation.
const languageOverrides: Partial<Record<string, Locale>> = {
  'drafts.2783d13e-c1e2-41a9-b138-d83acda8e312': 'en',
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function baseDocumentId(id: string) {
  return id.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '')
}

function isDraft(document: ContentDocument) {
  return document._id.startsWith('drafts.') || document._id.startsWith('versions.')
}

function mergePath(
  baseValue: unknown,
  incomingValue: unknown,
  path: readonly string[],
  spec: LocalizedFieldSpec,
  baseLanguage: Locale,
  incomingLanguage: Locale,
): unknown {
  if (path.length === 0) {
    return mergeLocalizedValue(baseValue, incomingValue, spec.kind, baseLanguage, incomingLanguage)
  }

  const [segment, ...rest] = path

  if (segment === '*') {
    const baseItems = Array.isArray(baseValue) ? baseValue : []
    const incomingItems = Array.isArray(incomingValue) ? incomingValue : []
    const mergedItems = structuredClone(baseItems)

    for (const incomingItem of incomingItems) {
      if (!isRecord(incomingItem) || typeof incomingItem._key !== 'string') continue

      const existingIndex = mergedItems.findIndex(
        (item) => isRecord(item) && item._key === incomingItem._key,
      )

      if (existingIndex === -1) {
        mergedItems.push(structuredClone(incomingItem))
      } else {
        mergedItems[existingIndex] = mergePath(
          mergedItems[existingIndex],
          incomingItem,
          rest,
          spec,
          baseLanguage,
          incomingLanguage,
        )
      }
    }

    return mergedItems
  }

  const baseObject = isRecord(baseValue) ? baseValue : {}
  const incomingObject = isRecord(incomingValue) ? incomingValue : {}

  return {
    ...baseObject,
    [segment]: mergePath(
      baseObject[segment],
      incomingObject[segment],
      rest,
      spec,
      baseLanguage,
      incomingLanguage,
    ),
  }
}

/** Merge translated documents into one field-localized document. */
export function buildMergedDocument(
  target: ContentDocument,
  translations: ContentDocument[],
  overrides: Partial<Record<string, Locale>> = languageOverrides,
): ContentDocument {
  let merged = structuredClone(target)
  const targetLanguage =
    overrides[target._id] ?? (isLocale(target.language) ? target.language : baseLocale)
  const specs = fieldLocalization[target._type as keyof typeof fieldLocalization] ?? []

  for (const document of [target, ...translations.filter((item) => item !== target)]) {
    const language =
      overrides[document._id] ?? (isLocale(document.language) ? document.language : baseLocale)

    for (const spec of specs) {
      merged = mergePath(
        merged,
        document,
        spec.path,
        spec,
        targetLanguage,
        language,
      ) as ContentDocument
    }
  }

  return merged
}

function variantsFor(documents: ContentDocument[], reference: string) {
  const baseId = baseDocumentId(reference)
  return documents.filter((document) => baseDocumentId(document._id) === baseId)
}

function findDocument(documents: ContentDocument[], reference: string) {
  const baseId = baseDocumentId(reference)
  return (
    documents.find((document) => document._id === reference) ??
    documents.find((document) => document._id === `drafts.${baseId}`) ??
    documents.find((document) => baseDocumentId(document._id) === baseId)
  )
}

function isAffectedType(type: string) {
  return fieldLocalizedCollectionTypes.includes(
    type as (typeof fieldLocalizedCollectionTypes)[number],
  )
}

export default defineMigration({
  title: 'Convert Inspirasi, Program, and Karya to field-level localization',
  documentTypes: [...fieldLocalizedCollectionTypes, 'translation.metadata'],
  migrate: async function* (documents) {
    const allDocuments: ContentDocument[] = []

    for await (const document of documents()) {
      allDocuments.push(document as ContentDocument)
    }

    const handledIds = new Set<string>()
    const metadataDocuments = allDocuments.filter(
      (document) => document._type === 'translation.metadata',
    )

    for (const metadata of metadataDocuments) {
      const schemaTypes = Array.isArray(metadata.schemaTypes) ? metadata.schemaTypes : []
      if (!schemaTypes.some((type) => typeof type === 'string' && isAffectedType(type))) continue

      const rows = Array.isArray(metadata.translations) ? metadata.translations : []
      const candidates = rows
        .map((row) => {
          if (!isRecord(row) || !isRecord(row.value) || typeof row.value._ref !== 'string') {
            return undefined
          }
          return findDocument(allDocuments, row.value._ref)
        })
        .filter((document): document is ContentDocument => Boolean(document))

      if (candidates.length === 0) continue

      const published = candidates.filter((document) => !isDraft(document))
      const target =
        published.find((document) => document.language === baseLocale) ??
        published[0] ??
        candidates.find((document) => document.language === baseLocale) ??
        candidates[0]
      const targetVariants = variantsFor(allDocuments, target._id)
      const merged = buildMergedDocument(
        target,
        [...candidates, ...targetVariants],
        languageOverrides,
      )

      for (const variant of targetVariants) {
        handledIds.add(variant._id)
        const patches = getLocalizationPatches({...merged, _id: variant._id}, variant)
        if (patches.length > 0) yield patch(variant._id, patches)
      }

      for (const candidate of candidates) {
        if (baseDocumentId(candidate._id) === baseDocumentId(target._id)) continue

        for (const variant of variantsFor(allDocuments, candidate._id)) {
          handledIds.add(variant._id)
          yield del(variant._id)
        }
      }

      for (const variant of variantsFor(allDocuments, metadata._id)) {
        handledIds.add(variant._id)
        yield del(variant._id)
      }
    }

    for (const document of allDocuments) {
      if (
        handledIds.has(document._id) ||
        document._type === 'translation.metadata' ||
        !isAffectedType(document._type)
      ) {
        continue
      }

      const converted = buildMergedDocument(document, [document], languageOverrides)
      const patches = getLocalizationPatches({...converted, _id: document._id}, document)
      if (patches.length > 0) yield patch(document._id, patches)
    }
  },
})
