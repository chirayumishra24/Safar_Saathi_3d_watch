/**
 * Emergency + safe-zone behaviour (spec §18, §19).
 *
 * The hold gesture is deliberately slow: an SOS must never fire from a
 * mis-tap, and judges should see the intent being confirmed on screen.
 */

/** Milliseconds of continuous hold required to activate. */
export const SOS_HOLD_MS = 2000

/** Progress ticks the ring snaps through, so the readout reads 0/25/50/75/100. */
export const SOS_MILESTONES = [0, 0.25, 0.5, 0.75, 1]

export const milestoneLabel = (progress: number): string => {
  const pct = Math.round(progress * 100)
  if (pct >= 100) return '100%'
  if (pct >= 75) return '75%'
  if (pct >= 50) return '50%'
  if (pct >= 25) return '25%'
  return '0%'
}

export type ResponderStep = { at: number; text: string; done: boolean }

/** Scripted post-activation checklist, revealed second by second. */
export const RESPONDER_STEPS: { at: number; text: string }[] = [
  { at: 0, text: 'GPS position locked' },
  { at: 1, text: 'Location shared with emergency contact' },
  { at: 2, text: 'Tourist helpline 1363 notified' },
  { at: 3, text: 'Nearest police post identified — 600 m' },
  { at: 4, text: 'Hotel front desk alerted' },
]

export const respondersAt = (elapsed: number): ResponderStep[] =>
  RESPONDER_STEPS.map((s) => ({ ...s, done: elapsed >= s.at }))

/** Responder ETA counts down from 6 minutes and floors at 1. */
export const responderEta = (elapsed: number): number =>
  Math.max(1, 6 - Math.floor(elapsed / 20))

/** Emergency contacts shown on the active SOS screen. */
export const EMERGENCY_CONTACTS = [
  { label: 'Emergency Contact', value: 'Aarav Mehta (Family)' },
  { label: 'Tourist Helpline', value: '1363' },
  { label: 'Police', value: '100' },
  { label: 'Hotel Desk', value: 'Royal Heritage' },
]

/* ------------------------------------------------------------------ */
/* Safe zone                                                           */
/* ------------------------------------------------------------------ */

export type SafeZonePhase = 'inside' | 'warning' | 'outside'

/** Distance past the fence, in metres, used in the alert copy. */
export const breachDistance = (elapsed: number): number =>
  Math.min(680, 120 + Math.round(elapsed * 40))
