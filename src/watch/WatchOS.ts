import type { AppId, MachineState } from './WatchState'

/**
 * Transition table for the watch state machine (spec §34).
 * A transition that is not listed is rejected and logged in debug mode,
 * which is what stops e.g. a stray swipe from cancelling an active SOS.
 */
const TRANSITIONS: Record<MachineState, MachineState[]> = {
  BOOT: ['HOME'],
  HOME: ['APP_OPEN', 'SOS_ARMED', 'SAFE_ZONE_ALERT', 'HOME'],
  APP_OPEN: [
    'HOME',
    'APP_OPEN',
    'NAVIGATING',
    'TRANSLATING',
    'AI_THINKING',
    'CAMERA_SCANNING',
    'SOS_ARMED',
    'SAFE_ZONE_ALERT',
  ],
  NAVIGATING: ['ARRIVED', 'APP_OPEN', 'HOME', 'SOS_ARMED', 'SAFE_ZONE_ALERT'],
  ARRIVED: ['APP_OPEN', 'HOME', 'NAVIGATING', 'SOS_ARMED'],
  TRANSLATING: ['APP_OPEN', 'HOME', 'SOS_ARMED'],
  AI_THINKING: ['APP_OPEN', 'HOME', 'SOS_ARMED'],
  CAMERA_SCANNING: ['APP_OPEN', 'HOME', 'SOS_ARMED'],
  SOS_ARMED: ['SOS_ACTIVE', 'APP_OPEN', 'HOME'],
  // An active emergency may only be left deliberately, via cancel / resolve.
  SOS_ACTIVE: ['HOME', 'APP_OPEN'],
  SAFE_ZONE_ALERT: ['HOME', 'APP_OPEN', 'NAVIGATING', 'SOS_ARMED'],
}

export const canTransition = (from: MachineState, to: MachineState): boolean =>
  from === to || TRANSITIONS[from].includes(to)

/** Machine state an app maps to when it is opened from the grid. */
export const machineForApp = (app: AppId): MachineState =>
  app === 'sos' ? 'SOS_ARMED' : 'APP_OPEN'

/* ------------------------------------------------------------------ */
/* App registry — one source of truth for labels, icons and accents    */
/* ------------------------------------------------------------------ */

export type AppMeta = {
  id: AppId
  label: string
  /** short label used under the grid icon */
  short: string
  icon: string
  accent: string
  /** home grid page it appears on; -1 = reachable only from other apps */
  page: number
}

export const APPS: AppMeta[] = [
  { id: 'navigation',    label: 'Smart Navigation',       short: 'Navigation',   icon: 'navigation', accent: '#38BDF8', page: 0 },
  { id: 'itinerary',     label: 'Todays Plan',            short: 'Todays Plan',  icon: 'calendar',   accent: '#D39A4A', page: 0 },
  { id: 'aiCamera',      label: 'AI Camera',              short: 'AI Camera',    icon: 'camera',     accent: '#8B5CF6', page: 0 },
  { id: 'aiChat',        label: 'AI Chatbot',             short: 'AI Chatbot',   icon: 'chat',       accent: '#8B5CF6', page: 0 },
  { id: 'health',        label: 'Health',                 short: 'Health',       icon: 'heart',      accent: '#EF4444', page: 0 },
  { id: 'profile',       label: 'Profile',                short: 'Profile',      icon: 'user',       accent: '#F5E9D0', page: 0 },
  { id: 'hotel',         label: 'My Hotel',               short: 'My Hotel',     icon: 'bed',        accent: '#D39A4A', page: 0 },
  { id: 'ride',          label: 'Book a Ride',            short: 'Book a Ride',  icon: 'car',        accent: '#22C55E', page: 0 },
  { id: 'attractions',   label: 'My Tour Guide',          short: 'Tour Guide',   icon: 'landmark',   accent: '#C85A32', page: 0 },
  { id: 'settings',      label: 'Settings',               short: 'Settings',     icon: 'gear',       accent: '#94A3B8', page: 0 },

  { id: 'translate',     label: 'AI Translate',           short: 'AI Translate', icon: 'translate',  accent: '#22C55E', page: 1 },
  { id: 'offlineMaps',   label: 'Offline Maps',           short: 'Offline Maps', icon: 'map',        accent: '#38BDF8', page: 1 },
  { id: 'journal',       label: 'Travel Journal',         short: 'Journal',      icon: 'book',       accent: '#D39A4A', page: 1 },
  { id: 'currency',      label: 'Currency Converter',     short: 'Currency',     icon: 'coins',      accent: '#D39A4A', page: 1 },
  { id: 'weather',       label: 'Weather Update',         short: 'Weather',      icon: 'sun',        accent: '#38BDF8', page: 1 },
  { id: 'capture',       label: 'Capture & Share',        short: 'Capture',      icon: 'shutter',    accent: '#8B5CF6', page: 1 },
  { id: 'notifications', label: 'Alerts & Notifications', short: 'Alerts',       icon: 'bell',       accent: '#EF4444', page: 1 },
  { id: 'storage',       label: 'Storage Manager',        short: 'Storage',      icon: 'disc',       accent: '#94A3B8', page: 1 },
  { id: 'flashlight',    label: 'Flashlight',             short: 'Flashlight',   icon: 'torch',      accent: '#F5E9D0', page: 1 },
  { id: 'about',         label: 'About Safar Saathi',     short: 'About',        icon: 'info',       accent: '#C85A32', page: 1 },

  { id: 'sos',           label: 'Emergency SOS',          short: 'SOS',          icon: 'sos',        accent: '#EF4444', page: -1 },
]

export const appMeta = (id: AppId): AppMeta => APPS.find((a) => a.id === id) ?? APPS[0]

export const HOME_PAGES = 2
