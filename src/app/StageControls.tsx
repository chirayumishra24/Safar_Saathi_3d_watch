import { AnimatePresence, motion } from 'framer-motion'
import { Icon } from '../ui/Icon'
import { useWatchStore } from '../store/watchStore'
import { useSceneStore, type CameraPreset } from '../store/sceneStore'
import { DemoController } from '../simulation/DemoController'
import { unlockAudio } from '../watch/WatchAudio'

const ZOOM_CYCLE: CameraPreset[] = ['default', 'screen', 'detail', 'hardware']

/**
 * Minimal stage chrome (spec §38). Six controls, no navigation menu, and all
 * of it disappears the moment presentation mode is switched on.
 */
export const StageControls = () => {
  const preset = useSceneStore((s) => s.preset)
  const setPreset = useSceneStore((s) => s.setPreset)
  const goHome = useWatchStore((s) => s.goHome)
  const demoMode = useWatchStore((s) => s.demoMode)
  const soundEnabled = useWatchStore((s) => s.soundEnabled)
  const toggleSound = useWatchStore((s) => s.toggleSound)
  const presentationMode = useWatchStore((s) => s.presentationMode)
  const setPresentationMode = useWatchStore((s) => s.setPresentationMode)

  const cycleZoom = () => {
    const index = ZOOM_CYCLE.indexOf(preset)
    setPreset(ZOOM_CYCLE[(index + 1) % ZOOM_CYCLE.length])
  }

  return (
    <AnimatePresence>
      {!presentationMode && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 pb-5"
        >
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-4">
            <button
              type="button"
              className="stage-btn"
              data-active={preset === 'cinematic'}
              onClick={() => setPreset(preset === 'cinematic' ? 'default' : 'cinematic')}
            >
              <Icon name="disc" size={13} />
              Rotate
            </button>

            <button type="button" className="stage-btn" onClick={cycleZoom}>
              <Icon name="search" size={13} />
              Zoom
            </button>

            <button type="button" className="stage-btn" onClick={goHome}>
              <Icon name="home" size={13} />
              Home
            </button>

            <button
              type="button"
              className="stage-btn"
              data-active={demoMode}
              onClick={() => {
                unlockAudio()
                DemoController.toggle()
              }}
            >
              <Icon name={demoMode ? 'pause' : 'play'} size={13} />
              {demoMode ? 'Stop' : 'Demo'}
            </button>

            <button
              type="button"
              className="stage-btn"
              data-active={soundEnabled}
              onClick={() => {
                unlockAudio()
                toggleSound()
              }}
            >
              <Icon name="mic" size={13} />
              Sound
            </button>

            <button
              type="button"
              className="stage-btn"
              onClick={() => {
                setPresentationMode(true)
                setPreset('cinematic')
              }}
            >
              <Icon name="sparkle" size={13} />
              Presentation
            </button>
          </div>

          <p className="text-[9.5px] font-medium tracking-[0.16em] text-[#F5E9D0]/55">
            DRAG TO ROTATE · SCROLL TO ZOOM · DOUBLE-CLICK TO RESET · PRESS D FOR DEBUG
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
