import type { StressState } from '../watch/WatchState'

/**
 * Deterministic health telemetry (spec §17).
 *
 * Values walk a fixed, physiologically plausible loop. They never spike into
 * alarming territory during a demo, and reopening the app shows a continuation
 * of the same sequence rather than a fresh random draw.
 */

const HEART_SEQUENCE = [76, 78, 77, 79, 78, 80, 79, 77, 76, 78, 81, 79]
const SPO2_SEQUENCE = [98, 98, 97, 98, 98, 98, 97, 98, 98, 99, 98, 98]

/** Heart rate lifts while navigating on foot, then settles again. */
const EXERTION_BONUS = 9

export type HealthSample = {
  heartRate: number
  spo2: number
  stress: StressState
  steps: number
}

export const sampleHealth = (tick: number, exerting: boolean, alarmed: boolean): HealthSample => {
  const i = Math.floor(tick) % HEART_SEQUENCE.length
  let heartRate = HEART_SEQUENCE[i]
  if (exerting) heartRate += EXERTION_BONUS
  if (alarmed) heartRate += 26

  return {
    heartRate,
    spo2: alarmed ? SPO2_SEQUENCE[i] - 1 : SPO2_SEQUENCE[i],
    stress: alarmed || heartRate > 100 ? 'elevated' : 'normal',
    steps: 4820 + Math.floor(tick) * 7,
  }
}

/**
 * One sample of a synthetic ECG. `phase` is 0..1 across a single beat.
 * Shaped as P wave, QRS complex, T wave — recognisable rather than accurate.
 */
export const ecgAt = (phase: number): number => {
  const p = ((phase % 1) + 1) % 1
  const gauss = (centre: number, width: number, amp: number) =>
    amp * Math.exp(-((p - centre) ** 2) / (2 * width * width))

  return (
    gauss(0.16, 0.028, 0.16) + // P
    gauss(0.30, 0.010, -0.22) + // Q
    gauss(0.34, 0.011, 1.0) + // R
    gauss(0.39, 0.013, -0.34) + // S
    gauss(0.62, 0.050, 0.30) // T
  )
}

export const ECG_WINDOW = 140

/** Builds the full visible trace for a given sample cursor. */
export const buildTrace = (cursor: number, bpm: number): number[] => {
  const samplesPerBeat = Math.max(24, Math.round((60 / bpm) * 40))
  const out: number[] = new Array(ECG_WINDOW)
  for (let i = 0; i < ECG_WINDOW; i += 1) {
    out[i] = ecgAt((cursor - (ECG_WINDOW - i)) / samplesPerBeat)
  }
  return out
}
