import { AnimatePresence, motion } from 'framer-motion'
import { useWatchStore } from '../store/watchStore'
import { useSceneStore } from '../store/sceneStore'
import { DEMO_SEQUENCE } from '../data/demoScenarios'
import { DemoController } from '../simulation/DemoController'
import { Icon } from '../ui/Icon'

/**
 * Presentation mode (spec §37) plus the demo caption strip.
 *
 * The brand mark and a one-line caption are the only things on screen besides
 * the watch, so the whole thing reads as a product reveal.
 */
export const PresentationOverlay = () => {
  const presentationMode = useWatchStore((s) => s.presentationMode)
  const setPresentationMode = useWatchStore((s) => s.setPresentationMode)
  const setPreset = useSceneStore((s) => s.setPreset)
  const demoMode = useWatchStore((s) => s.demoMode)
  const demoStep = useWatchStore((s) => s.demoStep)

  const step = demoStep >= 0 ? DEMO_SEQUENCE[demoStep] : null
  const progress = demoStep >= 0 ? (demoStep + 1) / DEMO_SEQUENCE.length : 0

  return (
    <>
      {/* Brand mark, top-left. Always present, quieter outside presentation. */}
      <div className="pointer-events-none absolute left-6 top-5 z-30 select-none">
        <motion.div
          animate={{ opacity: presentationMode ? 1 : 0.9 }}
          transition={{ duration: 0.4 }}
        >
          <div
            className="font-display text-[21px] font-semibold leading-none tracking-[0.1em] text-[#F0C078]"
            style={{ textShadow: '0 1px 12px rgba(0,0,0,0.85), 0 1px 2px rgba(0,0,0,0.7)' }}
          >
            SAFAR SAATHI
          </div>
          <div
            className="mt-1 text-[8px] font-bold tracking-[0.3em] text-[#F5E9D0]/70"
            style={{ textShadow: '0 1px 8px rgba(0,0,0,0.8)' }}
          >
            AI TOURIST ASSISTANT · DIGITAL TWIN
          </div>
        </motion.div>
      </div>

      {/* Exit affordance while presenting. */}
      <AnimatePresence>
        {presentationMode && (
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            whileHover={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setPresentationMode(false)
              setPreset('default')
            }}
            className="absolute right-6 top-5 z-30 flex items-center gap-1.5 text-[9px] font-bold tracking-[0.16em] text-[#F5E9D0]"
          >
            <Icon name="close" size={11} strokeWidth={2.4} />
            EXIT PRESENTATION
          </motion.button>
        )}
      </AnimatePresence>

      {/* Demo caption strip. */}
      <AnimatePresence>
        {demoMode && step && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 pb-6"
          >
            <div className="flex items-center gap-1.5">
              {DEMO_SEQUENCE.map((s, i) => (
                <span
                  key={s.id}
                  className="h-[3px] rounded-full transition-all duration-300"
                  style={{
                    width: i === demoStep ? 22 : 8,
                    background: i <= demoStep ? '#D39A4A' : 'rgba(245,233,208,0.16)',
                  }}
                />
              ))}
            </div>

            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="max-w-[520px] px-6 text-center"
            >
              <div className="text-[10px] font-bold tracking-[0.24em] text-[#D39A4A]">
                {String(demoStep + 1).padStart(2, '0')} · {step.title.toUpperCase()}
              </div>
              <div className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#F5E9D0]/90">
                {step.caption}
              </div>
            </motion.div>

            <button
              type="button"
              onClick={() => DemoController.stop()}
              className="stage-btn pointer-events-auto mt-1"
            >
              <Icon name="close" size={12} strokeWidth={2.2} />
              End demo · {Math.round(progress * 100)}%
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
