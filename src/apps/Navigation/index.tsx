import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { MapView } from '../../ui/MapView'
import { Icon, type IconName } from '../../ui/Icon'
import { WButton, Card } from '../../ui/primitives'
import { useWatchStore, selectDestination } from '../../store/watchStore'
import { formatDistance } from '../../simulation/NavigationSimulator'
import { SimulationEngine } from '../../simulation/SimulationEngine'
import { NEARBY_ORDER, byId } from '../../data/destinations'

const MANEUVER_ICON: Record<string, IconName> = {
  start: 'navigation',
  straight: 'arrow-up',
  left: 'chevron-left',
  right: 'chevron-right',
  arrive: 'flag',
}

const InstructionBanner = () => {
  const nav = useWatchStore((s) => s.nav)
  const arrived = nav.status === 'arrived'
  const color = arrived ? '#22C55E' : '#38BDF8'

  return (
    <motion.div
      key={nav.instruction}
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-2.5 rounded-2xl border px-3 py-2.5"
      style={{ borderColor: `${color}44`, background: `${color}14` }}
    >
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
        style={{ background: `${color}26`, color }}
      >
        <Icon name={MANEUVER_ICON[nav.maneuver] ?? 'navigation'} size={19} strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-bold tracking-[0.05em]" style={{ color }}>
          {nav.instruction}
        </div>
        <div className="truncate text-[9.5px] text-[#8B95A7]">{nav.detail}</div>
      </div>
    </motion.div>
  )
}

const DestinationPicker = () => {
  const destinationId = useWatchStore((s) => s.destinationId)
  const setDestination = useWatchStore((s) => s.setDestination)
  const navStatus = useWatchStore((s) => s.nav.status)

  if (navStatus === 'navigating') return null

  return (
    <div>
      <div className="label-xs px-1 pb-1.5">Choose destination</div>
      <div className="flex flex-wrap gap-1.5">
        {NEARBY_ORDER.filter((id) => id !== 'hawa-mahal').map((id) => {
          const dest = byId(id)
          const active = id === destinationId
          return (
            <button
              key={id}
              type="button"
              onClick={() => setDestination(id)}
              className="tap rounded-full border px-2.5 py-1 text-[9.5px] font-semibold transition-colors"
              style={{
                borderColor: active ? '#38BDF8' : 'rgba(255,255,255,0.1)',
                background: active ? 'rgba(56,189,248,0.16)' : 'rgba(255,255,255,0.03)',
                color: active ? '#38BDF8' : '#8B95A7',
              }}
            >
              {dest.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export const NavigationApp = () => {
  const nav = useWatchStore((s) => s.nav)
  const destination = useWatchStore(selectDestination)
  const gps = useWatchStore((s) => s.gps)
  const network = useWatchStore((s) => s.network)
  const startNavigation = useWatchStore((s) => s.startNavigation)
  const stopNavigation = useWatchStore((s) => s.stopNavigation)
  const goHome = useWatchStore((s) => s.goHome)
  const safeZone = useWatchStore((s) => s.safeZone)

  const d = formatDistance(nav.distance)
  const navigating = nav.status === 'navigating'
  const arrived = nav.status === 'arrived'

  const onStart = () => {
    SimulationEngine.resetRoute()
    startNavigation()
  }

  return (
    <AppShell title="Smart Navigation" accent="#38BDF8" provenance="SIMULATED">
      <InstructionBanner />

      <MapView
        destination={destination}
        progress={nav.progress}
        active={navigating}
        showSafeZone
        breached={safeZone === 'outside'}
        height={132}
        label={network === 'offline' ? 'OFFLINE MAP' : 'JAIPUR HERITAGE'}
      />

      <div className="flex gap-2">
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Distance</div>
          <div className="flex items-baseline gap-1">
            <span className="metric text-[22px] text-[#F5E9D0]">{d.value}</span>
            <span className="text-[9px] font-bold text-[#8B95A7]">{d.unit}</span>
          </div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">ETA</div>
          <div className="flex items-baseline gap-1">
            <span className="metric text-[22px] text-[#F5E9D0]">{nav.eta}</span>
            <span className="text-[9px] font-bold text-[#8B95A7]">MIN</span>
          </div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">GPS</div>
          <div
            className="mt-[3px] text-[11px] font-bold tracking-[0.08em]"
            style={{ color: gps === 'locked' ? '#22C55E' : '#D39A4A' }}
          >
            {gps.toUpperCase()}
          </div>
        </Card>
      </div>

      {navigating && (
        <div className="px-1">
          <div className="mb-1 flex justify-between text-[8.5px] font-semibold tracking-[0.1em] text-[#8B95A7]">
            <span>{byId(nav.originId).name.toUpperCase()}</span>
            <span>{destination.name.toUpperCase()}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/8">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#38BDF8]"
              animate={{ width: `${nav.progress * 100}%` }}
              transition={{ duration: 0.4, ease: 'linear' }}
            />
          </div>
        </div>
      )}

      <DestinationPicker />

      <div className="mt-auto flex gap-2 pb-1 pt-1">
        {!navigating && !arrived && (
          <WButton tone="nav" icon="play" full onClick={onStart}>
            START
          </WButton>
        )}
        {navigating && (
          <WButton tone="neutral" variant="outline" icon="close" full onClick={stopNavigation}>
            END ROUTE
          </WButton>
        )}
        {arrived && (
          <>
            <WButton tone="success" variant="outline" icon="check" full onClick={goHome}>
              DONE
            </WButton>
            <WButton tone="nav" icon="play" full onClick={onStart}>
              AGAIN
            </WButton>
          </>
        )}
      </div>
    </AppShell>
  )
}
