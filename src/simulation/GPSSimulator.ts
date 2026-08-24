import { byId } from '../data/destinations'

/**
 * Simulated positioning (spec §43).
 *
 * The browser is not talking to the prototype GPS module, so every value here
 * is derived from a fixed polyline. Anything rendered from this file is
 * labelled SIMULATED in the UI.
 */

export type Point = { x: number; y: number }

/** Position along a normalised polyline at t in 0..1. */
export const pointOnRoute = (route: Array<[number, number]>, t: number): Point => {
  if (route.length === 0) return { x: 0, y: 0 }
  if (route.length === 1) return { x: route[0][0], y: route[0][1] }

  const clamped = Math.min(1, Math.max(0, t))
  const segments = route.length - 1
  const scaled = clamped * segments
  const index = Math.min(segments - 1, Math.floor(scaled))
  const local = scaled - index

  const [x0, y0] = route[index]
  const [x1, y1] = route[index + 1]
  return { x: x0 + (x1 - x0) * local, y: y0 + (y1 - y0) * local }
}

/** SVG path string for a route polyline scaled into a viewBox. */
export const routePath = (
  route: Array<[number, number]>,
  width: number,
  height: number,
): string =>
  route
    .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${(x * width).toFixed(1)} ${(y * height).toFixed(1)}`)
    .join(' ')

/** Interpolated latitude/longitude, shown on the SOS and offline map screens. */
export const coordinatesAt = (originId: string, destinationId: string, t: number) => {
  const a = byId(originId).coordinates
  const b = byId(destinationId).coordinates
  const clamped = Math.min(1, Math.max(0, t))
  return {
    lat: a.lat + (b.lat - a.lat) * clamped,
    lng: a.lng + (b.lng - a.lng) * clamped,
  }
}

export const formatCoordinates = (lat: number, lng: number): string =>
  `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}° ${lng >= 0 ? 'E' : 'W'}`

/** GPS lock ramps up over the first few seconds after boot. */
export const lockStrength = (secondsSinceBoot: number): number =>
  Math.min(4, Math.max(1, Math.floor(secondsSinceBoot / 1.5) + 1))

/* ------------------------------------------------------------------ */
/* Safe zone geofence (spec §19)                                       */
/* ------------------------------------------------------------------ */

/** Centre and radius of the demo geofence, in normalised map units. */
export const SAFE_ZONE = { cx: 0.44, cy: 0.54, r: 0.3 }

export const insideSafeZone = (p: Point): boolean =>
  (p.x - SAFE_ZONE.cx) ** 2 + (p.y - SAFE_ZONE.cy) ** 2 <= SAFE_ZONE.r ** 2
