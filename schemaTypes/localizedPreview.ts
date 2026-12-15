function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Read a useful Studio preview value from either legacy or localized-array data. */
export function localizedPreviewValue(
  value: unknown,
  preferredLanguage = 'id',
): string | undefined {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return undefined

  const preferred = value.find(
    (item) =>
      isRecord(item) && item.language === preferredLanguage && typeof item.value === 'string',
  )
  const fallback = value.find((item) => isRecord(item) && typeof item.value === 'string')
  const item = preferred ?? fallback

  return isRecord(item) && typeof item.value === 'string' ? item.value : undefined
}
