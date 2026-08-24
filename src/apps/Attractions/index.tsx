import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { NEARBY_ORDER, byId } from '../../data/destinations'
import { formatDistance } from '../../simulation/NavigationSimulator'

export const AttractionsApp = () => {
  const [selected, setSelected] = useState<string | null>(null)
  const openApp = useWatchStore((s) => s.openApp)
  const setDestination = useWatchStore((s) => s.setDestination)
  const askGuide = useWatchStore((s) => s.askGuide)

  const detail = selected ? byId(selected) : null

  return (
    <AppShell title="Nearby Attractions" accent="#C85A32" provenance="DEMO DATA">
      <AnimatePresence mode="wait">
        {detail ? (
          <motion.div
            key="detail"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-1 flex-col gap-2"
          >
            <div
              className="relative h-[104px] w-full overflow-hidden rounded-2xl border border-white/10"
              style={{ background: detail.image }}
            >
              <svg viewBox="0 0 200 90" className="absolute bottom-0 h-full w-full opacity-30">
                <path d="M30 90V44l16-13 16 13v46Z" fill="#0A0B0F" />
                <path d="M76 90V30l24-18 24 18v60Z" fill="#0A0B0F" />
                <path d="M138 90V50l16-12 16 12v40Z" fill="#0A0B0F" />
              </svg>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="tap absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-[#F5E9D0]"
                aria-label="Back to list"
              >
                <Icon name="chevron-left" size={12} strokeWidth={2.2} />
              </button>
            </div>

            <div>
              <h3 className="text-[15px] font-extrabold text-[#F5E9D0]">{detail.name}</h3>
              <div className="mt-0.5 flex items-center gap-2 text-[9.5px] text-[#8B95A7]">
                <span className="flex items-center gap-1">
                  <Icon name="navigation" size={10} />
                  {formatDistance(detail.distance).value} {formatDistance(detail.distance).unit}
                </span>
                <span className="flex items-center gap-1">
                  <Icon name="clock" size={10} /> {detail.openHours}
                </span>
                <span className="flex items-center gap-1">
                  <Icon name="coins" size={10} /> {detail.ticket}
                </span>
              </div>
            </div>

            <p className="text-[10.5px] leading-relaxed text-[#B9C2D0]">{detail.description}</p>

            <div className="mt-auto flex gap-2 pb-1">
              <WButton
                tone="ai"
                variant="outline"
                icon="sparkle"
                full
                onClick={() => {
                  askGuide('tell-hawa-mahal')
                  openApp('aiChat')
                }}
              >
                ASK AI
              </WButton>
              <WButton
                tone="nav"
                icon="navigation"
                full
                onClick={() => {
                  setDestination(detail.id)
                  openApp('navigation')
                }}
              >
                NAVIGATE
              </WButton>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col gap-1.5 pb-1"
          >
            {NEARBY_ORDER.map((id, i) => {
              const d = byId(id)
              const dist = formatDistance(d.distance)
              const here = d.distance === 0
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: i * 0.04 }}
                >
                  <Card className="tap flex cursor-pointer items-center gap-2.5 px-2.5 py-2" onClick={() => setSelected(id)}>
                    <div
                      className="h-10 w-10 shrink-0 rounded-xl border border-white/10"
                      style={{ background: d.image }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12px] font-semibold text-[#F5E9D0]">{d.name}</div>
                      <div className="truncate text-[9.5px] text-[#8B95A7]">{d.tagline}</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="metric text-[13px]" style={{ color: here ? '#22C55E' : '#D39A4A' }}>
                        {here ? 'HERE' : dist.value}
                      </div>
                      {!here && <div className="text-[8px] font-bold text-[#8B95A7]">{dist.unit}</div>}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  )
}
