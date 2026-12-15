import {describe, expect, test} from 'bun:test'
import {localeParams} from '../localization'
import {
  getLocalizationPatches,
  mergeLocalizedValue,
  toLocalizedValue,
} from '../migrations/addHybridLocalization'
import {buildMergedDocument} from '../migrations/convertCollectionsToFieldLocalization'
import v5Migration, {
  internationalizedArrayDocumentTypes,
} from '../migrations/migrateInternationalizedArrayV5'

describe('localized field migration', () => {
  test('wraps legacy strings and Portable Text as Indonesian rows', () => {
    expect(toLocalizedValue('Judul', 'string')).toEqual([
      {
        _key: 'id',
        _type: 'internationalizedArrayStringValue',
        language: 'id',
        value: 'Judul',
      },
    ])

    const blocks = [{_key: 'block', _type: 'block', children: []}]
    expect(toLocalizedValue(blocks, 'portableText')).toEqual([
      {
        _key: 'id',
        _type: 'internationalizedArrayLocalizedPortableTextValue',
        language: 'id',
        value: blocks,
      },
    ])
  })

  test('normalizes legacy language keys without changing translated values', () => {
    expect(
      toLocalizedValue(
        [
          {_key: 'id', _type: 'internationalizedArrayStringValue', value: 'Judul'},
          {_key: 'en', _type: 'internationalizedArrayStringValue', value: 'Title'},
        ],
        'string',
      ),
    ).toEqual([
      {
        _key: 'id',
        _type: 'internationalizedArrayStringValue',
        language: 'id',
        value: 'Judul',
      },
      {
        _key: 'en',
        _type: 'internationalizedArrayStringValue',
        language: 'en',
        value: 'Title',
      },
    ])
  })

  test('patches nested localized fields while leaving shared fields untouched', () => {
    const patches = getLocalizationPatches({
      _id: 'kegiatanContent',
      _type: 'kegiatan',
      kegiatanTerlaksana: [
        {
          _key: 'event',
          dateAdded: '2026-01-01',
          title: 'Kegiatan lama',
          images: [{_key: 'image', alt: 'Alt lama'}],
        },
      ],
    })

    expect(patches.map(({path}) => path)).toEqual([
      ['kegiatanTerlaksana', {_key: 'event'}, 'title'],
      ['kegiatanTerlaksana', {_key: 'event'}, 'images', {_key: 'image'}, 'alt'],
    ])
  })

  test('does not wrap localized rows whose value is still empty or missing', () => {
    const rows = [
      {
        _key: 'random-id',
        _type: 'internationalizedArrayLocalizedPortableTextValue',
        language: 'id',
      },
      {
        _key: 'random-en',
        _type: 'internationalizedArrayLocalizedPortableTextValue',
        language: 'en',
        value: [],
      },
    ]

    expect(toLocalizedValue(rows, 'portableText')).toEqual(rows)
    expect(
      getLocalizationPatches({
        _id: 'drafts.kegiatanContent',
        _type: 'kegiatan',
        kegiatanTerlaksana: [{_key: 'event', description: rows}],
      }),
    ).toEqual([])
  })

  test('is idempotent after localized rows have been written', () => {
    const patches = getLocalizationPatches({
      _id: 'lokusSaiContent',
      _type: 'lokusSai',
      description: [
        {
          _key: 'id',
          _type: 'internationalizedArrayLocalizedPortableTextValue',
          language: 'id',
          value: [],
        },
      ],
    })

    expect(patches).toEqual([])
  })
})

describe('field-level collection migration', () => {
  test('adds a shared slug and localized fields without adding a language field', () => {
    const patches = getLocalizationPatches({
      _id: 'blog-12345678',
      _type: 'blog',
      title: 'Judul blog',
      body: [],
    })

    expect(patches.map(({path}) => path)).toEqual([['title'], ['body'], ['slug']])
    expect(patches[2]).toEqual({
      path: ['slug'],
      op: {type: 'set', value: {_type: 'slug', current: 'judul-blog-12345678'}},
    })
  })

  test('removes the old document-level language field after localizing values', () => {
    const patches = getLocalizationPatches({
      _id: 'opini-en',
      _type: 'opini',
      language: 'en',
      title: 'English title',
      body: [],
      slug: {_type: 'slug', current: 'shared-slug'},
    })

    expect(patches.map(({path}) => path)).toEqual([['title'], ['body'], ['language']])
    expect(patches[0].op).toMatchObject({
      type: 'set',
      value: [{language: 'en', value: 'English title'}],
    })
    expect(patches[2].op).toEqual({type: 'unset'})
  })

  test('merges translated values into one field-localized document', () => {
    const indonesian = {
      _id: 'opini-id',
      _type: 'opini',
      language: 'id',
      title: 'Judul',
      body: [{_key: 'id-block', _type: 'block', children: []}],
      slug: {_type: 'slug', current: 'shared-slug'},
    }
    const english = {
      _id: 'opini-en',
      _type: 'opini',
      language: 'en',
      title: 'Title',
      body: [{_key: 'en-block', _type: 'block', children: []}],
      slug: {_type: 'slug', current: 'shared-slug'},
    }

    const merged = buildMergedDocument(indonesian, [english])

    expect(merged.title).toEqual([
      expect.objectContaining({language: 'id', value: 'Judul'}),
      expect.objectContaining({language: 'en', value: 'Title'}),
    ])
    expect(merged.body).toEqual([
      expect.objectContaining({language: 'id', value: indonesian.body}),
      expect.objectContaining({language: 'en', value: english.body}),
    ])
    expect(mergeLocalizedValue('Judul', 'Title', 'string', 'id', 'en')).toEqual(merged.title)
    expect(getLocalizationPatches(merged, indonesian).map(({path}) => path)).toEqual([
      ['title'],
      ['body'],
      ['language'],
    ])
  })

  test('converts Karya to one document and preserves an English draft override', () => {
    const indonesian = {
      _id: 'karya-id',
      _type: 'karya',
      language: 'id',
      title: 'Album Indonesia',
      description: [],
      slug: {_type: 'slug', current: 'shared-karya'},
    }
    const englishDraft = {
      _id: 'drafts.karya-id',
      _type: 'karya',
      language: 'id',
      title: 'English album',
      description: [],
      slug: {_type: 'slug', current: 'shared-karya'},
    }

    const merged = buildMergedDocument(indonesian, [englishDraft], {
      [englishDraft._id]: 'en',
    })

    expect(merged.title).toEqual([
      expect.objectContaining({language: 'id', value: 'Album Indonesia'}),
      expect.objectContaining({language: 'en', value: 'English album'}),
    ])
    expect(getLocalizationPatches(merged, indonesian).map(({path}) => path)).toEqual([
      ['title'],
      ['description'],
      ['language'],
    ])
  })
})

describe('internationalized-array v5 migration', () => {
  test('covers singleton fields, document collections, and translation metadata', () => {
    expect(internationalizedArrayDocumentTypes).toEqual(
      expect.arrayContaining([
        'aboutPage',
        'kegiatan',
        'berita',
        'blog',
        'karya',
        'translation.metadata',
      ]),
    )
  })

  test('moves a v4 language key to the dedicated language field', () => {
    const result = v5Migration.migrate.object({
      _key: 'en',
      _type: 'internationalizedArrayStringValue',
      value: 'Title',
    })

    expect(result as unknown).toEqual({
      type: 'set',
      value: {
        _key: undefined,
        _type: 'internationalizedArrayStringValue',
        language: 'en',
        value: 'Title',
      },
    })
  })

  test('leaves already-migrated v5 items unchanged', () => {
    expect(
      v5Migration.migrate.object({
        _key: 'random-key',
        _type: 'internationalizedArrayReferenceValue',
        language: 'id',
        value: {_type: 'reference', _ref: 'berita-id'},
      }),
    ).toBeUndefined()
  })
})

test('locale params always use Indonesian as the fallback', () => {
  expect(localeParams('en')).toEqual({locale: 'en', baseLocale: 'id'})
  expect(localeParams('id')).toEqual({locale: 'id', baseLocale: 'id'})
})
