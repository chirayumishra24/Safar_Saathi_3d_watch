import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from './Icon'
import { useWatchStore } from '../store/watchStore'

/**
 * Cinematic boot (spec §7). Roughly 4.2 seconds, skippable — judges will see
 * this many times during a session and should never be made to sit through it.
 */

type Stage = { at: number; id: string }

const STAGES: Stage[] = [
  { at: 0, id: 'black' },
  { at: 500, id: 'glow' },
  { at: 1000, id: 'logo' },
  { at: 1900, id: 'city' },
  { at: 2500, id: 'screen' },
  { at: 2900, id: 'gps' },
  { at: 3300, id: 'bluetooth' },
  { at: 3700, id: 'battery' },
  { at: 4200, id: 'done' },
]

const TOTAL = STAGES[STAGES.length - 1].at

export const BootSequence = () => {
  const finishBoot = useWatchStore((s) => s.finishBoot)
  const setBootProgress = useWatchStore((s) => s.setBootProgress)
  const setScreenOn = useWatchStore((s) => s.setScreenOn)
  const [elapsed, setElapsed] = useState(0)
  const raf = useRef(0)
  const startedAt = useRef(0)

  useEffect(() => {
    startedAt.current = performance.now()
    const loop = () => {
      const t = performance.now() - startedAt.current
      setElapsed(t)
      setBootProgress(Math.min(1, t / TOTAL))
      if (t >= 2500) setScreenOn(true)
      if (t >= TOTAL) {
        finishBoot()
        return
      }
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [finishBoot, setBootProgress, setScreenOn])

  const reached = (id: string) => {
    const stage = STAGES.find((s) => s.id === id)
    return stage ? elapsed >= stage.at : false
  }

  const screenLit = reached('screen')

  return (
    <div className="absolute inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#040507]">
      <AnimatePresence>
        {reached('glow') && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: screenLit ? 0.9 : 0.45 }}
            transition={{ duration: 0.8 }}
            style={{
              background: 'radial-gradient(60% 45% at 50% 46%, rgba(211,154,74,0.22), transparent 70%)',
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative flex flex-col items-center">
        <AnimatePresence>
          {reached('logo') && (
            <motion.div
              initial={{ opacity: 0, y: 12, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.12em' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[27px] font-semibold text-[#D39A4A]"
            >
              SAFAR SAATHI
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {reached('city') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="mt-1 text-[10px] font-bold tracking-[0.42em] text-[#8B95A7]"
            >
              JAIPUR
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Device readiness indicators come up one at a time */}
      <div className="absolute bottom-16 flex items-center gap-4">
        {[
          { id: 'gps', icon: 'gps' as const, color: '#22C55E', label: 'GPS' },
          { id: 'bluetooth', icon: 'bluetooth' as const, color: '#38BDF8', label: 'BLE' },
          { id: 'battery', icon: 'battery' as const, color: '#D39A4A', label: '85%' },
        ].map((item) => (
          <AnimatePresence key={item.id}>
            {reached(item.id) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center gap-1"
                style={{ color: item.color }}
              >
                <Icon name={item.icon} size={16} strokeWidth={1.8} />
                <span className="text-[7.5px] font-bold tracking-[0.14em]">{item.label}</span>
              </motion.div>
            )}
          </AnimatePresence>
        ))}
      </div>

      <div className="absolute bottom-8 h-[2px] w-[120px] overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-[#D39A4A]"
          style={{ width: `${Math.min(100, (elapsed / TOTAL) * 100)}%` }}
        />
      </div>

      <button
        type="button"
        onClick={finishBoot}
        className="absolute bottom-2 text-[8px] font-bold tracking-[0.18em] text-[#8B95A7] transition-colors hover:text-[#D39A4A]"
      >
        SKIP
      </button>
    </div>
  )
}
