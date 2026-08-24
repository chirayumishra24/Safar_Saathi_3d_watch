import { memo } from 'react'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, Ring, StatTile } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { ECG_WINDOW } from '../../simulation/HealthSimulator'

const ECG_W = 300
const ECG_H = 60

const EcgTrace = memo(({ trace, color }: { trace: number[]; color: string }) => {
  const points = trace
    .map((v, i) => `${((i / (ECG_WINDOW - 1)) * ECG_W).toFixed(1)},${(ECG_H / 2 - v * 22).toFixed(1)}`)
    .join(' ')

  return (
    <svg viewBox={`0 0 ${ECG_W} ${ECG_H}`} width="100%" height={ECG_H} preserveAspectRatio="none">
      <defs>
        <linearGradient id="ecgFade" x1="0" x2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0" />
          <stop offset="22%" stopColor={color} stopOpacity="0.9" />
          <stop offset="100%" stopColor={color} stopOpacity="1" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1="0" x2={ECG_W} y1={ECG_H * f} y2={ECG_H * f} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
      ))}
      <polyline
        points={points}
        fill="none"
        stroke="url(#ecgFade)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
})
EcgTrace.displayName = 'EcgTrace'

export const HealthApp = () => {
  const health = useWatchStore((s) => s.health)
  const sosActive = useWatchStore((s) => s.sos.status === 'active')
  const navigating = useWatchStore((s) => s.nav.status === 'navigating')

  const elevated = health.stress === 'elevated'
  const heartColor = elevated ? '#EF4444' : '#22C55E'

  return (
    <AppShell title="Health" accent="#EF4444" provenance="DEMO DATA">
      <Card className="px-3 py-2.5">
        <div className="mb-1 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[#EF4444]">
            <Icon name="heart" size={13} className="heart-beat" />
            <span className="label-xs" style={{ color: '#EF4444' }}>Heart Rate</span>
          </div>
          <span className="text-[8.5px] font-semibold tracking-[0.1em] text-[#8B95A7]">
            {navigating ? 'WALKING' : sosActive ? 'EMERGENCY' : 'RESTING'}
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="metric text-[40px]" style={{ color: heartColor }}>
            {health.heartRate}
          </span>
          <span className="text-[11px] font-bold text-[#8B95A7]">BPM</span>
        </div>
        <div className="-mx-1 mt-1">
          <EcgTrace trace={health.trace} color={heartColor} />
        </div>
      </Card>

      <div className="flex gap-2">
        <StatTile label="SpO2" value={health.spo2} unit="%" icon="lungs" accent="#38BDF8" />
        <Card className="flex-1 px-3 py-2.5">
          <div className="mb-1 flex items-center gap-1.5" style={{ color: elevated ? '#D39A4A' : '#22C55E' }}>
            <Icon name="sparkle" size={12} />
            <span className="label-xs" style={{ color: elevated ? '#D39A4A' : '#22C55E' }}>Stress</span>
          </div>
          <div
            className="text-[17px] font-extrabold tracking-[0.04em]"
            style={{ color: elevated ? '#D39A4A' : '#22C55E' }}
          >
            {health.stress.toUpperCase()}
          </div>
        </Card>
      </div>

      <Card className="flex items-center gap-3 px-3 py-2.5">
        <Ring progress={Math.min(1, health.steps / 8000)} size={62} stroke={6} color="#D39A4A">
          <span className="metric text-[13px] text-[#F5E9D0]">
            {Math.round((health.steps / 8000) * 100)}
          </span>
          <span className="text-[7px] font-bold tracking-wider text-[#8B95A7]">%</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="label-xs">Steps today</div>
          <div className="metric text-[22px] text-[#F5E9D0]">{health.steps.toLocaleString('en-IN')}</div>
          <div className="text-[9px] text-[#8B95A7]">Goal 8,000 · Jaipur Heritage Tour</div>
        </div>
      </Card>

      <Card className="flex items-start gap-2 px-3 py-2.5">
        <span className="mt-[1px] text-[#8B95A7]">
          <Icon name="info" size={12} />
        </span>
        <p className="text-[9.5px] leading-relaxed text-[#8B95A7]">
          Values shown are locally generated demonstration data. The Raspberry Pi 5 prototype reads the
          real pulse and SpO2 sensors; this browser twin is not connected to that hardware.
        </p>
      </Card>
    </AppShell>
  )
}
