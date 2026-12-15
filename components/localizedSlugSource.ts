function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Resolve the Indonesian text used by the slug generator from a localized array. */
export function localizedSlugSource(value: unknown, preferredLanguage = 'id'): string | undefined {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return undefined

  const preferred = value.find(
    (item) =>
      isRecord(item) &&
      (item.language === preferredLanguage || item._key === preferredLanguage) &&
      typeof item.value === 'string',
  )
  const fallback = value.find((item) => isRecord(item) && typeof item.value === 'string')

  return (preferred ?? fallback)?.value as string | undefined
}
