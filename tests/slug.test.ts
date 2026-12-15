import {describe, expect, test} from 'bun:test'
import {localizedSlugSource} from '../components/localizedSlugSource'

describe('localized slug source', () => {
  test('prefers the Indonesian value from localized rows', () => {
    expect(
      localizedSlugSource([
        {_key: 'en', language: 'en', value: 'English title'},
        {_key: 'id', language: 'id', value: 'Judul Indonesia'},
      ]),
    ).toBe('Judul Indonesia')
  })

  test('supports legacy rows where the language is stored in _key', () => {
    expect(
      localizedSlugSource([
        {_key: 'en', value: 'English title'},
        {_key: 'id', value: 'Judul Indonesia'},
      ]),
    ).toBe('Judul Indonesia')
  })

  test('falls back to the first translated value when Indonesian is missing', () => {
    expect(localizedSlugSource([{_key: 'en', language: 'en', value: 'English title'}])).toBe(
      'English title',
    )
  })

  test('still accepts a plain string source', () => {
    expect(localizedSlugSource('Plain title')).toBe('Plain title')
  })
})
