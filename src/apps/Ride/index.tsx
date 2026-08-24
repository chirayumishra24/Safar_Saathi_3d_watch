import { useState } from 'react'
import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton } from '../../ui/primitives'
import { useWatchStore, selectDestination } from '../../store/watchStore'

/** Fixed demo fleet — no ride-hailing API is contacted (spec §53). */
const RIDES = [
  { id: 'auto', label: 'Auto Rickshaw', eta: 3, fare: 90, icon: 'car' as const, accent: '#D39A4A' },
  { id: 'cab', label: 'Compact Cab', eta: 6, fare: 210, icon: 'car' as const, accent: '#38BDF8' },
  { id: 'ev', label: 'Electric Cab', eta: 8, fare: 240, icon: 'car' as const, accent: '#22C55E' },
]

export const RideApp = () => {
  const destination = useWatchStore(selectDestination)
  const currentLocation = useWatchStore((s) => s.currentLocation)
  const showToast = useWatchStore((s) => s.showToast)
  const [selected, setSelected] = useState('auto')
  const [booked, setBooked] = useState(false)

  const ride = RIDES.find((r) => r.id === selected) ?? RIDES[0]

  return (
    <AppShell title="Book a Ride" accent="#22C55E" provenance="FUTURE">
      <Card className="px-3 py-2.5">
        <div className="flex items-start gap-2.5">
          <div className="flex flex-col items-center pt-1">
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
            <span className="my-[3px] h-[18px] w-px bg-white/15" />
            <span className="h-2 w-2 rounded-full border-[1.5px] border-[#38BDF8]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="label-xs">Pickup</div>
            <div className="truncate text-[11.5px] font-semibold text-[#F5E9D0]">{currentLocation}</div>
            <div className="label-xs mt-1">Drop</div>
            <div className="truncate text-[11.5px] font-semibold text-[#38BDF8]">{destination.name}</div>
          </div>
        </div>
      </Card>

      <div className="flex flex-col gap-1.5">
        {RIDES.map((r) => (
          <Card
            key={r.id}
            className="flex items-center gap-2.5 px-2.5 py-2"
            accent={r.id === selected ? r.accent : undefined}
            onClick={() => {
              setSelected(r.id)
              setBooked(false)
            }}
          >
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style={{ background: `${r.accent}1F`, color: r.accent }}
            >
              <Icon name={r.icon} size={17} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-[#F5E9D0]">{r.label}</div>
              <div className="text-[9px] text-[#8B95A7]">{r.eta} min away</div>
            </div>
            <div className="metric shrink-0 text-[15px]" style={{ color: r.accent }}>
              ₹{r.fare}
            </div>
          </Card>
        ))}
      </div>

      {booked && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-3 py-2"
        >
          <div className="text-[11.5px] font-bold text-[#22C55E]">RIDE CONFIRMED</div>
          <div className="mt-0.5 text-[9.5px] text-[#8B95A7]">
            {ride.label} arriving in {ride.eta} min · fare ₹{ride.fare}
          </div>
        </motion.div>
      )}

      <div className="mt-auto flex flex-col gap-1.5 pb-1">
        <WButton
          tone="success"
          icon={booked ? 'check' : 'car'}
          full
          onClick={() => {
            setBooked(true)
            showToast(`${ride.label} booked — simulated`, 'info')
          }}
        >
          {booked ? 'RIDE BOOKED' : `BOOK ${ride.label.toUpperCase()}`}
        </WButton>
        <p className="px-1 text-center text-[8.5px] leading-relaxed text-[#8B95A7]">
          Ride booking is a planned integration. Nothing is ordered and no partner service is contacted.
        </p>
      </div>
    </AppShell>
  )
}
