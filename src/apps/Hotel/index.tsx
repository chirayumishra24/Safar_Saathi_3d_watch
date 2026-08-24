import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton, ListRow } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'

export const HotelApp = () => {
  const hotel = useWatchStore((s) => s.hotel)
  const openApp = useWatchStore((s) => s.openApp)
  const showToast = useWatchStore((s) => s.showToast)

  return (
    <AppShell title="My Hotel" accent="#D39A4A" provenance="DEMO DATA">
      <Card className="overflow-hidden" accent="#D39A4A">
        <div
          className="relative h-[72px] w-full"
          style={{ background: 'linear-gradient(150deg,#D39A4A 0%,#8A5F22 55%,#2C1E0C 100%)' }}
        >
          <svg viewBox="0 0 200 60" className="absolute bottom-0 h-full w-full opacity-25">
            <rect x="20" y="18" width="160" height="42" fill="#0A0B0F" />
            <rect x="46" y="8" width="108" height="12" fill="#0A0B0F" />
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={38 + i * 26} y="28" width="12" height="14" fill="#D39A4A" opacity="0.5" />
            ))}
          </svg>
        </div>
        <div className="px-3 py-2.5">
          <h3 className="text-[14px] font-extrabold text-[#F5E9D0]">{hotel.name}</h3>
          <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#8B95A7]">{hotel.address}</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="rounded-lg bg-[#D39A4A]/16 px-2 py-1 text-[10px] font-bold text-[#D39A4A]">
              ROOM {hotel.room}
            </span>
            <span className="metric text-[11px] text-[#8B95A7]">{hotel.distance} km away</span>
          </div>
        </div>
      </Card>

      <div className="flex gap-2">
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Check-in</div>
          <div className="text-[11px] font-semibold text-[#F5E9D0]">{hotel.checkIn}</div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="label-xs">Check-out</div>
          <div className="text-[11px] font-semibold text-[#F5E9D0]">{hotel.checkOut}</div>
        </Card>
      </div>

      <ListRow
        icon="phone"
        accent="#22C55E"
        title="Call Hotel"
        subtitle={hotel.phone}
        onClick={() => showToast('Calling via paired phone — simulated', 'info')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />
      <ListRow
        icon="wifi"
        accent="#38BDF8"
        title="Hotel Wi-Fi"
        subtitle={hotel.wifi}
        onClick={() => showToast('Wi-Fi credentials copied to paired phone', 'info')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />
      <ListRow
        icon="check"
        accent="#D39A4A"
        title="Digital Key"
        subtitle="Room 204 · active until 27 Aug"
        onClick={() => showToast('Digital key unlocks over BLE on the prototype', 'info')}
        right={<Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />}
      />

      <div className="mt-auto pb-1">
        <WButton
          tone="nav"
          icon="navigation"
          full
          onClick={() => {
            showToast('Routing to Royal Heritage Hotel', 'info')
            openApp('navigation')
          }}
        >
          SHOW ROUTE
        </WButton>
      </div>
    </AppShell>
  )
}
