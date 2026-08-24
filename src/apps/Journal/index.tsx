import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, Ring, WButton } from '../../ui/primitives'
import { useWatchStore, selectJournalProgress } from '../../store/watchStore'
import { byId } from '../../data/destinations'

export const JournalApp = () => {
  const journal = useWatchStore((s) => s.journal)
  const toggle = useWatchStore((s) => s.toggleJournal)
  const progress = useWatchStore(selectJournalProgress)
  const openApp = useWatchStore((s) => s.openApp)
  const photos = useWatchStore((s) => s.cap.photos)

  return (
    <AppShell title="Travel Journal" accent="#D39A4A" provenance="DEMO DATA">
      <Card className="flex items-center gap-3 px-3 py-2.5">
        <Ring progress={progress.visited / progress.total} size={66} stroke={6} color="#D39A4A">
          <span className="metric text-[15px] text-[#F5E9D0]">{progress.visited}</span>
          <span className="text-[7.5px] font-bold tracking-wider text-[#8B95A7]">of {progress.total}</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="label-xs">Todays Journey</div>
          <div className="text-[13px] font-bold text-[#F5E9D0]">
            {progress.visited} / {progress.total} locations visited
          </div>
          <div className="mt-0.5 text-[9px] text-[#8B95A7]">
            {photos.length} photo{photos.length === 1 ? '' : 's'} captured
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-1.5 pb-1">
        {journal.map((entry) => {
          const dest = byId(entry.destinationId)
          return (
            <Card
              key={entry.id}
              className="tap flex cursor-pointer items-center gap-2.5 px-2.5 py-2"
              accent={entry.visited ? '#22C55E' : undefined}
              onClick={() => toggle(entry.id)}
            >
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-200"
                style={{
                  borderColor: entry.visited ? '#22C55E' : 'rgba(255,255,255,0.2)',
                  background: entry.visited ? '#22C55E' : 'transparent',
                  color: '#0A0B0F',
                }}
              >
                {entry.visited && <Icon name="check" size={12} strokeWidth={3.2} />}
              </span>

              <div className="min-w-0 flex-1">
                <div
                  className="truncate text-[12px] font-semibold"
                  style={{ color: entry.visited ? '#22C55E' : '#F5E9D0' }}
                >
                  {entry.name}
                </div>
                <div className="truncate text-[9px] text-[#8B95A7]">{dest.tagline}</div>
              </div>

              <span className="shrink-0 text-[8.5px] font-bold tracking-[0.1em] text-[#8B95A7]">
                {entry.visited ? 'VISITED' : 'MARK'}
              </span>
            </Card>
          )
        })}
      </div>

      <div className="mt-auto flex gap-2 pb-1">
        <WButton tone="ai" variant="outline" icon="shutter" full size="sm" onClick={() => openApp('capture')}>
          CAPTURE
        </WButton>
        <WButton tone="gold" variant="outline" icon="calendar" full size="sm" onClick={() => openApp('itinerary')}>
          PLAN
        </WButton>
      </div>
    </AppShell>
  )
}
