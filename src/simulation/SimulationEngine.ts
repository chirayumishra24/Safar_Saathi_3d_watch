import { useWatchStore } from '../store/watchStore'
import { sampleNavigation, NAV_DURATION } from './NavigationSimulator'
import { sampleHealth } from './HealthSimulator'
import { dispatch } from '../watch/WatchEvents'

/**
 * Single owner of simulated time (spec §43).
 *
 * One requestAnimationFrame loop advances every simulator, so there are no
 * scattered setIntervals to leak. Everything it produces is deterministic:
 * the same elapsed time always yields the same telemetry.
 */

export type SimulationSnapshot = {
  running: boolean
  /** total simulated seconds since start */
  time: number
  /** simulated seconds spent on the active route */
  navTime: number
  /** ECG sample cursor */
  ecgCursor: number
  timeScale: number
}

type Subscriber = (snapshot: SimulationSnapshot) => void

let raf = 0
let lastFrame = 0
let lastWholeSecond = -1

const state: SimulationSnapshot = {
  running: false,
  time: 0,
  navTime: 0,
  ecgCursor: 0,
  timeScale: 1,
}

const subscribers = new Set<Subscriber>()

const notify = () => {
  subscribers.forEach((s) => s({ ...state }))
}

/** Advances everything by `dt` simulated seconds. */
const step = (dt: number) => {
  const store = useWatchStore.getState()
  state.time += dt

  /* ECG runs at 40 samples per second regardless of frame rate. */
  state.ecgCursor += dt * 40

  /* ---- navigation ---- */
  if (store.nav.status === 'navigating') {
    state.navTime += dt
    const sample = sampleNavigation(state.navTime)
    if (sample.index !== store.nav.step) {
      dispatch({ type: 'NAVIGATION_UPDATE', step: sample.index })
      store.vibrate(50)
    }
    store.updateNavigation({
      step: sample.index,
      instruction: sample.instruction,
      detail: sample.detail,
      maneuver: sample.maneuver,
      distance: sample.distance,
      eta: sample.eta,
      progress: sample.progress,
    })
    if (state.navTime >= NAV_DURATION) {
      store.completeNavigation()
      state.navTime = 0
    }
  }

  /* ---- SOS elapsed ---- */
  if (store.sos.status === 'active') {
    store.tickSos(store.sos.elapsed + dt)
  }

  /* ---- once-per-second work ---- */
  const whole = Math.floor(state.time)
  if (whole !== lastWholeSecond) {
    lastWholeSecond = whole

    const exerting = store.nav.status === 'navigating'
    const alarmed = store.sos.status === 'active' || store.safeZone === 'outside'
    const health = sampleHealth(whole / 2, exerting, alarmed)
    store.setHealth(health)

    /* clock advances one simulated minute per 4 seconds */
    store.setClockMinutes(Math.floor(whole / 4))

    /* battery drains slowly, and faster with the flashlight on */
    if (whole > 0 && whole % 20 === 0) {
      const drain = store.flashlightOn ? 2 : 1
      store.setBattery(store.battery - drain)
    }

    /* weather rotates through its fixed frame loop */
    if (whole > 0 && whole % 15 === 0) store.nextWeatherFrame()

    dispatch({ type: 'HEALTH_UPDATE' })
  }

  /* ---- ECG trace refresh, ~12fps is plenty ---- */
  store.setTrace(state.ecgCursor, store.health.heartRate)

  notify()
}

const frame = (now: number) => {
  if (!state.running) return
  const dt = Math.min(0.1, (now - lastFrame) / 1000) * state.timeScale
  lastFrame = now
  step(dt)
  raf = requestAnimationFrame(frame)
}

export const SimulationEngine = {
  start(): void {
    if (state.running) return
    state.running = true
    lastFrame = performance.now()
    raf = requestAnimationFrame(frame)
  },

  pause(): void {
    state.running = false
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  },

  reset(): void {
    SimulationEngine.pause()
    state.time = 0
    state.navTime = 0
    state.ecgCursor = 0
    state.timeScale = 1
    lastWholeSecond = -1
    notify()
  },

  /** Manual advance, used by tests and by the demo controller to fast-forward. */
  tick(seconds: number): void {
    step(seconds)
  },

  /** Route time is reset whenever a fresh navigation run begins. */
  resetRoute(): void {
    state.navTime = 0
  },

  /** 1 = real time. The demo controller raises this to fit a 90-second run. */
  setTimeScale(scale: number): void {
    state.timeScale = Math.max(0.1, Math.min(8, scale))
  },

  subscribe(fn: Subscriber): () => void {
    subscribers.add(fn)
    fn({ ...state })
    return () => {
      subscribers.delete(fn)
    }
  },

  getState(): SimulationSnapshot {
    return { ...state }
  },
}
