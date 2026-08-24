import { useState } from 'react'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, Toggle } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { LANGUAGES } from '../../data/translations'
import { DemoController } from '../../simulation/DemoController'
import { getGroqKey, setGroqKey } from '../../services/groq'

/**
 * Lets the team paste a Groq key at demo time without a rebuild. The key is
 * kept in this browser only. For anything hosted publicly, put a server-side
 * proxy in front of Groq instead of shipping a key to the client.
 */
const AiServiceRow = () => {
  const showToast = useWatchStore((s) => s.showToast)
  const [value, setValue] = useState('')
  const [saved, setSaved] = useState(() => getGroqKey().length > 0)

  const save = () => {
    const key = value.trim()
    setGroqKey(key)
    setSaved(key.length > 0)
    setValue('')
    showToast(key ? 'AI key saved on this device' : 'AI key cleared', 'info')
  }

  return (
    <Card className="px-3 py-2.5">
      <div className="mb-1.5 flex items-center gap-2">
        <span className="text-[#8B5CF6]">
          <Icon name="sparkle" size={15} />
        </span>
        <span className="flex-1 text-[11.5px] font-semibold text-[#F5E9D0]">AI Service</span>
        <span
          className="text-[8.5px] font-bold tracking-[0.1em]"
          style={{ color: saved ? '#22C55E' : '#8B95A7' }}
        >
          {saved ? 'CONNECTED' : 'OFFLINE'}
        </span>
      </div>

      <p className="mb-1.5 text-[9px] leading-relaxed text-[#8B95A7]">
        With a Groq key, the AI guide and AI camera call a live model. Without one they answer from
        the on-device script.
      </p>

      <div className="flex items-center gap-1.5">
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={saved ? 'Key stored — paste to replace' : 'Paste Groq API key'}
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1.5 text-[10px] text-[#F5E9D0] outline-none placeholder:text-[#8B95A7]/70 focus:border-[#8B5CF6]/60"
        />
        <button
          type="button"
          onClick={save}
          className="tap shrink-0 rounded-lg bg-[#8B5CF6]/18 px-2.5 py-1.5 text-[9.5px] font-bold text-[#8B5CF6]"
        >
          {value.trim() ? 'SAVE' : 'CLEAR'}
        </button>
      </div>
    </Card>
  )
}

const Row = ({
  icon,
  label,
  children,
  accent = '#8B95A7',
}: {
  icon: Parameters<typeof Icon>[0]['name']
  label: string
  children: React.ReactNode
  accent?: string
}) => (
  <Card className="flex items-center gap-2.5 px-3 py-2">
    <span style={{ color: accent }}>
      <Icon name={icon} size={15} />
    </span>
    <span className="flex-1 text-[11.5px] font-semibold text-[#F5E9D0]">{label}</span>
    {children}
  </Card>
)

export const SettingsApp = () => {
  const language = useWatchStore((s) => s.selectedLanguage)
  const setLanguage = useWatchStore((s) => s.setLanguage)
  const soundEnabled = useWatchStore((s) => s.soundEnabled)
  const toggleSound = useWatchStore((s) => s.toggleSound)
  const hapticsEnabled = useWatchStore((s) => s.hapticsEnabled)
  const toggleHaptics = useWatchStore((s) => s.toggleHaptics)
  const notificationsEnabled = useWatchStore((s) => s.notificationsEnabled)
  const toggleNotifications = useWatchStore((s) => s.toggleNotificationsEnabled)
  const safeZoneEnabled = useWatchStore((s) => s.safeZoneEnabled)
  const toggleSafeZone = useWatchStore((s) => s.toggleSafeZoneEnabled)
  const brightness = useWatchStore((s) => s.brightness)
  const setBrightness = useWatchStore((s) => s.setBrightness)
  const demoMode = useWatchStore((s) => s.demoMode)
  const openApp = useWatchStore((s) => s.openApp)

  return (
    <AppShell title="Settings" accent="#94A3B8" provenance="SIMULATED">
      <div className="label-xs px-1">Language</div>
      <div className="flex gap-1.5">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            onClick={() => setLanguage(l.id)}
            className="tap flex-1 rounded-xl border px-1 py-2 text-center"
            style={{
              borderColor: language === l.id ? '#22C55E66' : 'rgba(255,255,255,0.08)',
              background: language === l.id ? 'rgba(34,197,94,0.12)' : 'rgba(255,255,255,0.025)',
            }}
          >
            <div
              className="text-[8px] font-bold tracking-[0.14em]"
              style={{ color: language === l.id ? '#22C55E' : '#8B95A7' }}
            >
              {l.code}
            </div>
            <div className="deva mt-0.5 truncate text-[10px] font-semibold text-[#F5E9D0]">{l.native}</div>
          </button>
        ))}
      </div>

      <Row icon="sun" label="Brightness" accent="#D39A4A">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBrightness(brightness - 0.15)}
            aria-label="Lower brightness"
            className="tap flex h-6 w-6 items-center justify-center rounded-full bg-white/7 text-[#F5E9D0]"
          >
            <Icon name="minus" size={11} strokeWidth={2.4} />
          </button>
          <span className="metric w-8 text-center text-[11px] text-[#F5E9D0]">
            {Math.round(brightness * 100)}
          </span>
          <button
            type="button"
            onClick={() => setBrightness(brightness + 0.15)}
            aria-label="Raise brightness"
            className="tap flex h-6 w-6 items-center justify-center rounded-full bg-white/7 text-[#F5E9D0]"
          >
            <Icon name="plus" size={11} strokeWidth={2.4} />
          </button>
        </div>
      </Row>

      <Row icon="bell" label="Notifications" accent="#EF4444">
        <Toggle on={notificationsEnabled} onChange={toggleNotifications} />
      </Row>

      <Row icon="shield" label="Safe Zone" accent="#22C55E">
        <Toggle on={safeZoneEnabled} onChange={toggleSafeZone} />
      </Row>

      <Row icon="mic" label="Sound" accent="#38BDF8">
        <Toggle on={soundEnabled} onChange={toggleSound} color="#38BDF8" />
      </Row>

      <Row icon="disc" label="Haptics" accent="#8B5CF6">
        <Toggle on={hapticsEnabled} onChange={toggleHaptics} color="#8B5CF6" />
      </Row>

      <Row icon="play" label="Demo Mode" accent="#D39A4A">
        <Toggle on={demoMode} onChange={() => DemoController.toggle()} color="#D39A4A" />
      </Row>

      <AiServiceRow />

      <Card
        className="flex items-center gap-2.5 px-3 py-2 tap cursor-pointer"
        onClick={() => openApp('about')}
      >
        <span className="text-[#C85A32]">
          <Icon name="info" size={15} />
        </span>
        <span className="flex-1 text-[11.5px] font-semibold text-[#F5E9D0]">About Safar Saathi</span>
        <Icon name="chevron-right" size={12} className="text-[#4B5565]" strokeWidth={2.2} />
      </Card>

      <div className="pb-1 pt-0.5 text-center text-[8.5px] text-[#8B95A7]">
        Safar Saathi OS 1.0 · WRO demonstration build
      </div>
    </AppShell>
  )
}
