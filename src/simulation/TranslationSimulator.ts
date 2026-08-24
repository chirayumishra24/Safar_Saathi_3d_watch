import type { TranslateStatus } from '../watch/WatchState'

/**
 * Timing table for the translate pipeline (spec §15).
 * LISTENING -> PROCESSING -> TRANSLATING -> RESULT, all local.
 */
export const TRANSLATE_PHASES: { status: TranslateStatus; duration: number; label: string }[] = [
  { status: 'listening', duration: 1600, label: 'LISTENING...' },
  { status: 'processing', duration: 900, label: 'PROCESSING...' },
  { status: 'translating', duration: 800, label: 'TRANSLATING...' },
  { status: 'result', duration: 0, label: 'RESULT' },
]

export const phaseLabel = (status: TranslateStatus): string =>
  TRANSLATE_PHASES.find((p) => p.status === status)?.label ?? 'READY'

/**
 * Deterministic microphone envelope for the waveform. Depends only on the bar
 * index and elapsed time, so two runs draw the same animation.
 */
export const waveformBar = (index: number, elapsed: number, active: boolean): number => {
  if (!active) return 0.08
  const t = elapsed / 220
  const a = Math.sin(t + index * 0.55)
  const b = Math.sin(t * 0.6 + index * 1.3)
  const envelope = 0.55 + 0.45 * Math.sin(t * 0.35)
  return Math.min(1, Math.max(0.08, (0.5 + 0.3 * a + 0.2 * b) * envelope))
}

export const WAVEFORM_BARS = 21
