import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton } from '../../ui/primitives'
import { useWatchStore, selectItineraryProgress } from '../../store/watchStore'

export const ItineraryApp = () => {
  const itinerary = useWatchStore((s) => s.itinerary)
  const toggle = useWatchStore((s) => s.toggleItinerary)
  const setDestination = useWatchStore((s) => s.setDestination)
  const openApp = useWatchStore((s) => s.openApp)
  const progress = useWatchStore(selectItineraryProgress)

  return (
    <AppShell title="Todays Plan" accent="#D39A4A" provenance="DEMO DATA">
      <Card className="px-3 py-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="label-xs">Jaipur Heritage Tour</div>
            <div className="metric text-[17px] text-[#F5E9D0]">
              {progress.done} / {progress.total}
              <span className="ml-1 text-[9px] font-bold text-[#8B95A7]">COMPLETE</span>
            </div>
          </div>
          <Icon name="calendar" size={20} className="text-[#D39A4A]" />
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
          <motion.div
            className="h-full rounded-full bg-[#D39A4A]"
            animate={{ width: `${(progress.done / progress.total) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </Card>

      <div className="flex flex-col gap-1.5 pb-1">
        {itinerary.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: i * 0.05 }}
          >
            <Card
              className="px-2.5 py-2"
              accent={item.completed ? '#22C55E' : undefined}
            >
              <div className="flex items-start gap-2.5">
                <div className="shrink-0 pt-0.5 text-center">
                  <div
                    className="metric text-[13px]"
                    style={{ color: item.completed ? '#22C55E' : '#D39A4A' }}
                  >
                    {item.time}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className="truncate text-[12px] font-semibold"
                    style={{
                      color: item.completed ? '#22C55E' : '#F5E9D0',
                      textDecoration: item.completed ? 'line-through' : undefined,
                    }}
                  >
                    {item.destination}
                  </div>
                  <div className="truncate text-[9.5px] text-[#8B95A7]">{item.note}</div>

                  <div className="mt-1.5 flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      className="tap rounded-full border px-2 py-[3px] text-[8.5px] font-bold tracking-[0.08em]"
                      style={
                        item.completed
                          ? { borderColor: '#22C55E66', color: '#22C55E', background: 'rgba(34,197,94,0.12)' }
                          : { borderColor: 'rgba(255,255,255,0.14)', color: '#8B95A7' }
                      }
                    >
                      {item.completed ? '✓ COMPLETED' : 'MARK COMPLETE'}
                    </button>

                    {item.destinationId && (
                      <button
                        type="button"
                        onClick={() => {
                          setDestination(item.destinationId as string)
                          openApp('navigation')
                        }}
                        className="tap rounded-full border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2 py-[3px] text-[8.5px] font-bold tracking-[0.08em] text-[#38BDF8]"
                      >
                        NAVIGATE
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto pb-1">
        <WButton tone="gold" variant="ghost" icon="book" full size="sm" onClick={() => openApp('journal')}>
          Open travel journal
        </WButton>
      </div>
    </AppShell>
  )
}
