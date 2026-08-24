import type { AppId } from './WatchState'

/**
 * Typed event bus (spec §35). Components dispatch semantic events instead of
 * wiring ad-hoc callbacks; the OS layer, the simulation engine and the demo
 * controller all listen on the same channel.
 */
export type WatchEvent =
  | { type: 'BOOT_COMPLETE' }
  | { type: 'WATCH_HOME' }
  | { type: 'OPEN_APP'; app: AppId }
  | { type: 'BACK' }
  | { type: 'SWIPE_LEFT' }
  | { type: 'SWIPE_RIGHT' }
  | { type: 'CROWN_PRESS' }
  | { type: 'CROWN_ROTATE'; delta: number }
  | { type: 'SIDE_BUTTON_PRESS' }
  | { type: 'START_NAVIGATION'; destinationId?: string }
  | { type: 'NAVIGATION_UPDATE'; step: number }
  | { type: 'NAVIGATION_COMPLETE' }
  | { type: 'OPEN_TRANSLATOR' }
  | { type: 'START_LISTENING'; phraseId?: string }
  | { type: 'TRANSLATION_COMPLETE' }
  | { type: 'HEALTH_UPDATE' }
  | { type: 'SOS_PRESS' }
  | { type: 'SOS_HOLD_START' }
  | { type: 'SOS_HOLD_PROGRESS'; value: number }
  | { type: 'SOS_HOLD_COMPLETE' }
  | { type: 'SOS_CANCEL' }
  | { type: 'SAFE_ZONE_EXIT' }
  | { type: 'SAFE_ZONE_RETURN' }
  | { type: 'OPEN_CAMERA' }
  | { type: 'CAMERA_SCAN'; targetId: string }
  | { type: 'CAMERA_RESULT'; targetId: string }
  | { type: 'ASK_GUIDE'; questionId: string }
  | { type: 'NOTIFICATION_RECEIVED'; id: string }
  | { type: 'DEMO_START' }
  | { type: 'DEMO_STOP' }
  | { type: 'DEMO_STEP'; index: number }
  | { type: 'HAPTIC'; strength?: 'light' | 'medium' | 'heavy' }

export type WatchEventType = WatchEvent['type']
export type Listener = (event: WatchEvent) => void

const listeners = new Set<Listener>()
const scoped = new Map<WatchEventType, Set<Listener>>()

/** Recent events, newest last — surfaced by the debug overlay. */
export const eventLog: { type: WatchEventType; at: number }[] = []

export const dispatch = (event: WatchEvent): void => {
  eventLog.push({ type: event.type, at: Date.now() })
  if (eventLog.length > 40) eventLog.shift()
  scoped.get(event.type)?.forEach((l) => l(event))
  listeners.forEach((l) => l(event))
}

export const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const on = <T extends WatchEventType>(
  type: T,
  listener: (event: Extract<WatchEvent, { type: T }>) => void,
): (() => void) => {
  let set = scoped.get(type)
  if (!set) {
    set = new Set()
    scoped.set(type, set)
  }
  const wrapped = listener as Listener
  set.add(wrapped)
  return () => {
    set?.delete(wrapped)
  }
}

/** Used when resetting the experience so demo listeners do not stack up. */
export const clearListeners = (): void => {
  listeners.clear()
  scoped.clear()
}
