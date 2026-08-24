import { memo } from 'react'
import { Icon } from './Icon'
import { useWatchStore } from '../store/watchStore'

const Bars = ({ strength }: { strength: number }) => (
  <div className="flex items-end gap-[1.5px]" aria-label={`GPS strength ${strength} of 4`}>
    {[0, 1, 2, 3].map((i) => (
      <span
        key={i}
        className="w-[2.5px] rounded-[1px] transition-colors duration-300"
        style={{
          height: 3 + i * 2.2,
          background: i < strength ? '#22C55E' : 'rgba(255,255,255,0.18)',
        }}
      />
    ))}
  </div>
)

const BatteryPip = ({ level }: { level: number }) => {
  const color = level <= 15 ? '#EF4444' : level <= 30 ? '#D39A4A' : '#22C55E'
  return (
    <div className="flex items-center gap-1">
      <div className="relative h-[9px] w-[17px] rounded-[3px] border border-white/35 p-[1.5px]">
        <div
          className="h-full rounded-[1.5px] transition-all duration-500"
          style={{ width: `${Math.max(4, level)}%`, background: color }}
        />
      </div>
      <span className="metric text-[9.5px]" style={{ color: '#B9C2D0' }}>
        {level}%
      </span>
    </div>
  )
}

/**
 * Persistent status bar (spec §12). Reads straight from the store so every
 * screen shows the same device truth.
 */
export const StatusBar = memo(() => {
  const gps = useWatchStore((s) => s.gps)
  const gpsStrength = useWatchStore((s) => s.gpsStrength)
  const time = useWatchStore((s) => s.time)
  const network = useWatchStore((s) => s.network)
  const bluetooth = useWatchStore((s) => s.bluetooth)
  const battery = useWatchStore((s) => s.battery)
  const safeZone = useWatchStore((s) => s.safeZone)

  const gpsColor = gps === 'locked' ? '#22C55E' : gps === 'searching' ? '#D39A4A' : '#8B95A7'

  return (
    <div className="relative z-40 flex shrink-0 items-center justify-between px-4 pb-1 pt-2.5">
      <div className="flex items-center gap-1.5">
        <span className="relative inline-flex" style={{ color: gpsColor }}>
          {gps === 'locked' && <span className="gps-pulse absolute inset-[3px] rounded-full opacity-40" />}
          <Icon name="gps" size={11.5} strokeWidth={1.8} />
        </span>
        <Bars strength={gpsStrength} />
        {safeZone === 'outside' && (
          <span className="ml-0.5 rounded-full bg-[#EF4444]/18 px-1.5 py-[1px] text-[7.5px] font-bold tracking-[0.1em] text-[#EF4444]">
            ZONE
          </span>
        )}
      </div>

      <div className="metric absolute left-1/2 -translate-x-1/2 text-[11.5px] tracking-tight text-[#F5E9D0]">
        {time}
      </div>

      <div className="flex items-center gap-1.5">
        <span style={{ color: network === 'online' ? '#B9C2D0' : '#4B5565' }}>
          <Icon name="wifi" size={11} strokeWidth={1.7} />
        </span>
        <span style={{ color: bluetooth === 'connected' ? '#38BDF8' : '#4B5565' }}>
          <Icon name="bluetooth" size={10} strokeWidth={2} />
        </span>
        <BatteryPip level={battery} />
      </div>
    </div>
  )
})

StatusBar.displayName = 'StatusBar'
