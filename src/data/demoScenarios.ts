import type { AppId } from '../watch/WatchState'
import type { CameraPreset } from '../store/sceneStore'

/**
 * The one-button WRO run (spec §36). Ten steps, roughly 82 seconds, which
 * leaves head-room inside the 90-second target while a judge is watching.
 */
export type DemoStep = {
  id: string
  /** shown in the presentation caption strip */
  title: string
  caption: string
  duration: number
  app: AppId | null
  camera: CameraPreset
  /** semantic action the controller performs on entering the step */
  action:
    | 'boot'
    | 'home'
    | 'startNavigation'
    | 'askGuide'
    | 'translate'
    | 'health'
    | 'safeZone'
    | 'sos'
    | 'camera'
    | 'finish'
}

export const DEMO_SEQUENCE: DemoStep[] = [
  {
    id: 'boot',
    title: 'Boot',
    caption: 'Safar Saathi powers on and acquires GPS.',
    duration: 4000,
    app: null,
    camera: 'cinematic',
    action: 'boot',
  },
  {
    id: 'home',
    title: 'Home',
    caption: 'Live journey card, health telemetry and twenty on-device apps.',
    duration: 5000,
    app: null,
    camera: 'screen',
    action: 'home',
  },
  {
    id: 'navigation',
    title: 'Smart Navigation',
    caption: 'Hawa Mahal to City Palace, turn by turn, working offline.',
    duration: 14000,
    app: 'navigation',
    camera: 'screen',
    action: 'startNavigation',
  },
  {
    id: 'ai-guide',
    title: 'Safar AI Guide',
    caption: 'The watch explains the monument the tourist is standing in front of.',
    duration: 9000,
    app: 'aiChat',
    camera: 'screen',
    action: 'askGuide',
  },
  {
    id: 'translate',
    title: 'AI Translate',
    caption: 'English to Rajasthani, entirely on device.',
    duration: 9000,
    app: 'translate',
    camera: 'screen',
    action: 'translate',
  },
  {
    id: 'health',
    title: 'Health',
    caption: 'Heart rate, SpO2 and stress, continuously monitored.',
    duration: 7000,
    app: 'health',
    camera: 'detail',
    action: 'health',
  },
  {
    id: 'safe-zone',
    title: 'Safe Zone',
    caption: 'The tourist leaves the heritage geofence and the watch reacts.',
    duration: 8000,
    app: null,
    camera: 'screen',
    action: 'safeZone',
  },
  {
    id: 'sos',
    title: 'Emergency SOS',
    caption: 'A deliberate two-second hold shares location with responders.',
    duration: 12000,
    app: 'sos',
    camera: 'hardware',
    action: 'sos',
  },
  {
    id: 'ai-camera',
    title: 'AI Camera',
    caption: 'Point the watch at a monument and it names it.',
    duration: 10000,
    app: 'aiCamera',
    camera: 'screen',
    action: 'camera',
  },
  {
    id: 'finish',
    title: 'Journey Complete',
    caption: 'Back to home. One device, one tourist, safe end to end.',
    duration: 5000,
    app: null,
    camera: 'cinematic',
    action: 'finish',
  },
]

export const DEMO_TOTAL_MS = DEMO_SEQUENCE.reduce((sum, s) => sum + s.duration, 0)
