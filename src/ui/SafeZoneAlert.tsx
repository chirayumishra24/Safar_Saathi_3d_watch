import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Icon } from './Icon'
import { WButton } from './primitives'
import { useWatchStore, selectDestination } from '../store/watchStore'
import { breachDistance } from '../simulation/EmergencySimulator'
import { coordinatesAt, formatCoordinates } from '../simulation/GPSSimulator'

/**
 * Safe-zone breach overlay (spec §19). Takes over the screen, pulses, and
 * offers exactly one constructive action: route back inside the fence.
 */
export const SafeZoneAlert = () => {
  const safeZone = useWatchStore((s) => s.safeZone)
  const returnToSafeZone = useWatchStore((s) => s.returnToSafeZone)
  const openApp = useWatchStore((s) => s.openApp)
  const setDestination = useWatchStore((s) => s.setDestination)
  const nav = useWatchStore((s) => s.nav)
  const destination = useWatchStore(selectDestination)
  const [elapsed, setElapsed] = useState(0)

  const open = safeZone === 'outside'

  useEffect(() => {
    if (!open) {
      setElapsed(0)
      return
    }
    const id = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [open])

  const coords = coordinatesAt(nav.originId, nav.destinationId, nav.progress)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="screen-shake absolute inset-0 z-[68] flex flex-col items-center justify-center gap-3 px-5 text-center"
          style={{ background: 'rgba(8,6,7,0.95)' }}
        >
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{ opacity: [0.25, 0.6, 0.25] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(90% 60% at 50% 40%, rgba(239,68,68,0.35), transparent 70%)' }}
          />

          <div className="relative flex flex-col items-center gap-2.5">
            <span className="sos-pulse flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#EF4444] bg-[#EF4444]/16 text-[#EF4444]">
              <Icon name="shield" size={26} />
            </span>

            <div>
              <h3 className="text-[16px] font-extrabold tracking-[0.1em] text-[#EF4444]">SAFE ZONE EXIT</h3>
              <p className="mt-1 text-[10.5px] leading-relaxed text-[#B9C2D0]">
                You are {breachDistance(elapsed)} m outside the Jaipur heritage safe zone.
              </p>
            </div>

            <div className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="label-xs">Your position</div>
              <div className="metric text-[10.5px] text-[#F5E9D0]">
                {formatCoordinates(coords.lat, coords.lng)}
              </div>
            </div>

            <div className="mt-1 flex w-full flex-col gap-1.5">
              <WButton
                tone="nav"
                icon="navigation"
                full
                onClick={() => {
                  setDestination('hawa-mahal')
                  returnToSafeZone()
                  openApp('navigation')
                }}
              >
                RETURN TO SAFE ZONE
              </WButton>
              <div className="flex gap-1.5">
                <WButton tone="sos" variant="outline" icon="sos" full size="sm" onClick={() => openApp('sos')}>
                  NEED HELP
                </WButton>
                <WButton tone="neutral" variant="ghost" full size="sm" onClick={returnToSafeZone}>
                  DISMISS
                </WButton>
              </div>
            </div>

            <p className="text-[8.5px] text-[#8B95A7]">
              Heading back towards {destination.name === 'Hawa Mahal' ? 'Hawa Mahal' : 'the walled city'}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
