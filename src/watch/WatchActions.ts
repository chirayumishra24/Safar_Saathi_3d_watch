import { useWatchStore } from '../store/watchStore'
import { useSceneStore } from '../store/sceneStore'
import { dispatch, subscribe, type WatchEvent } from './WatchEvents'
import { playTone, setAudioEnabled, unlockAudio } from './WatchAudio'

/**
 * Bridges semantic events to multimodal feedback (spec §41) and exposes the
 * physical-control actions the 3D layer calls into.
 */

const SOUND_FOR: Partial<Record<WatchEvent['type'], Parameters<typeof playTone>[0]>> = {
  OPEN_APP: 'open',
  WATCH_HOME: 'back',
  BACK: 'back',
  SWIPE_LEFT: 'tap',
  SWIPE_RIGHT: 'tap',
  CROWN_PRESS: 'tap',
  SIDE_BUTTON_PRESS: 'tap',
  START_NAVIGATION: 'success',
  NAVIGATION_COMPLETE: 'success',
  TRANSLATION_COMPLETE: 'success',
  CAMERA_RESULT: 'success',
  SOS_HOLD_START: 'warn',
  SOS_HOLD_COMPLETE: 'alarm',
  SAFE_ZONE_EXIT: 'warn',
  SAFE_ZONE_RETURN: 'success',
  BOOT_COMPLETE: 'boot',
}

let installed = false

/** Called once from the app provider. Returns a teardown for HMR safety. */
export const installWatchEffects = (): (() => void) => {
  if (installed) return () => undefined
  installed = true

  const unsubscribeEvents = subscribe((event) => {
    const tone = SOUND_FOR[event.type]
    if (tone && useWatchStore.getState().soundEnabled) playTone(tone)
  })

  const unsubscribeStore = useWatchStore.subscribe((state, prev) => {
    if (state.soundEnabled !== prev.soundEnabled) setAudioEnabled(state.soundEnabled)
  })

  setAudioEnabled(useWatchStore.getState().soundEnabled)

  return () => {
    installed = false
    unsubscribeEvents()
    unsubscribeStore()
  }
}

/* ------------------------------------------------------------------ */
/* Physical controls (spec §1, items 4–6)                              */
/* ------------------------------------------------------------------ */

/** Digital crown: press returns home, or wakes the screen if it is asleep. */
export const pressCrown = (): void => {
  unlockAudio()
  const scene = useSceneStore.getState()
  const store = useWatchStore.getState()
  scene.press('crown', true)
  setTimeout(() => useSceneStore.getState().press('crown', false), 160)
  dispatch({ type: 'CROWN_PRESS' })

  if (store.currentScreen === 'boot') {
    store.finishBoot()
    return
  }
  if (!store.screenOn) {
    store.setScreenOn(true)
    return
  }
  if (store.flashlightOn) {
    store.toggleFlashlight()
    return
  }
  store.goHome()
}

/** Crown rotation scrolls the active list, and pages the home grid. */
export const rotateCrown = (delta: number): void => {
  useSceneStore.getState().rotateCrown(delta)
  dispatch({ type: 'CROWN_ROTATE', delta })
  const store = useWatchStore.getState()
  if (store.currentScreen === 'home') {
    if (delta > 0.6) store.setHomePage(store.homePage + 1)
    if (delta < -0.6) store.setHomePage(store.homePage - 1)
  }
}

/** Side button: back one level, and long-press-free by design. */
export const pressSideButton = (): void => {
  unlockAudio()
  const scene = useSceneStore.getState()
  scene.press('side', true)
  setTimeout(() => useSceneStore.getState().press('side', false), 160)
  dispatch({ type: 'SIDE_BUTTON_PRESS' })

  const store = useWatchStore.getState()
  if (store.currentScreen === 'boot') {
    store.finishBoot()
    return
  }
  store.back()
}

/** Physical SOS control: opens the armed SOS screen — it never fires directly. */
export const pressSosControl = (): void => {
  unlockAudio()
  const scene = useSceneStore.getState()
  scene.press('sos', true)
  setTimeout(() => useSceneStore.getState().press('sos', false), 200)
  dispatch({ type: 'SOS_PRESS' })

  const store = useWatchStore.getState()
  if (store.currentScreen === 'boot') store.finishBoot()
  if (store.sos.status === 'active') return
  store.openApp('sos')
  store.showToast('Hold the on-screen control to send an SOS', 'warn')
}

/** Screen tap wakes a sleeping display; used by the 3D screen plane. */
export const wakeScreen = (): void => {
  unlockAudio()
  const store = useWatchStore.getState()
  if (!store.screenOn) store.setScreenOn(true)
}
