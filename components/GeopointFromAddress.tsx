import {useEffect, useRef, useState} from 'react'
import {Box, Button, Stack} from '@sanity/ui'
import {set, TextWithTone, useFormValue} from 'sanity'
import {GeopointInput, photon} from 'sanity-plugin-maplibre'
import type {GeopointInputProps} from 'sanity-plugin-maplibre'

type Hit = {lat: number; lng: number; label: string}
type Message = {tone: 'default' | 'positive' | 'critical'; text: string}

/** west,south,east,north — restricts results to Indonesia */
const BBOX = '94.5,-11.5,141.5,6.5'

const geoConfig = {
  defaultLocation: {lat: -2.5489, lng: 118.0149}, // center of Indonesia
  defaultZoom: 5,
  saveZoom: true,
  geocoder: photon({bbox: [94.5, -11.5, 141.5, 6.5], limit: 8}),
}

/**
 * Indonesian addresses often fail as a single string (house numbers, RT/RW,
 * " - " separators). Build progressively simplified queries, most specific first:
 * full address → comma separated → house number removed → shorter suffixes.
 */
function buildQueries(address: string): string[] {
  const single = address.replace(/\s+/g, ' ').trim()
  const commaed = single.replace(/\s+[-–—]\s+/g, ', ')
  const noNumber = commaed
    .replace(/\bNo\.?\s*[\d/\-A-Za-z]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const suffixes = (s: string) => {
    const parts = s
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)
    return parts.slice(1).map((_, i) => parts.slice(i + 1).join(', '))
  }

  const queries = [single, commaed, noNumber, ...suffixes(commaed), ...suffixes(noNumber)]
  return [...new Set(queries.map((q) => q.replace(/\s+/g, ' ').trim()).filter((q) => q.length >= 3))].slice(
    0,
    8,
  )
}

async function geocode(query: string): Promise<Hit | null> {
  const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=1&bbox=${BBOX}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Geocoder failed (${res.status})`)
  const data = (await res.json()) as {
    features?: Array<{
      geometry: {coordinates: [number, number]}
      properties: Record<string, string | undefined>
    }>
  }
  const feature = data.features?.[0]
  if (!feature) return null
  const p = feature.properties
  const label = [p.name, p.street, p.housenumber, p.district, p.city, p.state].filter(Boolean).join(', ')
  return {
    lat: feature.geometry.coordinates[1],
    lng: feature.geometry.coordinates[0],
    label: label || query,
  }
}

async function geocodeAddress(address: string): Promise<Hit | null> {
  for (const query of buildQueries(address)) {
    const hit = await geocode(query)
    if (hit) return hit
  }
  return null
}

/**
 * Geopoint input that fills itself from the sibling `address` field.
 * Runs automatically once when an address exists but no pin yet, and can be
 * re-run with the button. Manual map editing stays available underneath.
 */
export function GeopointFromAddress(props: GeopointInputProps) {
  // The address lives on the parent object (the school entry this pin belongs to)
  const parentPath = props.path.slice(0, -1)
  const addressValue = useFormValue([...parentPath, 'address'])
  const address = typeof addressValue === 'string' ? addressValue.trim() : ''
  const lat = props.value?.lat
  const lng = props.value?.lng
  const hasPin = typeof lat === 'number' && typeof lng === 'number'
  // The map's default center is not a real location — treat it as an empty pin
  const isPlaceholderPin =
    lat !== undefined &&
    lng !== undefined &&
    Math.abs(lat + 2.5489) < 0.0001 &&
    Math.abs(lng - 118.0149) < 0.0001
  const needsGeocode = !hasPin || isPlaceholderPin
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<Message | null>(null)
  const attemptedRef = useRef('')

  const handleGeocode = async () => {
    if (!address || busy) return
    setBusy(true)
    setMessage(null)
    try {
      const hit = await geocodeAddress(address)
      if (!hit) {
        setMessage({
          tone: 'critical',
          text: 'No match found for this address. Try wording it differently, or drop the pin manually on the map.',
        })
      } else {
        props.onChange(set({_type: 'geopoint', lat: hit.lat, lng: hit.lng}))
        setMessage({tone: 'positive', text: `Pinned: ${hit.label}`})
      }
    } catch (err) {
      setMessage({tone: 'critical', text: err instanceof Error ? err.message : 'Geocoding failed'})
    } finally {
      setBusy(false)
    }
  }

  // Auto-fill once per address while there is no pin yet (debounced so
  // half-typed addresses don't fire a request on every keystroke).
  useEffect(() => {
    if (!address || !needsGeocode || attemptedRef.current === address) return
    const timer = setTimeout(() => {
      attemptedRef.current = address
      void handleGeocode()
    }, 1500)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, needsGeocode])

  return (
    <Stack gap={3}>
      <Box>
        <Button
          text={
            busy
              ? 'Finding position…'
              : needsGeocode
                ? 'Get position from address'
                : 'Re-geocode from address'
          }
          onClick={handleGeocode}
          disabled={!address || busy}
          loading={busy}
          tone="primary"
        />
      </Box>
      {!address && (
        <TextWithTone size={1} tone="default" muted>
          Add the school address first — the pin is found from it automatically.
        </TextWithTone>
      )}
      {message && (
        <TextWithTone size={1} tone={message.tone}>
          {message.text}
        </TextWithTone>
      )}
      <GeopointInput {...props} geoConfig={geoConfig} />
    </Stack>
  )
}
