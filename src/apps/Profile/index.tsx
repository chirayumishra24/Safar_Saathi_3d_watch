import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, ListRow, WButton } from '../../ui/primitives'
import { useWatchStore, selectJournalProgress } from '../../store/watchStore'
import { LANGUAGES } from '../../data/translations'

export const ProfileApp = () => {
  const language = useWatchStore((s) => s.selectedLanguage)
  const hotel = useWatchStore((s) => s.hotel)
  const openApp = useWatchStore((s) => s.openApp)
  const progress = useWatchStore(selectJournalProgress)
  const steps = useWatchStore((s) => s.health.steps)
  const photos = useWatchStore((s) => s.cap.photos.length)

  const langLabel = LANGUAGES.find((l) => l.id === language)?.label ?? 'English'

  return (
    <AppShell title="Profile" accent="#F5E9D0" provenance="DEMO DATA">
      <Card className="flex items-center gap-3 px-3 py-3">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#D39A4A]/40 bg-[#D39A4A]/14 text-[#D39A4A]">
          <Icon name="user" size={26} strokeWidth={1.6} />
        </div>
        <div className="min-w-0">
          <div className="text-[15px] font-bold text-[#F5E9D0]">Traveler</div>
          <div className="text-[10px] text-[#8B95A7]">Jaipur Heritage Tour · Day 1</div>
          <div className="mt-1 inline-flex rounded-full bg-[#22C55E]/14 px-2 py-[2px] text-[8.5px] font-bold tracking-[0.1em] text-[#22C55E]">
            SAFE ZONE ACTIVE
          </div>
        </div>
      </Card>

      <div className="flex gap-2">
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Visited</div>
          <div className="metric text-[19px] text-[#F5E9D0]">
            {progress.visited}
            <span className="text-[10px] text-[#8B95A7]">/{progress.total}</span>
          </div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Steps</div>
          <div className="metric text-[19px] text-[#F5E9D0]">{(steps / 1000).toFixed(1)}k</div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Photos</div>
          <div className="metric text-[19px] text-[#F5E9D0]">{photos}</div>
        </Card>
      </div>

      <ListRow
        icon="translate"
        accent="#22C55E"
        title="Language"
        subtitle={langLabel}
        onClick={() => openApp('settings')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />
      <ListRow
        icon="bed"
        accent="#D39A4A"
        title="Hotel"
        subtitle={`${hotel.name} · Room ${hotel.room}`}
        onClick={() => openApp('hotel')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />
      <ListRow
        icon="shield"
        accent="#EF4444"
        title="Emergency Contact"
        subtitle="Aarav Mehta (Family) · available"
        onClick={() => openApp('sos')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />
      <ListRow
        icon="calendar"
        accent="#8B5CF6"
        title="Trip"
        subtitle="Jaipur Heritage Tour · 24–27 Aug"
        onClick={() => openApp('itinerary')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />

      <div className="mt-auto pb-1">
        <WButton tone="neutral" variant="ghost" icon="gear" full size="sm" onClick={() => openApp('settings')}>
          Open settings
        </WButton>
      </div>
    </AppShell>
  )
}
