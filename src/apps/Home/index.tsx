import { memo } from 'react'
import { motion } from 'framer-motion'
import { Icon } from '../../ui/Icon'
import { AppGrid } from '../../ui/AppGrid'
import { PageTransition } from '../../ui/TransitionManager'
import { Card } from '../../ui/primitives'
import { useWatchStore, selectDestination } from '../../store/watchStore'
import { formatDistance } from '../../simulation/NavigationSimulator'
import { tr } from '../../data/translations'

/* ------------------------------------------------------------------ */
/* Journey card — the hero block of the home screen (spec §12)         */
/* ------------------------------------------------------------------ */

const JourneyCard = () => {
  const currentLocation = useWatchStore((s) => s.currentLocation)
  const destination = useWatchStore(selectDestination)
  const distance = useWatchStore((s) => s.distance)
  const eta = useWatchStore((s) => s.eta)
  const navStatus = useWatchStore((s) => s.nav.status)
  const openApp = useWatchStore((s) => s.openApp)
  const lang = useWatchStore((s) => s.selectedLanguage)

  const d = formatDistance(distance)

  return (
    <Card className="px-3 py-2.5" onClick={() => openApp('navigation')}>
      <div className="flex items-start gap-2.5">
        <div className="flex flex-col items-center pt-1">
          <span className="relative flex h-2 w-2">
            <span className="gps-pulse absolute inset-0 rounded-full text-[#22C55E]" />
            <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
          </span>
          <span className="my-[3px] h-[22px] w-px bg-gradient-to-b from-[#22C55E]/50 to-[#38BDF8]/50" />
          <span className="h-2 w-2 rounded-full border-[1.5px] border-[#38BDF8]" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="label-xs">{tr('Current Location', lang)}</div>
          <div className="truncate text-[12.5px] font-semibold text-[#F5E9D0]">{currentLocation}</div>
          <div className="label-xs mt-1.5">{tr('Destination', lang)}</div>
          <div className="truncate text-[12.5px] font-semibold text-[#38BDF8]">
            {destination.name}, {destination.city}
          </div>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-2 border-t border-white/7 pt-2">
        <div className="flex items-baseline gap-1">
          <span className="metric text-[19px] text-[#F5E9D0]">{d.value}</span>
          <span className="text-[9px] font-bold tracking-wider text-[#8B95A7]">{d.unit}</span>
        </div>
        <span className="h-3 w-px bg-white/12" />
        <div className="flex items-baseline gap-1">
          <span className="metric text-[19px] text-[#F5E9D0]">{eta}</span>
          <span className="text-[9px] font-bold tracking-wider text-[#8B95A7]">MIN</span>
        </div>
        <div className="ml-auto flex items-center gap-1 text-[#38BDF8]">
          <span className="text-[9px] font-bold tracking-[0.1em]">
            {navStatus === 'navigating' ? 'EN ROUTE' : navStatus === 'arrived' ? 'ARRIVED' : 'ROUTE READY'}
          </span>
          <Icon name="chevron-right" size={11} strokeWidth={2.2} />
        </div>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ */
/* Health strip                                                        */
/* ------------------------------------------------------------------ */

const HealthStrip = () => {
  const heartRate = useWatchStore((s) => s.health.heartRate)
  const spo2 = useWatchStore((s) => s.health.spo2)
  const openApp = useWatchStore((s) => s.openApp)

  return (
    <div className="flex gap-2">
      <Card className="flex-1 cursor-pointer px-2.5 py-2 tap" onClick={() => openApp('health')}>
        <div className="mb-0.5 flex items-center gap-1 text-[#EF4444]">
          <Icon name="heart" size={11} className="heart-beat" />
          <span className="label-xs" style={{ color: '#EF4444' }}>Heart</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="metric text-[21px] text-[#F5E9D0]">{heartRate}</span>
          <span className="text-[8.5px] font-bold text-[#8B95A7]">BPM</span>
        </div>
      </Card>

      <Card className="flex-1 cursor-pointer px-2.5 py-2 tap" onClick={() => openApp('health')}>
        <div className="mb-0.5 flex items-center gap-1 text-[#38BDF8]">
          <Icon name="lungs" size={11} />
          <span className="label-xs" style={{ color: '#38BDF8' }}>SpO2</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="metric text-[21px] text-[#F5E9D0]">{spo2}</span>
          <span className="text-[8.5px] font-bold text-[#8B95A7]">%</span>
        </div>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Primary actions                                                     */
/* ------------------------------------------------------------------ */

const PrimaryActions = () => {
  const openApp = useWatchStore((s) => s.openApp)
  const lang = useWatchStore((s) => s.selectedLanguage)

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => openApp('translate')}
        className="tap flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#22C55E]/40 bg-[#22C55E]/12 py-2.5 text-[11px] font-bold tracking-[0.08em] text-[#22C55E] deva"
      >
        <Icon name="translate" size={14} strokeWidth={1.9} />
        {tr('Translate', lang).toUpperCase()}
      </button>

      <button
        type="button"
        onClick={() => openApp('sos')}
        className="tap flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#EF4444]/45 bg-[#EF4444]/14 py-2.5 text-[11px] font-bold tracking-[0.14em] text-[#EF4444]"
      >
        <Icon name="sos" size={14} strokeWidth={1.9} />
        SOS
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Home                                                                */
/* ------------------------------------------------------------------ */

export const HomeScreen = memo(() => {
  const homePage = useWatchStore((s) => s.homePage)

  return (
    <PageTransition id={`home-${homePage}`} direction={homePage === 0 ? -1 : 1}>
      {homePage === 0 ? (
        <div className="screen-scroll flex min-h-0 flex-1 flex-col gap-2 px-3 pb-1 pt-0.5">
          <JourneyCard />
          <HealthStrip />
          <PrimaryActions />
          <div className="pt-1">
            <AppGrid page={0} />
          </div>
        </div>
      ) : (
        <div className="screen-scroll flex min-h-0 flex-1 flex-col px-3 pt-2">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="label-xs px-1.5 pb-2"
          >
            All Features
          </motion.div>
          <AppGrid page={1} />
        </div>
      )}
    </PageTransition>
  )
})

HomeScreen.displayName = 'HomeScreen'
