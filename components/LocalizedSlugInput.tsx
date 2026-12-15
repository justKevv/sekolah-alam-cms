import {useMemo} from 'react'
import {SlugInput, type SlugInputProps} from 'sanity'
import {localizedSlugSource} from './localizedSlugSource'

/** Use Sanity's standard slug input, but resolve localized title/name arrays. */
export function LocalizedSlugInput(props: SlugInputProps) {
  const configuredSource = props.schemaType.options?.source
  const sourceField = typeof configuredSource === 'string' ? configuredSource : undefined
  const schemaType = useMemo(
    () =>
      ({
        ...props.schemaType,
        options: {
          ...props.schemaType.options,
          source: (document: Record<string, unknown>) =>
            localizedSlugSource(sourceField ? document[sourceField] : undefined),
        },
      }) as unknown as SlugInputProps['schemaType'],
    [props.schemaType, sourceField],
  )

  return <SlugInput {...props} schemaType={schemaType} />
}
