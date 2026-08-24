/**
 * Deterministic turn-by-turn table (spec §14).
 *
 * Nothing here is random: given a number of elapsed simulated seconds the
 * same instruction, distance and ETA always come back. That is what makes a
 * live judging run reproducible.
 */

export type Maneuver = 'start' | 'straight' | 'left' | 'right' | 'arrive'

export type NavStep = {
  /** simulated seconds at which this step becomes active */
  at: number
  instruction: string
  detail: string
  maneuver: Maneuver
  /** remaining kilometres */
  distance: number
  /** remaining minutes */
  eta: number
  /** 0..1 along the route polyline */
  progress: number
}

export const NAV_STEPS: NavStep[] = [
  { at: 0,  instruction: 'START',               detail: 'Head north on Hawa Mahal Road', maneuver: 'start',    distance: 2.6, eta: 12, progress: 0 },
  { at: 5,  instruction: '120 m AHEAD',         detail: 'Continue past Sireh Deori Bazaar', maneuver: 'straight', distance: 2.3, eta: 11, progress: 0.16 },
  { at: 10, instruction: 'TURN LEFT',           detail: 'Left onto Tripolia Bazaar',     maneuver: 'left',     distance: 1.8, eta: 8,  progress: 0.36 },
  { at: 15, instruction: '800 m AHEAD',         detail: 'Continue towards Jaleb Chowk',  maneuver: 'straight', distance: 0.8, eta: 3,  progress: 0.62 },
  { at: 18, instruction: 'TURN RIGHT',          detail: 'Right at the Chandni Chowk gate', maneuver: 'right',  distance: 0.4, eta: 2,  progress: 0.8 },
  { at: 21, instruction: 'ARRIVING',            detail: 'City Palace entrance on your left', maneuver: 'arrive', distance: 0.1, eta: 1, progress: 0.94 },
  { at: 24, instruction: 'DESTINATION REACHED', detail: 'You have arrived at City Palace', maneuver: 'arrive', distance: 0,   eta: 0,  progress: 1 },
]

export const NAV_DURATION = NAV_STEPS[NAV_STEPS.length - 1].at

/** Index of the step active at `seconds` of simulated route time. */
export const stepIndexAt = (seconds: number): number => {
  let index = 0
  for (let i = 0; i < NAV_STEPS.length; i += 1) {
    if (seconds >= NAV_STEPS[i].at) index = i
  }
  return index
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Interpolates distance / ETA / progress between table rows so the readout
 * counts down smoothly instead of jumping every five seconds.
 */
export const sampleNavigation = (
  seconds: number,
): NavStep & { index: number; done: boolean } => {
  const index = stepIndexAt(seconds)
  const current = NAV_STEPS[index]
  const next = NAV_STEPS[index + 1]
  if (!next) {
    return { ...current, index, done: true }
  }
  const span = next.at - current.at
  const t = span <= 0 ? 0 : Math.min(1, Math.max(0, (seconds - current.at) / span))
  return {
    ...current,
    index,
    done: false,
    distance: Number(lerp(current.distance, next.distance, t).toFixed(2)),
    eta: Math.max(0, Math.round(lerp(current.eta, next.eta, t))),
    progress: Number(lerp(current.progress, next.progress, t).toFixed(4)),
  }
}

/** Human readable distance: 2.6 km, or 800 m under a kilometre. */
export const formatDistance = (km: number): { value: string; unit: string } => {
  if (km >= 1) return { value: km.toFixed(1), unit: 'KM' }
  const metres = Math.round((km * 1000) / 10) * 10
  return { value: String(metres), unit: 'M' }
}
