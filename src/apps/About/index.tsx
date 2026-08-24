import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Badge, Card } from '../../ui/primitives'

/**
 * About (spec §50, §53). This screen is where the simulator states plainly
 * what is real prototype hardware and what the browser is standing in for.
 */

const STACK = [
  'Website',
  'Mobile Application',
  'Bluetooth / BLE',
  'Smartwatch',
  'Raspberry Pi 5',
  'GPS · Health · SOS · Mic · Vibration',
  'Firebase / Firestore',
]

const HONESTY = [
  { kind: 'LIVE PROTOTYPE' as const, text: 'Hardware controls, vibration and torch behaviour mirror the physical build.' },
  { kind: 'LIVE AI' as const, text: 'With an AI key configured, the guide answers and the camera identifies what it actually sees through this device camera.' },
  { kind: 'SIMULATED' as const, text: 'Navigation, translation and SOS run as scripted browser demos. So does the camera when no AI key is set.' },
  { kind: 'DEMO DATA' as const, text: 'Heart rate, SpO2, weather and GPS values are generated locally, not sensed.' },
  { kind: 'FUTURE' as const, text: 'Ride booking and hotel integrations are planned, not yet implemented.' },
]

export const AboutApp = () => (
  <AppShell title="About Safar Saathi" accent="#C85A32" provenance="LIVE PROTOTYPE">
    <Card className="px-3 py-3 text-center" accent="#D39A4A">
      <div className="font-display text-[22px] font-semibold leading-tight text-[#D39A4A]">
        Safar Saathi
      </div>
      <div className="mt-0.5 text-[9px] font-bold tracking-[0.2em] text-[#8B95A7]">
        AI-POWERED TOURIST ASSISTANT
      </div>
      <p className="mt-2 text-[10px] leading-relaxed text-[#B9C2D0]">
        A wearable that keeps a traveller oriented, understood and safe — navigation, an on-device guide,
        live translation, health monitoring and a one-hold emergency call, all without needing a phone
        in hand.
      </p>
    </Card>

    <div className="label-xs px-1 pt-0.5">System architecture</div>
    <Card className="px-3 py-2.5">
      {STACK.map((layer, i) => (
        <div key={layer} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: i === 3 ? '#D39A4A' : 'rgba(245,233,208,0.35)' }}
            />
            {i < STACK.length - 1 && <span className="h-3 w-px bg-white/12" />}
          </div>
          <span
            className="py-[1px] text-[10px]"
            style={{ color: i === 3 ? '#D39A4A' : '#B9C2D0', fontWeight: i === 3 ? 700 : 500 }}
          >
            {layer}
            {i === 3 && <span className="ml-1.5 text-[8px] text-[#8B95A7]">← you are here</span>}
          </span>
        </div>
      ))}
    </Card>

    <div className="label-xs px-1 pt-0.5">What is real, what is shown</div>
    <div className="flex flex-col gap-1.5 pb-1">
      {HONESTY.map((h) => (
        <Card key={h.kind} className="px-3 py-2">
          <Badge kind={h.kind} />
          <p className="mt-1 text-[9.5px] leading-relaxed text-[#8B95A7]">{h.text}</p>
        </Card>
      ))}
    </div>

    <Card className="flex items-start gap-2 px-3 py-2">
      <span className="mt-[1px] text-[#8B95A7]">
        <Icon name="info" size={12} />
      </span>
      <p className="text-[9px] leading-relaxed text-[#8B95A7]">
        This browser experience is a digital twin of the smartwatch layer. It is not connected to the
        Raspberry Pi 5, its sensors, or any network service.
      </p>
    </Card>

    <div className="pb-1 text-center text-[8.5px] text-[#8B95A7]">
      Safar Saathi OS 1.0 · WRO demonstration build
    </div>
  </AppShell>
)
