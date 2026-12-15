import {
  type FieldLocalizedCollectionType,
  type Locale,
  type LocalizedEntryType,
  fieldLocalizedCollectionTypes,
  localeParams,
} from './localization'

function localizedValue(field: string) {
  return `coalesce(${field}[language == $locale][0].value, ${field}[language == $baseLocale][0].value)`
}

function localizedImage(field: string) {
  return `${field}{..., "alt": ${localizedValue(`${field}.alt`)}}`
}

export const aboutPageQuery = `
*[_type == "aboutPage"][0]{
  _id,
  _type,
  sections[]{
    _key,
    "title": ${localizedValue('title')},
    people[]{
      _key,
      name,
      "jobTitle": ${localizedValue('jobTitle')},
      "subtitle": ${localizedValue('subtitle')},
      ${localizedImage('image')}
    }
  }
}`

export const kegiatanQuery = `
*[_type == "kegiatan"][0]{
  _id,
  _type,
  yangAkanDatang{
    images[]{..., "alt": ${localizedValue('alt')}}
  },
  kegiatanTerlaksana[]{
    _key,
    dateAdded,
    "title": ${localizedValue('title')},
    "description": ${localizedValue('description')},
    images[]{..., "alt": ${localizedValue('alt')}}
  }
}`

export const lokusSaiQuery = `
*[_type == "lokusSai"][0]{
  _id,
  _type,
  "description": ${localizedValue('description')},
  gallery[]{
    _key,
    ${localizedImage('image')},
    "alt": ${localizedValue('alt')}
  }
}`

export const sahabatSaiQuery = `
*[_type == "sahabatSai"][0]{
  _id,
  _type,
  "description": ${localizedValue('description')},
  gallery[]{
    _key,
    ${localizedImage('image')},
    "alt": ${localizedValue('alt')}
  },
  partners[]{
    _key,
    ${localizedImage('image')}
  }
}`

export const unitUsahaQuery = `
*[_type == "unitUsaha"][0]{
  _id,
  _type,
  "description": ${localizedValue('description')},
  units[]{
    _key,
    "name": ${localizedValue('name')},
    ${localizedImage('image')}
  }
}`

export const alumniQuery = `
*[_type == "alumni"][0]{
  _id,
  _type,
  "description": ${localizedValue('description')},
  gallery[]{
    _key,
    ${localizedImage('image')},
    "alt": ${localizedValue('alt')}
  },
  alumni[]{
    _key,
    name,
    "journey": ${localizedValue('journey')},
    ${localizedImage('image')}
  }
}`

export const guruYangMenginspirasiQuery = `
*[_type == "guruYangMenginspirasi"][0]{
  _id,
  _type,
  publishedAt,
  ${localizedImage('image')},
  ${localizedImage('heroImage')},
  "description": ${localizedValue('description')},
  gallery[]{
    _key,
    ${localizedImage('image')},
    "alt": ${localizedValue('alt')}
  }
}`

const fieldArticleFields = `
  _id,
  _type,
  "title": ${localizedValue('title')},
  publishedAt,
  image{...},
  "body": ${localizedValue('body')}
`

const karyaFields = `
  _id,
  _type,
  "title": ${localizedValue('title')},
  dateAdded,
  ${localizedImage('image')},
  "description": ${localizedValue('description')},
  karyas[]{
    _key,
    "title": ${localizedValue('title')},
    link
  }
`

const fieldProgramFields = `
  _id,
  _type,
  "name": ${localizedValue('name')},
  "title": ${localizedValue('title')},
  "description": ${localizedValue('description')},
  "galleryImage": gallery[0].image{...},
  gallery[]{
    _key,
    image{...},
    "alt": ${localizedValue('alt')}
  }
`

const documentFields: Record<LocalizedEntryType, string> = {
  berita: fieldArticleFields,
  artikel: fieldArticleFields,
  opini: fieldArticleFields,
  blog: fieldArticleFields,
  karya: karyaFields,
  program: fieldProgramFields,
}

const documentOrder: Record<LocalizedEntryType, string> = {
  berita: 'order(publishedAt desc)',
  artikel: 'order(publishedAt desc)',
  opini: 'order(publishedAt desc)',
  blog: 'order(publishedAt desc)',
  karya: 'order(dateAdded desc)',
  program:
    'order(coalesce(name[language == $locale][0].value, name[language == $baseLocale][0].value) asc)',
}

function assertLocalizedEntryType(schemaType: string): asserts schemaType is LocalizedEntryType {
  if (!fieldLocalizedCollectionTypes.includes(schemaType as FieldLocalizedCollectionType)) {
    throw new Error(`Unsupported localized document type: ${schemaType}`)
  }
}

/** One published entry per document, with localized values resolved in the projection. */
export function translatedDocumentListQuery(schemaType: LocalizedEntryType) {
  assertLocalizedEntryType(schemaType)

  return `*[
    _type == $schemaType &&
    !(_id in path("drafts.**"))
  ] | ${documentOrder[schemaType]}{
    ${documentFields[schemaType]},
    "slug": slug.current
  }`
}

/** Detail pages fall back to Indonesian independently for each localized field. */
export function translatedDocumentBySlugQuery(schemaType: LocalizedEntryType) {
  assertLocalizedEntryType(schemaType)

  return `*[
    _type == $schemaType &&
    slug.current == $slug &&
    !(_id in path("drafts.**"))
  ][0]{
    ${documentFields[schemaType]},
    "slug": slug.current
  }`
}

export function translatedDocumentListParams(schemaType: LocalizedEntryType, locale: Locale) {
  return {schemaType, ...localeParams(locale)}
}

export function translatedDocumentBySlugParams(
  schemaType: LocalizedEntryType,
  locale: Locale,
  slug: string,
) {
  return {schemaType, slug, ...localeParams(locale)}
}

const featuredPostFields = `
  _id,
  _type,
  "language": $locale,
  "title": ${localizedValue('title')},
  publishedAt,
  image{...},
  "body": ${localizedValue('body')},
  "slug": slug.current
`

export const featuredContentQuery = `
*[_type == "featured"][0]{
  _id,
  _type,
  title,
  featuredPosts[]{
    _key,
    _ref,
    "post": *[_id == ^._ref && !(_id in path("drafts.**"))]{${featuredPostFields}}[0]
  },
  communityImage[]{..., asset}
}`
