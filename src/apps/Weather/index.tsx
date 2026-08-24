import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon, type IconName } from '../../ui/Icon'
import { Card } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { WEATHER_FRAMES, FORECAST } from '../../data/weather'

const ICON: Record<string, IconName> = { sun: 'sun', cloud: 'cloud', haze: 'haze' }
const TINT: Record<string, string> = { sun: '#D39A4A', cloud: '#8B95A7', haze: '#C8A87A' }

export const WeatherApp = () => {
  const frameIndex = useWatchStore((s) => s.weatherFrame)
  const frame = WEATHER_FRAMES[frameIndex]
  const tint = TINT[frame.icon]

  return (
    <AppShell title="Weather Update" accent="#38BDF8" provenance="DEMO DATA">
      <Card className="relative overflow-hidden px-3 py-3">
        <motion.div
          className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full"
          style={{ background: `radial-gradient(circle, ${tint}33, transparent 68%)` }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="relative flex items-start justify-between">
          <div>
            <div className="label-xs">{frame.city}</div>
            <div className="flex items-start">
              <motion.span
                key={frame.temperature}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="metric text-[46px] text-[#F5E9D0]"
              >
                {frame.temperature}
              </motion.span>
              <span className="mt-1.5 text-[18px] font-bold text-[#8B95A7]">°C</span>
            </div>
            <div className="text-[12px] font-semibold" style={{ color: tint }}>
              {frame.condition}
            </div>
            <div className="mt-0.5 text-[9px] text-[#8B95A7]">Feels like {frame.feelsLike}°C</div>
          </div>

          <motion.span
            style={{ color: tint }}
            animate={{ rotate: frame.icon === 'sun' ? [0, 360] : 0 }}
            transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
          >
            <Icon name={ICON[frame.icon]} size={44} strokeWidth={1.4} />
          </motion.span>
        </div>
      </Card>

      <div className="flex gap-2">
        <Card className="flex-1 px-2.5 py-2">
          <div className="mb-0.5 flex items-center gap-1 text-[#38BDF8]">
            <Icon name="droplet" size={11} />
            <span className="label-xs" style={{ color: '#38BDF8' }}>Humidity</span>
          </div>
          <div className="metric text-[19px] text-[#F5E9D0]">{frame.humidity}%</div>
        </Card>
        <Card className="flex-1 px-2.5 py-2">
          <div className="mb-0.5 flex items-center gap-1 text-[#8B95A7]">
            <Icon name="wind" size={11} />
            <span className="label-xs">Wind</span>
          </div>
          <div className="metric text-[19px] text-[#F5E9D0]">
            {frame.wind}
            <span className="ml-1 text-[9px] font-bold text-[#8B95A7]">km/h</span>
          </div>
        </Card>
      </div>

      <Card className="flex items-center justify-between px-3 py-2">
        <span className="label-xs">UV Index</span>
        <span className="text-[11px] font-bold text-[#D39A4A]">{frame.uv}</span>
      </Card>

      <div className="label-xs px-1 pt-0.5">Forecast</div>
      <div className="flex gap-1.5 pb-1">
        {FORECAST.map((f) => (
          <Card key={f.day} className="flex flex-1 flex-col items-center gap-1 px-1 py-2">
            <span className="text-[9px] font-bold tracking-wider text-[#8B95A7]">{f.day}</span>
            <span style={{ color: TINT[f.icon] }}>
              <Icon name={ICON[f.icon]} size={16} strokeWidth={1.6} />
            </span>
            <span className="metric text-[11px] text-[#F5E9D0]">{f.high}°</span>
            <span className="metric text-[9px] text-[#8B95A7]">{f.low}°</span>
          </Card>
        ))}
      </div>
    </AppShell>
  )
}
