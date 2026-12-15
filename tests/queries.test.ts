import {describe, expect, test} from 'bun:test'
import {evaluate, parse} from 'groq-js/1'
import {
  aboutPageQuery,
  alumniQuery,
  featuredContentQuery,
  guruYangMenginspirasiQuery,
  kegiatanQuery,
  lokusSaiQuery,
  sahabatSaiQuery,
  translatedDocumentBySlugQuery,
  translatedDocumentListQuery,
  unitUsahaQuery,
} from '../queries'

const params = {locale: 'en', baseLocale: 'id'}

async function runQuery(
  query: string,
  dataset: Record<string, unknown>[],
  extraParams: Record<string, unknown> = {},
) {
  const value = await evaluate(parse(query), {dataset, params: {...params, ...extraParams}})
  return value.get()
}

function localizedRow(language: string, value: unknown) {
  return {_key: language, _type: 'internationalizedArrayStringValue', language, value}
}

describe('GROQ localization queries', () => {
  test('all exported singleton queries parse', () => {
    for (const query of [
      aboutPageQuery,
      kegiatanQuery,
      lokusSaiQuery,
      sahabatSaiQuery,
      unitUsahaQuery,
      alumniQuery,
      guruYangMenginspirasiQuery,
      featuredContentQuery,
    ]) {
      expect(() => parse(query)).not.toThrow()
    }
  })

  test('all collection list and detail queries parse', () => {
    for (const schemaType of ['karya', 'program', 'berita', 'artikel', 'opini', 'blog'] as const) {
      expect(() => parse(translatedDocumentListQuery(schemaType))).not.toThrow()
      expect(() => parse(translatedDocumentBySlugQuery(schemaType))).not.toThrow()
    }
  })

  test('uses English singleton values and falls back to Indonesian per missing field', async () => {
    const result = await runQuery(kegiatanQuery, [
      {
        _id: 'kegiatanContent',
        _type: 'kegiatan',
        kegiatanTerlaksana: [
          {
            _key: 'event',
            title: [localizedRow('id', 'Kegiatan lama'), localizedRow('en', 'Old activity')],
            images: [{_key: 'image', alt: [localizedRow('id', 'Alt lama')]}],
          },
        ],
      },
    ])

    expect(result).toMatchObject({
      kegiatanTerlaksana: [
        {
          title: 'Old activity',
          images: [{alt: 'Alt lama'}],
        },
      ],
    })
  })

  test('resolves nested About page translations without localizing shared names', async () => {
    const result = await runQuery(aboutPageQuery, [
      {
        _id: 'aboutContent',
        _type: 'aboutPage',
        sections: [
          {
            _key: 'section',
            title: [localizedRow('id', 'Tim'), localizedRow('en', 'Team')],
            people: [
              {
                _key: 'person',
                name: 'Nama Orang',
                jobTitle: [localizedRow('en', 'Teacher')],
              },
            ],
          },
        ],
      },
    ])

    expect(result).toMatchObject({
      sections: [{title: 'Team', people: [{name: 'Nama Orang', jobTitle: 'Teacher'}]}],
    })
  })
})

describe('field-level collection queries', () => {
  test('Karya resolves both languages from one document', async () => {
    const karya = {
      _id: 'karya-id',
      _type: 'karya',
      title: [localizedRow('id', 'Album Indonesia'), localizedRow('en', 'English album')],
      description: [
        {
          _key: 'id',
          _type: 'internationalizedArrayLocalizedPortableTextValue',
          language: 'id',
          value: [],
        },
        {
          _key: 'en',
          _type: 'internationalizedArrayLocalizedPortableTextValue',
          language: 'en',
          value: [],
        },
      ],
      dateAdded: '2026-01-01',
      slug: {current: 'shared-karya'},
      karyas: [],
    }

    const detail = await runQuery(translatedDocumentBySlugQuery('karya'), [karya], {
      schemaType: 'karya',
      slug: 'shared-karya',
    })
    const list = await runQuery(translatedDocumentListQuery('karya'), [karya], {
      schemaType: 'karya',
    })

    expect(detail).toMatchObject({_id: 'karya-id', title: 'English album'})
    expect(list).toHaveLength(1)
    expect(list).toMatchObject([{_id: 'karya-id', title: 'English album'}])
  })

  const blog = {
    _id: 'blog-id',
    _type: 'blog',
    title: [localizedRow('id', 'Judul blog'), localizedRow('en', 'Blog title')],
    body: [
      {
        _key: 'id',
        _type: 'internationalizedArrayLocalizedPortableTextValue',
        language: 'id',
        value: [{_key: 'id-block', _type: 'block', children: []}],
      },
      {
        _key: 'en',
        _type: 'internationalizedArrayLocalizedPortableTextValue',
        language: 'en',
        value: [{_key: 'en-block', _type: 'block', children: []}],
      },
    ],
    publishedAt: '2026-01-01',
    slug: {current: 'shared-blog-slug'},
  }
  const queryParams = {schemaType: 'blog', slug: 'shared-blog-slug'}

  test('detail pages resolve both languages from the same document', async () => {
    const result = await runQuery(translatedDocumentBySlugQuery('blog'), [blog], queryParams)

    expect(result).toMatchObject({
      _id: 'blog-id',
      title: 'Blog title',
      slug: 'shared-blog-slug',
    })
  })

  test('missing English values fall back to Indonesian per field', async () => {
    const result = await runQuery(
      translatedDocumentBySlugQuery('blog'),
      [{...blog, title: [localizedRow('id', 'Judul blog')]}],
      queryParams,
    )

    expect(result).toMatchObject({title: 'Judul blog'})
  })

  test('lists return one entry rather than one entry per language', async () => {
    const result = await runQuery(translatedDocumentListQuery('blog'), [blog], {schemaType: 'blog'})

    expect(result).toHaveLength(1)
    expect(result).toMatchObject([{_id: 'blog-id', title: 'Blog title'}])
  })

  test('one featured reference resolves the requested field-level translation', async () => {
    const result = await runQuery(featuredContentQuery, [
      blog,
      {
        _id: 'homepageSettings',
        _type: 'featured',
        title: 'Homepage',
        featuredPosts: [{_key: 'post', _type: 'reference', _ref: 'blog-id'}],
        communityImage: [],
      },
    ])

    expect(result).toMatchObject({
      featuredPosts: [{post: {_id: 'blog-id', title: 'Blog title'}}],
    })
  })
})
