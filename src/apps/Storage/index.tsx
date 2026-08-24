import { AppShell } from '../../ui/AppShell'
import { Card, Ring } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'

const TOTAL_MB = 8192

const BUCKETS = [
  { label: 'Offline maps', mb: 184, color: '#38BDF8' },
  { label: 'Language packs', mb: 96, color: '#22C55E' },
  { label: 'Landmark library', mb: 142, color: '#8B5CF6' },
  { label: 'System', mb: 1240, color: '#8B95A7' },
]

export const StorageApp = () => {
  const photos = useWatchStore((s) => s.cap.photos.length)
  const photoMb = photos * 3.2

  const buckets = [...BUCKETS, { label: 'Photos', mb: photoMb, color: '#D39A4A' }]
  const used = buckets.reduce((sum, b) => sum + b.mb, 0)
  const free = TOTAL_MB - used

  return (
    <AppShell title="Storage Manager" accent="#94A3B8" provenance="SIMULATED">
      <Card className="flex items-center gap-3 px-3 py-2.5">
        <Ring progress={used / TOTAL_MB} size={68} stroke={7} color="#D39A4A">
          <span className="metric text-[14px] text-[#F5E9D0]">{Math.round((used / TOTAL_MB) * 100)}</span>
          <span className="text-[7.5px] font-bold tracking-wider text-[#8B95A7]">USED</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="label-xs">On-device storage</div>
          <div className="metric text-[19px] text-[#F5E9D0]">
            {(used / 1024).toFixed(2)}
            <span className="ml-1 text-[10px] text-[#8B95A7]">/ {TOTAL_MB / 1024} GB</span>
          </div>
          <div className="mt-0.5 text-[9px] text-[#22C55E]">{(free / 1024).toFixed(2)} GB free</div>
        </div>
      </Card>

      <div className="h-2.5 overflow-hidden rounded-full bg-white/8">
        <div className="flex h-full">
          {buckets.map((b) => (
            <span key={b.label} style={{ width: `${(b.mb / TOTAL_MB) * 100}%`, background: b.color }} />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 pb-1">
        {buckets.map((b) => (
          <Card key={b.label} className="flex items-center gap-2.5 px-3 py-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: b.color }} />
            <span className="flex-1 truncate text-[11.5px] font-medium text-[#F5E9D0]">{b.label}</span>
            <span className="metric shrink-0 text-[12px] text-[#8B95A7]">
              {b.mb >= 1024 ? `${(b.mb / 1024).toFixed(2)} GB` : `${b.mb.toFixed(b.mb < 10 ? 1 : 0)} MB`}
            </span>
          </Card>
        ))}
      </div>

      <div className="mt-auto pb-1 text-center text-[8.5px] text-[#8B95A7]">
        Figures illustrate the storage budget planned for the Raspberry Pi 5 build.
      </div>
    </AppShell>
  )
}
