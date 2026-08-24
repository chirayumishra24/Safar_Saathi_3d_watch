import type { LanguageId } from '../data/translations'
import type { Hotel } from '../data/hotel'
import type { ItineraryItem, JournalEntry } from '../data/itinerary'

/* ------------------------------------------------------------------ */
/* Identifiers                                                         */
/* ------------------------------------------------------------------ */

export type AppId =
  | 'navigation'
  | 'translate'
  | 'health'
  | 'sos'
  | 'aiCamera'
  | 'aiChat'
  | 'attractions'
  | 'offlineMaps'
  | 'hotel'
  | 'itinerary'
  | 'journal'
  | 'currency'
  | 'weather'
  | 'capture'
  | 'notifications'
  | 'flashlight'
  | 'profile'
  | 'settings'
  | 'ride'
  | 'storage'
  | 'about'

export type ScreenId = 'boot' | 'home' | 'app'

/**
 * Lightweight state machine (spec §34). Transitions are validated so that,
 * for example, an SOS activation cannot be silently overwritten by a swipe.
 */
export type MachineState =
  | 'BOOT'
  | 'HOME'
  | 'APP_OPEN'
  | 'NAVIGATING'
  | 'ARRIVED'
  | 'TRANSLATING'
  | 'AI_THINKING'
  | 'CAMERA_SCANNING'
  | 'SOS_ARMED'
  | 'SOS_ACTIVE'
  | 'SAFE_ZONE_ALERT'

export type GpsState = 'locked' | 'searching' | 'disabled'
export type BluetoothState = 'connected' | 'disconnected'
export type NetworkState = 'online' | 'offline'
export type StressState = 'normal' | 'elevated'
export type SafeZoneState = 'inside' | 'outside'

/**
 * Honesty labels required by spec §53.
 * 'LIVE AI' means a real hosted model answered — not the team's prototype
 * hardware, and not a canned script, so it needs its own label.
 */
export type Provenance = 'LIVE PROTOTYPE' | 'LIVE AI' | 'SIMULATED' | 'DEMO DATA' | 'FUTURE'

/* ------------------------------------------------------------------ */
/* Sub-domain slices                                                   */
/* ------------------------------------------------------------------ */

export type NotificationType =
  | 'safeZone'
  | 'hotel'
  | 'navigation'
  | 'battery'
  | 'emergency'
  | 'guide'

export type WatchNotification = {
  id: string
  type: NotificationType
  title: string
  message: string
  timestamp: string
  read: boolean
  action: { label: string; app: AppId } | null
}

export type NavStatus = 'idle' | 'navigating' | 'arrived'

export type NavigationSlice = {
  status: NavStatus
  /** index into the deterministic instruction table */
  step: number
  instruction: string
  detail: string
  maneuver: 'start' | 'straight' | 'left' | 'right' | 'arrive'
  distance: number
  eta: number
  /** 0..1 along the route polyline */
  progress: number
  originId: string
  destinationId: string
}

export type TranslateStatus = 'idle' | 'listening' | 'processing' | 'translating' | 'result'

export type TranslateSlice = {
  status: TranslateStatus
  from: LanguageId
  to: LanguageId
  phraseId: string
  /** rises 0..1 while listening, drives the waveform */
  level: number
}

export type SosStatus = 'idle' | 'arming' | 'active' | 'resolved'

export type SosSlice = {
  status: SosStatus
  /** 0..1 hold progress */
  hold: number
  /** seconds since activation */
  elapsed: number
  contactNotified: boolean
  locationShared: boolean
  responderEta: number
}

export type CameraStatus = 'ready' | 'scanning' | 'identifying' | 'result' | 'error'

/** What the camera app is actually looking at. */
export type CameraMode = 'demo' | 'live'

/** A landmark reading, from the demo library or from the vision model. */
export type LandmarkReading = {
  name: string
  description: string
  confidence: number
}

export type CameraSlice = {
  status: CameraStatus
  targetId: string
  confidence: number
  error: string | null
  /** 'live' once the device camera is streaming real frames */
  mode: CameraMode
  /** result returned by the vision model for a captured frame */
  liveResult: LandmarkReading | null
  /** the captured JPEG data URL, kept so the result card can show it */
  frame: string | null
}

export type AiStatus = 'idle' | 'thinking' | 'typing' | 'done'

/** Whether an answer came from the hosted model or the offline script. */
export type AiSource = 'scripted' | 'live'

export type AiMessage = {
  id: string
  role: 'user' | 'guide'
  text: string
  source?: AiSource
}

export type AiSlice = {
  status: AiStatus
  messages: AiMessage[]
  /** characters of the last guide message revealed so far */
  typed: number
  /** provenance of the most recent answer, surfaced as a badge */
  source: AiSource
  /** set when a live call failed and the scripted answer was used instead */
  error: string | null
}

export type CapturedPhoto = { id: string; destinationId: string; time: string }

export type CaptureSlice = {
  photos: CapturedPhoto[]
  flashing: boolean
  lastId: string | null
}

export type HealthSlice = {
  heartRate: number
  spo2: number
  stress: StressState
  steps: number
  /** rolling ECG sample window, newest last */
  trace: number[]
}

/* ------------------------------------------------------------------ */
/* Root state                                                          */
/* ------------------------------------------------------------------ */

export type WatchState = {
  /* shell */
  currentScreen: ScreenId
  machine: MachineState
  activeApp: AppId | null
  appPage: number
  homePage: number
  navStack: AppId[]
  screenOn: boolean
  bootProgress: number

  /* device telemetry */
  battery: number
  charging: boolean
  gps: GpsState
  gpsStrength: number
  bluetooth: BluetoothState
  network: NetworkState
  time: string
  brightness: number

  /* health */
  health: HealthSlice

  /* journey */
  currentLocation: string
  destinationId: string
  distance: number
  eta: number
  safeZone: SafeZoneState
  safeZoneAlertSeen: boolean

  /* preferences */
  selectedLanguage: LanguageId
  soundEnabled: boolean
  hapticsEnabled: boolean
  safeZoneEnabled: boolean
  notificationsEnabled: boolean

  /* content */
  notifications: WatchNotification[]
  hotel: Hotel
  itinerary: ItineraryItem[]
  journal: JournalEntry[]

  /* app slices */
  nav: NavigationSlice
  translate: TranslateSlice
  sos: SosSlice
  camera: CameraSlice
  ai: AiSlice
  cap: CaptureSlice
  flashlightOn: boolean
  weatherFrame: number

  /* presentation */
  demoMode: boolean
  demoStep: number
  demoLabel: string
  presentationMode: boolean
  debugMode: boolean

  /* transient UI feedback */
  vibrating: boolean
  toast: { id: string; text: string; tone: 'info' | 'warn' | 'danger' } | null
}
