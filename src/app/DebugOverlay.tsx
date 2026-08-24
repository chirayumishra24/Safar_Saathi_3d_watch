import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWatchStore } from '../store/watchStore'
import { useSceneStore } from '../store/sceneStore'
import { SimulationEngine } from '../simulation/SimulationEngine'
import { eventLog } from '../watch/WatchEvents'
import { DEMO_SEQUENCE } from '../data/demoScenarios'

const Row = ({ k, v, tone }: { k: string; v: string | number; tone?: string }) => (
  <div className="flex items-baseline justify-between gap-4 py-[1px]">
    <span className="text-[9px] uppercase tracking-[0.1em] text-[#8B95A7]">{k}</span>
    <span className="font-mono-num text-[10px]" style={{ color: tone ?? '#F5E9D0' }}>
      {v}
    </span>
  </div>
)

/**
 * Hidden developer panel (spec §39). Toggled with D, off by default, and never
 * shown during judging unless somebody deliberately turns it on.
 */
export const DebugOverlay = () => {
  const debugMode = useWatchStore((s) => s.debugMode)
  const toggleDebug = useWatchStore((s) => s.toggleDebug)
  const [simTime, setSimTime] = useState(0)

  // Field-by-field selectors: subscribing to the whole store would re-render
  // this panel on every ECG sample.
  const currentScreen = useWatchStore((s) => s.currentScreen)
  const machine = useWatchStore((s) => s.machine)
  const activeApp = useWatchStore((s) => s.activeApp)
  const homePage = useWatchStore((s) => s.homePage)
  const navStatus = useWatchStore((s) => s.nav.status)
  const navStep = useWatchStore((s) => s.nav.step)
  const sosStatus = useWatchStore((s) => s.sos.status)
  const gps = useWatchStore((s) => s.gps)
  const gpsStrength = useWatchStore((s) => s.gpsStrength)
  const bluetooth = useWatchStore((s) => s.bluetooth)
  const network = useWatchStore((s) => s.network)
  const battery = useWatchStore((s) => s.battery)
  const heartRate = useWatchStore((s) => s.health.heartRate)
  const spo2 = useWatchStore((s) => s.health.spo2)
  const stress = useWatchStore((s) => s.health.stress)
  const safeZone = useWatchStore((s) => s.safeZone)
  const demoStep = useWatchStore((s) => s.demoStep)

  const quality = useSceneStore((s) => s.quality)
  const preset = useSceneStore((s) => s.preset)
  const modelReady = useSceneStore((s) => s.modelReady)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return
      if (e.key.toLowerCase() === 'd' && !e.metaKey && !e.ctrlKey && !e.altKey) toggleDebug()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggleDebug])

  useEffect(() => {
    if (!debugMode) return
    return SimulationEngine.subscribe((s) => setSimTime(s.time))
  }, [debugMode])

  const demo = demoStep >= 0 ? DEMO_SEQUENCE[demoStep] : null
  const recent = eventLog.slice(-8).reverse()

  return (
    <AnimatePresence>
      {debugMode && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.22 }}
          className="absolute left-5 top-24 z-50 w-[236px] rounded-2xl border border-[#D39A4A]/25 bg-[#0A0B0F]/92 px-3 py-2.5 backdrop-blur-md"
        >
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[9px] font-bold tracking-[0.18em] text-[#D39A4A]">DEBUG · DEV ONLY</span>
            <button
              type="button"
              onClick={toggleDebug}
              className="text-[9px] font-bold text-[#8B95A7] hover:text-[#EF4444]"
            >
              D
            </button>
          </div>

          <Row k="Screen" v={currentScreen} />
          <Row k="Machine" v={machine} tone="#8B5CF6" />
          <Row k="App" v={activeApp ?? '—'} />
          <Row k="Home page" v={homePage} />
          <Row k="Nav" v={`${navStatus} · ${navStep}`} tone="#38BDF8" />
          <Row k="SOS" v={sosStatus} tone={sosStatus === 'active' ? '#EF4444' : undefined} />

          <div className="my-1.5 h-px bg-white/8" />

          <Row k="GPS" v={`${gps} (${gpsStrength}/4)`} tone="#22C55E" />
          <Row k="Bluetooth" v={bluetooth} />
          <Row k="Network" v={network} />
          <Row k="Battery" v={`${battery}%`} />
          <Row k="Heart" v={`${heartRate} bpm`} tone="#EF4444" />
          <Row k="SpO2" v={`${spo2}%`} tone="#38BDF8" />
          <Row k="Stress" v={stress} />
          <Row k="Safe zone" v={safeZone} tone={safeZone === 'outside' ? '#EF4444' : '#22C55E'} />

          <div className="my-1.5 h-px bg-white/8" />

          <Row k="Sim time" v={`${simTime.toFixed(1)}s`} />
          <Row k="Demo" v={demo ? `${demoStep + 1}/${DEMO_SEQUENCE.length} ${demo.title}` : 'idle'} tone="#D39A4A" />
          <Row k="Quality" v={quality} />
          <Row k="Camera" v={preset} />
          <Row k="Model" v={modelReady ? 'ready' : 'loading'} />

          <div className="my-1.5 h-px bg-white/8" />

          <div className="text-[9px] uppercase tracking-[0.1em] text-[#8B95A7]">Events</div>
          <div className="mt-0.5 max-h-[92px] overflow-hidden">
            {recent.map((e, i) => (
              <div key={`${e.at}-${i}`} className="font-mono-num text-[9px] text-[#B9C2D0]/70">
                {e.type}
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
