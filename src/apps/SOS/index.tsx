import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, Ring, WButton } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { useHold } from '../../watch/WatchGestures'
import {
  SOS_HOLD_MS,
  milestoneLabel,
  respondersAt,
  EMERGENCY_CONTACTS,
} from '../../simulation/EmergencySimulator'
import { coordinatesAt, formatCoordinates } from '../../simulation/GPSSimulator'

/* ------------------------------------------------------------------ */
/* Step 1 + 2 — arm and hold                                           */
/* ------------------------------------------------------------------ */

const ArmScreen = () => {
  const setSosHold = useWatchStore((s) => s.setSosHold)
  const activateSos = useWatchStore((s) => s.activateSos)
  const armSos = useWatchStore((s) => s.armSos)
  const vibrate = useWatchStore((s) => s.vibrate)
  const lastMilestone = useRef('0%')

  /*
   * The ring reads hold progress from the store, not from the local gesture.
   * That way a finger on the screen and the automated demo controller drive
   * exactly the same visual — there is no second code path to keep in sync.
   */
  const progress = useWatchStore((s) => s.sos.hold)
  const milestone = milestoneLabel(progress)

  const { holding, handlers } = useHold(
    SOS_HOLD_MS,
    (value) => {
      setSosHold(value)
      // Buzz once per quarter so the hold has physical texture.
      const label = milestoneLabel(value)
      if (label !== lastMilestone.current) {
        lastMilestone.current = label
        vibrate(30)
      }
    },
    activateSos,
  )

  useEffect(() => {
    armSos()
  }, [armSos])

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5 pb-2">
      <div className="text-center">
        <h3 className="text-[17px] font-extrabold tracking-[0.1em] text-[#EF4444]">EMERGENCY SOS</h3>
        <p className="mt-1 text-[10.5px] leading-relaxed text-[#8B95A7]">
          Press and hold to activate. Your location will be shared with your emergency contact and the
          tourist helpline.
        </p>
      </div>

      <button
        type="button"
        {...handlers}
        aria-label="Press and hold to activate emergency SOS"
        className="relative touch-none select-none outline-none"
      >
        <Ring progress={progress} size={148} stroke={9} color="#EF4444" track="rgba(239,68,68,0.16)">
          <div
            className="flex h-[112px] w-[112px] flex-col items-center justify-center rounded-full border-2 transition-all duration-150"
            style={{
              borderColor: holding ? '#EF4444' : 'rgba(239,68,68,0.5)',
              background: holding ? 'rgba(239,68,68,0.26)' : 'rgba(239,68,68,0.1)',
              transform: holding ? 'scale(0.95)' : 'scale(1)',
              boxShadow: holding ? '0 0 34px rgba(239,68,68,0.55)' : 'none',
            }}
          >
            <Icon name="sos" size={30} className="text-[#EF4444]" strokeWidth={1.8} />
            <span className="metric mt-1 text-[16px] text-[#EF4444]">{milestone}</span>
          </div>
        </Ring>
      </button>

      <div className="text-center">
        <div className="text-[10px] font-bold tracking-[0.16em] text-[#EF4444]">
          {holding ? 'KEEP HOLDING' : 'HOLD FOR 2 SECONDS'}
        </div>
        <div className="mt-1 text-[9px] text-[#8B95A7]">Release before 100% to cancel</div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Step 3 — active emergency                                           */
/* ------------------------------------------------------------------ */

const ActiveScreen = () => {
  const sos = useWatchStore((s) => s.sos)
  const cancelSos = useWatchStore((s) => s.cancelSos)
  const goHome = useWatchStore((s) => s.goHome)
  const nav = useWatchStore((s) => s.nav)
  const heartRate = useWatchStore((s) => s.health.heartRate)

  const steps = respondersAt(sos.elapsed)
  const coords = coordinatesAt(nav.originId, nav.destinationId, nav.progress)

  const mm = String(Math.floor(sos.elapsed / 60)).padStart(2, '0')
  const ss = String(Math.floor(sos.elapsed % 60)).padStart(2, '0')

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="screen-shake flex h-full flex-col"
    >
      {/* red warning glow behind the content */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-0"
        animate={{ opacity: [0.28, 0.6, 0.28] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(120% 70% at 50% 0%, rgba(239,68,68,0.4), transparent 62%)' }}
      />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 px-3 pt-1">
        <div className="flex flex-col items-center pt-1">
          <span className="sos-pulse flex h-11 w-11 items-center justify-center rounded-full bg-[#EF4444] text-[#0A0B0F]">
            <Icon name="sos" size={22} strokeWidth={2} />
          </span>
          <h3 className="mt-1.5 text-[16px] font-extrabold tracking-[0.12em] text-[#EF4444]">
            SOS ACTIVATED
          </h3>
          <span className="metric text-[11px] text-[#F5E9D0]/70">{mm}:{ss} elapsed</span>
        </div>

        <div className="screen-scroll flex min-h-0 flex-1 flex-col gap-2">
          <Card className="px-3 py-2" accent="#EF4444">
            <div className="flex flex-col gap-1.5">
              {steps.map((s) => (
                <div key={s.text} className="flex items-center gap-2">
                  <span
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors duration-300"
                    style={{
                      borderColor: s.done ? '#22C55E' : 'rgba(255,255,255,0.18)',
                      background: s.done ? '#22C55E' : 'transparent',
                      color: '#0A0B0F',
                    }}
                  >
                    {s.done && <Icon name="check" size={9} strokeWidth={3} />}
                  </span>
                  <span
                    className="text-[10px] font-medium"
                    style={{ color: s.done ? '#F5E9D0' : '#8B95A7' }}
                  >
                    {s.text}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-2">
            <Card className="flex-1 px-2.5 py-2">
              <div className="label-xs">Responder ETA</div>
              <div className="metric text-[20px] text-[#EF4444]">{sos.responderEta} min</div>
            </Card>
            <Card className="flex-1 px-2.5 py-2">
              <div className="label-xs">Heart Rate</div>
              <div className="metric text-[20px] text-[#EF4444]">{heartRate}</div>
            </Card>
          </div>

          <Card className="px-3 py-2">
            <div className="label-xs mb-0.5">GPS Position</div>
            <div className="metric text-[11px] text-[#F5E9D0]">
              {formatCoordinates(coords.lat, coords.lng)}
            </div>
            <div className="mt-0.5 text-[9px] text-[#8B95A7]">Shared live with responders</div>
          </Card>

          <Card className="px-3 py-2">
            <div className="label-xs mb-1">Notified</div>
            {EMERGENCY_CONTACTS.map((c) => (
              <div key={c.label} className="flex items-center justify-between py-[3px]">
                <span className="text-[9.5px] text-[#8B95A7]">{c.label}</span>
                <span className="text-[10px] font-semibold text-[#F5E9D0]">{c.value}</span>
              </div>
            ))}
          </Card>
        </div>

        <div className="flex shrink-0 gap-2 pb-1 pt-0.5">
          <WButton tone="neutral" variant="outline" full onClick={cancelSos}>
            CANCEL
          </WButton>
          <WButton
            tone="success"
            full
            onClick={() => {
              cancelSos()
              goHome()
            }}
          >
            I AM SAFE
          </WButton>
        </div>
      </div>
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */

export const SosApp = () => {
  const status = useWatchStore((s) => s.sos.status)

  if (status === 'active') return <ActiveScreen />

  return (
    <AppShell title="Emergency SOS" accent="#EF4444" provenance="SIMULATED" noScroll>
      <AnimatePresence mode="wait">
        {status === 'resolved' ? (
          <motion.div
            key="resolved"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-1 flex-col items-center justify-center gap-2"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#22C55E]/16 text-[#22C55E]">
              <Icon name="check" size={24} strokeWidth={2.4} />
            </span>
            <div className="text-[14px] font-bold text-[#22C55E]">MARKED SAFE</div>
            <div className="text-[10px] text-[#8B95A7]">Emergency contacts have been informed</div>
          </motion.div>
        ) : (
          <motion.div key="arm" className="flex flex-1 flex-col">
            <ArmScreen />
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  )
}
