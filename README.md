# Sekolah Alam Sanity CMS

Bilingual content studio for Indonesian (`id`) and English (`en`). Indonesian is the base/fallback locale.

## Localization model

| Content                                                                                           | Model       | Notes                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `socialSettings`                                                                                  | Shared      | Address, contact details, and social links are not translated.                                                                                                                       |
| `aboutPage`, `kegiatan`, `lokusSai`, `sahabatSai`, `unitUsaha`, `alumni`, `guruYangMenginspirasi` | Field-level | One document ID; translated strings, Portable Text, and image alt text use internationalized arrays. Images, dates, links, people names, and layout remain shared where appropriate. |
| `berita`, `artikel`, `opini`, `blog`, `program`, `karya`                                          | Field-level | One document, slug, and reference per entry. Translated titles, body/description, and relevant alt text are stored on the same document.                                             |
| `sekolah`, `featured`                                                                             | Shared      | No new localization was added to these schemas.                                                                                                                                      |

The Studio uses:

- `sanity-plugin-internationalized-array` for field-level content.
- `localizedPortableText` as the Portable Text alias wrapped by the field-level plugin.

A localized string is stored as:

```json
[
  {
    "_key": "id",
    "_type": "internationalizedArrayStringValue",
    "language": "id",
    "value": "Judul"
  },
  {
    "_key": "en",
    "_type": "internationalizedArrayStringValue",
    "language": "en",
    "value": "Title"
  }
]
```

Portable Text uses the same shape, with `internationalizedArrayLocalizedPortableTextValue` and a block array in `value`.

## Frontend queries

This repository contains the CMS only. `localization.ts` and `queries.ts` are framework-neutral helpers to use from the website's TanStack server functions.

Pass both locale parameters to every singleton query:

```ts
import {kegiatanQuery} from './queries'
import {localeParams, type Locale} from './localization'

export function getKegiatan(locale: Locale) {
  return client.fetch(kegiatanQuery, localeParams(locale))
}
```

Field-level queries use `coalesce()` so a missing English value falls back to Indonesian independently for each field.

Collection helpers are available for `berita`, `artikel`, `opini`, `blog`, `program`, and `karya`:

```ts
import {
  translatedDocumentBySlugParams,
  translatedDocumentBySlugQuery,
  translatedDocumentListParams,
  translatedDocumentListQuery,
} from './queries'

client.fetch(translatedDocumentListQuery('berita'), translatedDocumentListParams('berita', 'en'))

client.fetch(
  translatedDocumentBySlugQuery('berita'),
  translatedDocumentBySlugParams('berita', 'en', 'shared-slug'),
)
```

Behavior:

- Lists return one published entry per document, with localized values.
- Detail pages fall back to Indonesian per field.
- Slugs are shared across translations, keeping URLs locale-independent.
- `featuredContentQuery` resolves the requested language from the same referenced document.

Slugs belong to the single localized document, so Indonesian and English always share the same URL.

## Existing-content migration

`migrations/addHybridLocalization.ts` converts legacy plain fields into localized rows, adds missing shared slugs, and removes obsolete document-level language fields. The migration is idempotent and does not create English content automatically.

`migrations/convertCollectionsToFieldLocalization.ts` consolidates existing Inspirasi, Program, and Karya translations into single field-localized documents, preserving translated values before removing obsolete translation documents and metadata.

`migrations/migrateInternationalizedArrayV5.ts` uses the plugin's official migration helper to scan every nested internationalized-array item, including `translation.metadata`, and move v4 language identifiers from `_key` to `language`. Run this migration to clear the Studio's **Data migration required** warning.

**This production dataset has already been converted.** For future datasets, back up the dataset and coordinate the migration with the frontend/Studio deployment. Run it during a maintenance window because old queries expect plain fields while the new queries expect localized arrays.

```bash
# 1. Back up production first.
mkdir -p backups
bunx sanity dataset export production "./backups/production-$(date +%Y%m%d-%H%M%S).tar.gz"

# 2. Dry-run all migrations (dry-run is the default).
bunx sanity migrations run convertCollectionsToFieldLocalization
bunx sanity migrations run addHybridLocalization
bunx sanity migrations run migrateInternationalizedArrayV5

# 3. Execute only after reviewing the dry runs and confirming the backup.
bunx sanity migrations run convertCollectionsToFieldLocalization --no-dry-run
bunx sanity migrations run addHybridLocalization --no-dry-run
bunx sanity migrations run migrateInternationalizedArrayV5 --no-dry-run

# 4. Deploy the updated Studio and bilingual frontend.
bun run deploy
```

Existing slugs are generated from the entry title/name plus a short document-ID suffix to avoid collisions. Editors can revise them in Studio before publishing both languages.

## Local checks

```bash
bun run typecheck
bun run lint
bun test
bun run build
```
