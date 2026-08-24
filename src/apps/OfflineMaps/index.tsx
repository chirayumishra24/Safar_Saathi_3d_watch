import { AppShell } from '../../ui/AppShell'
import { MapView } from '../../ui/MapView'
import { Icon } from '../../ui/Icon'
import { Card, WButton, Toggle } from '../../ui/primitives'
import { useWatchStore, selectDestination } from '../../store/watchStore'
import { NEARBY_ORDER, byId } from '../../data/destinations'
import { formatDistance } from '../../simulation/NavigationSimulator'

/**
 * Offline maps (spec §22). Toggling the radio off proves the route, the map
 * and turn-by-turn all keep working from locally cached data.
 */
export const OfflineMapsApp = () => {
  const network = useWatchStore((s) => s.network)
  const setNetwork = useWatchStore((s) => s.setNetwork)
  const gps = useWatchStore((s) => s.gps)
  const destination = useWatchStore(selectDestination)
  const destinationId = useWatchStore((s) => s.destinationId)
  const setDestination = useWatchStore((s) => s.setDestination)
  const openApp = useWatchStore((s) => s.openApp)
  const nav = useWatchStore((s) => s.nav)
  const safeZone = useWatchStore((s) => s.safeZone)

  const offline = network === 'offline'

  return (
    <AppShell title="Offline Maps" accent="#38BDF8" provenance="SIMULATED">
      <Card className="flex items-center gap-2.5 px-3 py-2" accent={offline ? '#D39A4A' : undefined}>
        <span style={{ color: offline ? '#D39A4A' : '#22C55E' }}>
          <Icon name={offline ? 'disc' : 'wifi'} size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11.5px] font-semibold text-[#F5E9D0]">
            {offline ? 'OFFLINE MODE' : 'NETWORK ONLINE'}
          </div>
          <div className="text-[9px] text-[#8B95A7]">
            {offline ? 'Using cached Jaipur heritage tiles' : 'Turn off to prove offline routing'}
          </div>
        </div>
        <Toggle on={offline} onChange={() => setNetwork(offline ? 'online' : 'offline')} color="#D39A4A" />
      </Card>

      <MapView
        destination={destination}
        progress={nav.progress}
        showSafeZone
        breached={safeZone === 'outside'}
        active={nav.status === 'navigating'}
        height={138}
        label="JAIPUR HERITAGE MAP · CACHED"
      />

      <div className="flex gap-2">
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">GPS</div>
          <div className="text-[12px] font-bold" style={{ color: gps === 'locked' ? '#22C55E' : '#D39A4A' }}>
            {gps === 'locked' ? 'ACTIVE' : gps.toUpperCase()}
          </div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Map Pack</div>
          <div className="text-[12px] font-bold text-[#38BDF8]">184 MB</div>
        </Card>
      </div>

      <div className="rounded-xl border border-[#22C55E]/25 bg-[#22C55E]/8 px-3 py-2 text-[10px] font-semibold text-[#22C55E]">
        Jaipur Heritage Map available offline
      </div>

      <div className="label-xs px-1 pt-0.5">Cached destinations</div>
      <div className="flex flex-col gap-1.5 pb-1">
        {NEARBY_ORDER.map((id) => {
          const d = byId(id)
          const active = id === destinationId
          const dist = formatDistance(d.distance)
          return (
            <button
              key={id}
              type="button"
              onClick={() => setDestination(id)}
              className="tap flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left"
              style={{
                borderColor: active ? '#38BDF866' : 'rgba(255,255,255,0.07)',
                background: active ? 'rgba(56,189,248,0.1)' : 'rgba(255,255,255,0.025)',
              }}
            >
              <Icon name="check" size={11} className={active ? 'text-[#38BDF8]' : 'text-[#4B5565]'} strokeWidth={2.6} />
              <span className="flex-1 truncate text-[11px] font-medium text-[#F5E9D0]">{d.name}</span>
              <span className="metric text-[10px] text-[#8B95A7]">
                {d.distance === 0 ? 'HERE' : `${dist.value} ${dist.unit}`}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-auto pb-1">
        <WButton tone="nav" icon="navigation" full onClick={() => openApp('navigation')}>
          ROUTE OFFLINE
        </WButton>
      </div>
    </AppShell>
  )
}
