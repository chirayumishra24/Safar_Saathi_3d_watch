import { useWatchStore } from '../store/watchStore'
import { useSceneStore } from '../store/sceneStore'
import { DEMO_SEQUENCE, DEMO_TOTAL_MS, type DemoStep } from '../data/demoScenarios'
import { SimulationEngine } from './SimulationEngine'
import { dispatch } from '../watch/WatchEvents'
import { SOS_HOLD_MS } from './EmergencySimulator'

/**
 * Automated presentation runner (spec §36). Completely separate from the
 * manual interaction path: it drives the same public store actions a judge
 * would trigger by hand, so there is no second code path to keep in sync.
 */

let timers: ReturnType<typeof setTimeout>[] = []
let running = false
let stepIndex = -1

const later = (ms: number, fn: () => void) => {
  timers.push(setTimeout(fn, ms))
}

const clearTimers = () => {
  timers.forEach(clearTimeout)
  timers = []
}

/** Sub-script for a single step. Any inner timers are cleaned up with the run. */
const enterStep = (step: DemoStep) => {
  const store = useWatchStore.getState()
  const scene = useSceneStore.getState()

  scene.setPreset(step.camera)
  store.setDemoStep(DEMO_SEQUENCE.indexOf(step), step.title)
  dispatch({ type: 'DEMO_STEP', index: DEMO_SEQUENCE.indexOf(step) })

  switch (step.action) {
    case 'boot': {
      // If the watch is already up, the boot beat becomes a hero shot instead.
      if (store.currentScreen === 'boot') store.finishBoot()
      else store.goHome()
      break
    }

    case 'home': {
      store.goHome()
      later(2600, () => useWatchStore.getState().setHomePage(1))
      later(4200, () => useWatchStore.getState().setHomePage(0))
      break
    }

    case 'startNavigation': {
      store.openApp('navigation')
      // Fit the 24-second route inside a 14-second beat.
      SimulationEngine.resetRoute()
      SimulationEngine.setTimeScale(2)
      later(900, () => useWatchStore.getState().startNavigation('city-palace'))
      later(step.duration - 600, () => SimulationEngine.setTimeScale(1))
      break
    }

    case 'askGuide': {
      store.clearGuide()
      store.openApp('aiChat')
      later(800, () => useWatchStore.getState().askGuide('tell-hawa-mahal'))
      break
    }

    case 'translate': {
      store.openApp('translate')
      store.setTranslateLanguages('english', 'rajasthani')
      store.setPhrase('where-city-palace')
      later(900, () => useWatchStore.getState().setTranslateStatus('listening'))
      later(2600, () => useWatchStore.getState().setTranslateStatus('processing'))
      later(3600, () => useWatchStore.getState().setTranslateStatus('translating'))
      later(4500, () => useWatchStore.getState().setTranslateStatus('result'))
      break
    }

    case 'health': {
      store.openApp('health')
      break
    }

    case 'safeZone': {
      store.goHome()
      later(1200, () => useWatchStore.getState().triggerSafeZoneExit())
      later(6200, () => useWatchStore.getState().returnToSafeZone())
      break
    }

    case 'sos': {
      store.goHome()
      later(600, () => useWatchStore.getState().openApp('sos'))
      // Play the hold gesture out at real speed so the deliberateness reads.
      later(1800, () => {
        useWatchStore.getState().armSos()
        const start = performance.now()
        const advance = () => {
          if (!running) return
          const progress = Math.min(1, (performance.now() - start) / SOS_HOLD_MS)
          useWatchStore.getState().setSosHold(progress)
          if (progress < 1) timers.push(setTimeout(advance, 60))
          else useWatchStore.getState().activateSos()
        }
        advance()
      })
      later(step.duration - 1200, () => useWatchStore.getState().cancelSos())
      break
    }

    case 'camera': {
      store.openApp('aiCamera')
      store.setCameraTarget('hawa-mahal')
      later(1200, () => useWatchStore.getState().setCameraStatus('scanning'))
      later(2800, () => useWatchStore.getState().setCameraStatus('identifying'))
      later(4200, () => useWatchStore.getState().setCameraStatus('result'))
      break
    }

    case 'finish': {
      store.goHome()
      store.showToast('Journey complete — Safar Saathi', 'info')
      break
    }
  }
}

const advance = () => {
  if (!running) return
  stepIndex += 1
  if (stepIndex >= DEMO_SEQUENCE.length) {
    DemoController.stop()
    return
  }
  const step = DEMO_SEQUENCE[stepIndex]
  enterStep(step)
  later(step.duration, advance)
}

export const DemoController = {
  totalMs: DEMO_TOTAL_MS,

  start(): void {
    if (running) return
    running = true
    stepIndex = -1
    const store = useWatchStore.getState()
    store.setDemoMode(true)
    // Clear anything a manual explorer left behind so the run always looks the same.
    store.resetCamera()
    store.clearGuide()
    store.stopNavigation()
    dispatch({ type: 'DEMO_START' })
    advance()
  },

  stop(): void {
    if (!running) return
    running = false
    clearTimers()
    SimulationEngine.setTimeScale(1)
    const store = useWatchStore.getState()
    store.setDemoMode(false)
    store.setDemoStep(-1, '')
    if (store.sos.status === 'active') store.cancelSos()
    dispatch({ type: 'DEMO_STOP' })
  },

  toggle(): void {
    if (running) DemoController.stop()
    else DemoController.start()
  },

  isRunning(): boolean {
    return running
  },

  /** Jump straight to a named beat — handy when rehearsing one feature. */
  jumpTo(id: string): void {
    const index = DEMO_SEQUENCE.findIndex((s) => s.id === id)
    if (index < 0) return
    clearTimers()
    running = true
    useWatchStore.getState().setDemoMode(true)
    stepIndex = index - 1
    advance()
  },
}
