import { useEffect, type ReactNode } from 'react'
import { SimulationEngine } from '../../simulation/SimulationEngine'
import { DemoController } from '../../simulation/DemoController'
import { installWatchEffects } from '../../watch/WatchActions'
import { startAmbient, stopAmbient, unlockAudio } from '../../watch/WatchAudio'
import { useWatchStore } from '../../store/watchStore'
import { useSceneStore } from '../../store/sceneStore'

/**
 * Wires the non-visual layers together: starts simulated time, installs the
 * audio/haptic bridge, and registers the presenter keyboard shortcuts.
 */
export const SimulationProvider = ({ children }: { children: ReactNode }) => {
  /* one simulation loop for the whole app */
  useEffect(() => {
    SimulationEngine.start()
    const teardown = installWatchEffects()
    return () => {
      SimulationEngine.pause()
      teardown()
    }
  }, [])

  /* audio has to be unlocked by a gesture before any tone will play */
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  /* subtle pad while presenting, silence otherwise */
  useEffect(
    () =>
      useWatchStore.subscribe((state, prev) => {
        if (state.presentationMode === prev.presentationMode && state.soundEnabled === prev.soundEnabled) return
        if (state.presentationMode && state.soundEnabled) startAmbient()
        else stopAmbient()
      }),
    [],
  )

  useEffect(() => stopAmbient, [])

  /* presenter shortcuts */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return
      const store = useWatchStore.getState()
      const scene = useSceneStore.getState()

      switch (e.key.toLowerCase()) {
        case 'escape':
          if (store.presentationMode) {
            store.setPresentationMode(false)
            scene.setPreset('default')
          } else if (DemoController.isRunning()) {
            DemoController.stop()
          } else {
            store.goHome()
          }
          break
        case ' ':
          e.preventDefault()
          unlockAudio()
          DemoController.toggle()
          break
        case 'h':
          store.goHome()
          break
        case 'p':
          store.setPresentationMode(!store.presentationMode)
          scene.setPreset(store.presentationMode ? 'default' : 'cinematic')
          break
        case 'r':
          scene.setPreset('default')
          break
        case '1':
          scene.setPreset('default')
          break
        case '2':
          scene.setPreset('screen')
          break
        case '3':
          scene.setPreset('detail')
          break
        case '4':
          scene.setPreset('hardware')
          break
        case '5':
          scene.setPreset('cinematic')
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return <>{children}</>
}
