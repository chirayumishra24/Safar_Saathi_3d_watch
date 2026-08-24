import type { CameraStatus } from '../watch/WatchState'
import { DESTINATIONS } from '../data/destinations'

/**
 * Landmark recognition stub (spec §20).
 *
 * No vision model and no network call: the user picks a monument from the demo
 * library and the pipeline replays a scripted recognition sequence. The result
 * card carries a SIMULATED badge so nobody mistakes it for on-device inference.
 */

export const CAMERA_PHASES: { status: CameraStatus; duration: number; label: string }[] = [
  { status: 'scanning', duration: 1400, label: 'SCANNING' },
  { status: 'identifying', duration: 1100, label: 'IDENTIFYING' },
  { status: 'result', duration: 0, label: 'RESULT' },
]

export const cameraLabel = (status: CameraStatus): string => {
  if (status === 'ready') return 'CAMERA READY'
  if (status === 'error') return 'NO TARGET SELECTED'
  return CAMERA_PHASES.find((p) => p.status === status)?.label ?? 'CAMERA READY'
}

/** Monuments the demo library can recognise. */
export const CAMERA_TARGETS = DESTINATIONS.filter((d) =>
  ['hawa-mahal', 'city-palace', 'amber-fort', 'jantar-mantar'].includes(d.id),
)

/** Fixed per-target confidence so the number never flickers between runs. */
const CONFIDENCE: Record<string, number> = {
  'hawa-mahal': 97,
  'city-palace': 94,
  'amber-fort': 96,
  'jantar-mantar': 92,
}

export const confidenceFor = (id: string): number => CONFIDENCE[id] ?? 90

export const isKnownTarget = (id: string): boolean =>
  CAMERA_TARGETS.some((t) => t.id === id)

/** Positions of the scanning reticle corners, animated deterministically. */
export const reticleInset = (elapsed: number): number =>
  6 + 4 * Math.sin(elapsed / 260)
