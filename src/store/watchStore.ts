import { create } from 'zustand'
import type {
  AiSource,
  AiStatus,
  AppId,
  CameraMode,
  CameraStatus,
  LandmarkReading,
  MachineState,
  TranslateStatus,
  WatchNotification,
  WatchState,
} from '../watch/WatchState'
import { canTransition, machineForApp, HOME_PAGES } from '../watch/WatchOS'
import { dispatch } from '../watch/WatchEvents'
import type { LanguageId } from '../data/translations'
import { HOTEL } from '../data/hotel'
import { ITINERARY, JOURNAL } from '../data/itinerary'
import { byId } from '../data/destinations'
import { buildTrace } from '../simulation/HealthSimulator'
import { AI_EXCHANGES, AI_FALLBACK } from '../data/aiResponses'
import { isKnownTarget, confidenceFor } from '../simulation/CameraSimulator'
import { WEATHER_FRAMES } from '../data/weather'

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

let idCounter = 0
const nextId = (prefix: string) => `${prefix}-${(idCounter += 1)}`

/** Clock starts at the prototype screenshot time and advances with sim time. */
const BASE_MINUTES = 10 * 60 + 30

export const formatClock = (minutes: number): string => {
  const total = ((minutes % 1440) + 1440) % 1440
  const h24 = Math.floor(total / 60)
  const m = Math.floor(total % 60)
  const suffix = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/* ------------------------------------------------------------------ */
/* Actions                                                             */
/* ------------------------------------------------------------------ */

export type WatchActions = {
  /* shell */
  setBootProgress: (v: number) => void
  finishBoot: () => void
  openApp: (app: AppId) => void
  goHome: () => void
  back: () => void
  setAppPage: (page: number) => void
  setHomePage: (page: number) => void
  swipe: (direction: 'left' | 'right') => void
  transition: (to: MachineState) => boolean
  setScreenOn: (on: boolean) => void

  /* device */
  setClockMinutes: (m: number) => void
  setBattery: (v: number) => void
  setGps: (v: WatchState['gps']) => void
  setNetwork: (v: WatchState['network']) => void
  setBluetooth: (v: WatchState['bluetooth']) => void
  setBrightness: (v: number) => void
  toggleFlashlight: () => void

  /* health */
  setHealth: (patch: Partial<WatchState['health']>) => void
  setTrace: (cursor: number, bpm: number) => void

  /* navigation */
  setDestination: (id: string) => void
  startNavigation: (destinationId?: string) => void
  updateNavigation: (patch: Partial<WatchState['nav']>) => void
  completeNavigation: () => void
  stopNavigation: () => void

  /* translate */
  setTranslateStatus: (status: TranslateStatus) => void
  setPhrase: (phraseId: string) => void
  setTranslateLanguages: (from: LanguageId, to: LanguageId) => void
  swapTranslateLanguages: () => void
  setTranslateLevel: (v: number) => void

  /* sos */
  armSos: () => void
  setSosHold: (v: number) => void
  activateSos: () => void
  tickSos: (elapsed: number) => void
  cancelSos: () => void

  /* camera */
  setCameraTarget: (id: string) => void
  setCameraStatus: (status: CameraStatus) => void
  setCameraError: (message: string | null) => void
  setCameraMode: (mode: CameraMode) => void
  setLiveReading: (reading: LandmarkReading, frame: string | null) => void
  resetCamera: () => void

  /* ai guide */
  askGuide: (questionId: string) => void
  beginGuideQuestion: (question: string) => void
  resolveGuideAnswer: (answer: string, source: AiSource, error?: string | null) => void
  setAiStatus: (status: AiStatus) => void
  setAiTyped: (n: number) => void
  clearGuide: () => void

  /* capture */
  capturePhoto: (destinationId: string) => void
  setFlashing: (v: boolean) => void
  deletePhoto: (id: string) => void

  /* content */
  toggleItinerary: (id: string) => void
  toggleJournal: (id: string) => void
  pushNotification: (n: Omit<WatchNotification, 'id' | 'read' | 'timestamp'> & { timestamp?: string }) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  clearNotifications: () => void
  nextWeatherFrame: () => void

  /* safe zone */
  triggerSafeZoneExit: () => void
  returnToSafeZone: () => void

  /* settings */
  setLanguage: (lang: LanguageId) => void
  toggleSound: () => void
  toggleHaptics: () => void
  toggleNotificationsEnabled: () => void
  toggleSafeZoneEnabled: () => void

  /* presentation */
  setDemoMode: (on: boolean) => void
  setDemoStep: (index: number, label: string) => void
  setPresentationMode: (on: boolean) => void
  toggleDebug: () => void

  /* feedback */
  vibrate: (ms?: number) => void
  showToast: (text: string, tone?: 'info' | 'warn' | 'danger') => void
  clearToast: () => void

  reset: () => void
}

export type WatchStore = WatchState & WatchActions

/* ------------------------------------------------------------------ */
/* Initial state                                                       */
/* ------------------------------------------------------------------ */

const initialState = (): WatchState => ({
  currentScreen: 'boot',
  machine: 'BOOT',
  activeApp: null,
  appPage: 0,
  homePage: 0,
  navStack: [],
  screenOn: false,
  bootProgress: 0,

  battery: 85,
  charging: false,
  gps: 'searching',
  gpsStrength: 2,
  bluetooth: 'connected',
  network: 'online',
  time: formatClock(BASE_MINUTES),
  brightness: 0.9,

  health: {
    heartRate: 78,
    spo2: 98,
    stress: 'normal',
    steps: 4820,
    trace: buildTrace(0, 78),
  },

  currentLocation: 'Hawa Mahal, Jaipur',
  destinationId: 'city-palace',
  distance: 2.6,
  eta: 12,
  safeZone: 'inside',
  safeZoneAlertSeen: false,

  selectedLanguage: 'english',
  soundEnabled: true,
  hapticsEnabled: true,
  safeZoneEnabled: true,
  notificationsEnabled: true,

  notifications: [
    {
      id: 'n-seed-1',
      type: 'guide',
      title: 'Tour Guide',
      message: 'Hawa Mahal is best photographed before 10:00 — you are right on time.',
      timestamp: '10:12 AM',
      read: false,
      action: { label: 'Open Guide', app: 'aiChat' },
    },
    {
      id: 'n-seed-2',
      type: 'hotel',
      title: 'Royal Heritage Hotel',
      message: 'Check-out is 27 Aug at 11:00. Room 204 keycard is active.',
      timestamp: '09:40 AM',
      read: false,
      action: { label: 'Open Hotel', app: 'hotel' },
    },
    {
      id: 'n-seed-3',
      type: 'navigation',
      title: 'Route Ready',
      message: 'City Palace route cached for offline use — 2.6 km.',
      timestamp: '09:31 AM',
      read: true,
      action: { label: 'Navigate', app: 'navigation' },
    },
  ],
  hotel: HOTEL,
  itinerary: ITINERARY.map((i) => ({ ...i })),
  journal: JOURNAL.map((j) => ({ ...j })),

  nav: {
    status: 'idle',
    step: 0,
    instruction: 'READY',
    detail: 'Tap START to begin the route',
    maneuver: 'start',
    distance: 2.6,
    eta: 12,
    progress: 0,
    originId: 'hawa-mahal',
    destinationId: 'city-palace',
  },
  translate: {
    status: 'idle',
    from: 'english',
    to: 'hindi',
    phraseId: 'where-city-palace',
    level: 0,
  },
  sos: {
    status: 'idle',
    hold: 0,
    elapsed: 0,
    contactNotified: false,
    locationShared: false,
    responderEta: 6,
  },
  camera: {
    status: 'ready',
    targetId: 'hawa-mahal',
    confidence: 0,
    error: null,
    mode: 'demo',
    liveResult: null,
    frame: null,
  },
  ai: { status: 'idle', messages: [], typed: 0, source: 'scripted', error: null },
  cap: { photos: [], flashing: false, lastId: null },
  flashlightOn: false,
  weatherFrame: 0,

  demoMode: false,
  demoStep: -1,
  demoLabel: '',
  presentationMode: false,
  debugMode: false,

  vibrating: false,
  toast: null,
})

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

let vibrateTimer: ReturnType<typeof setTimeout> | null = null
let toastTimer: ReturnType<typeof setTimeout> | null = null

export const useWatchStore = create<WatchStore>((set, get) => ({
  ...initialState(),

  /* ---------------- shell ---------------- */

  transition: (to) => {
    const from = get().machine
    if (!canTransition(from, to)) {
      if (get().debugMode) {
        // eslint-disable-next-line no-console
        console.warn(`[WatchOS] blocked transition ${from} -> ${to}`)
      }
      return false
    }
    set({ machine: to })
    return true
  },

  setBootProgress: (v) => set({ bootProgress: Math.min(1, Math.max(0, v)) }),

  finishBoot: () => {
    set({ currentScreen: 'home', machine: 'HOME', screenOn: true, bootProgress: 1, gps: 'locked', gpsStrength: 4 })
    dispatch({ type: 'BOOT_COMPLETE' })
  },

  openApp: (app) => {
    const state = get()
    // An active emergency owns the screen until it is resolved.
    if (state.sos.status === 'active' && app !== 'sos') return
    const target = machineForApp(app)
    if (!canTransition(state.machine, target)) return

    set({
      currentScreen: 'app',
      activeApp: app,
      appPage: 0,
      machine: target,
      navStack: state.activeApp && state.activeApp !== app
        ? [...state.navStack, state.activeApp]
        : state.navStack,
    })
    get().vibrate(40)
    dispatch({ type: 'OPEN_APP', app })
  },

  goHome: () => {
    const state = get()
    if (state.sos.status === 'active') return
    if (!canTransition(state.machine, 'HOME')) return
    set({ currentScreen: 'home', activeApp: null, appPage: 0, navStack: [], machine: 'HOME' })
    get().vibrate(30)
    dispatch({ type: 'WATCH_HOME' })
  },

  back: () => {
    const state = get()
    if (state.sos.status === 'active') return
    dispatch({ type: 'BACK' })

    // Step back within an app first.
    if (state.appPage > 0) {
      set({ appPage: state.appPage - 1 })
      get().vibrate(25)
      return
    }
    // Then unwind the app stack.
    if (state.navStack.length > 0) {
      const stack = [...state.navStack]
      const previous = stack.pop() as AppId
      set({ navStack: stack, activeApp: previous, appPage: 0, machine: machineForApp(previous) })
      get().vibrate(25)
      return
    }
    get().goHome()
  },

  setAppPage: (page) => set({ appPage: Math.max(0, page) }),
  setHomePage: (page) => set({ homePage: Math.min(HOME_PAGES - 1, Math.max(0, page)) }),

  swipe: (direction) => {
    const state = get()
    dispatch({ type: direction === 'left' ? 'SWIPE_LEFT' : 'SWIPE_RIGHT' })
    if (state.currentScreen !== 'home') return
    const next = direction === 'left' ? state.homePage + 1 : state.homePage - 1
    if (next < 0 || next >= HOME_PAGES) return
    set({ homePage: next })
    get().vibrate(20)
  },

  setScreenOn: (on) => set({ screenOn: on }),

  /* ---------------- device ---------------- */

  setClockMinutes: (m) => set({ time: formatClock(BASE_MINUTES + m) }),
  setBattery: (v) => set({ battery: Math.min(100, Math.max(0, v)) }),
  setGps: (v) => set({ gps: v, gpsStrength: v === 'locked' ? 4 : v === 'searching' ? 2 : 0 }),
  setNetwork: (v) => set({ network: v }),
  setBluetooth: (v) => set({ bluetooth: v }),
  setBrightness: (v) => set({ brightness: Math.min(1, Math.max(0.2, v)) }),

  toggleFlashlight: () => {
    const on = !get().flashlightOn
    set({ flashlightOn: on })
    get().vibrate(35)
  },

  /* ---------------- health ---------------- */

  setHealth: (patch) => set((s) => ({ health: { ...s.health, ...patch } })),
  setTrace: (cursor, bpm) => set((s) => ({ health: { ...s.health, trace: buildTrace(cursor, bpm) } })),

  /* ---------------- navigation ---------------- */

  setDestination: (id) => {
    const dest = byId(id)
    set((s) => ({
      destinationId: id,
      distance: dest.distance,
      eta: Math.max(1, Math.round(dest.distance * 4.6)),
      nav: {
        ...s.nav,
        status: 'idle',
        step: 0,
        progress: 0,
        instruction: 'READY',
        detail: `Tap START to route to ${dest.name}`,
        maneuver: 'start',
        destinationId: id,
        distance: dest.distance,
        eta: Math.max(1, Math.round(dest.distance * 4.6)),
      },
    }))
  },

  startNavigation: (destinationId) => {
    const state = get()
    const id = destinationId ?? state.destinationId
    const dest = byId(id)
    if (!state.transition('NAVIGATING')) return
    set((s) => ({
      destinationId: id,
      nav: {
        ...s.nav,
        status: 'navigating',
        step: 0,
        progress: 0,
        instruction: 'START',
        detail: `Head north towards ${dest.name}`,
        maneuver: 'start',
        destinationId: id,
        distance: dest.distance,
        eta: Math.max(1, Math.round(dest.distance * 4.6)),
      },
      distance: dest.distance,
    }))
    get().vibrate(60)
    dispatch({ type: 'START_NAVIGATION', destinationId: id })
  },

  updateNavigation: (patch) =>
    set((s) => ({
      nav: { ...s.nav, ...patch },
      distance: patch.distance ?? s.distance,
      eta: patch.eta ?? s.eta,
    })),

  completeNavigation: () => {
    const state = get()
    state.transition('ARRIVED')
    const dest = byId(state.nav.destinationId)
    set((s) => ({
      nav: {
        ...s.nav,
        status: 'arrived',
        instruction: 'DESTINATION REACHED',
        detail: `You have arrived at ${dest.name}`,
        maneuver: 'arrive',
        distance: 0,
        eta: 0,
        progress: 1,
      },
      currentLocation: `${dest.name}, ${dest.city}`,
      distance: 0,
      eta: 0,
    }))
    get().vibrate(120)
    get().pushNotification({
      type: 'navigation',
      title: 'Arrived',
      message: `You have reached ${dest.name}.`,
      action: { label: 'Open Journal', app: 'journal' },
    })
    dispatch({ type: 'NAVIGATION_COMPLETE' })
  },

  stopNavigation: () => {
    set((s) => ({
      nav: { ...s.nav, status: 'idle', step: 0, progress: 0, instruction: 'READY', maneuver: 'start' },
    }))
    get().transition('APP_OPEN')
  },

  /* ---------------- translate ---------------- */

  setTranslateStatus: (status) => {
    set((s) => ({ translate: { ...s.translate, status } }))
    if (status === 'listening') get().transition('TRANSLATING')
    if (status === 'result') {
      get().transition('APP_OPEN')
      dispatch({ type: 'TRANSLATION_COMPLETE' })
    }
  },

  setPhrase: (phraseId) =>
    set((s) => ({ translate: { ...s.translate, phraseId, status: 'idle' } })),

  setTranslateLanguages: (from, to) =>
    set((s) => ({ translate: { ...s.translate, from, to } })),

  swapTranslateLanguages: () =>
    set((s) => ({ translate: { ...s.translate, from: s.translate.to, to: s.translate.from } })),

  setTranslateLevel: (v) => set((s) => ({ translate: { ...s.translate, level: v } })),

  /* ---------------- sos ---------------- */

  armSos: () => {
    if (!get().transition('SOS_ARMED')) return
    set((s) => ({ sos: { ...s.sos, status: 'arming', hold: 0 } }))
    dispatch({ type: 'SOS_HOLD_START' })
  },

  setSosHold: (v) => {
    const clamped = Math.min(1, Math.max(0, v))
    set((s) => ({ sos: { ...s.sos, hold: clamped, status: clamped > 0 ? 'arming' : s.sos.status } }))
    dispatch({ type: 'SOS_HOLD_PROGRESS', value: clamped })
  },

  activateSos: () => {
    if (!get().transition('SOS_ACTIVE')) return
    set((s) => ({
      sos: {
        ...s.sos,
        status: 'active',
        hold: 1,
        elapsed: 0,
        locationShared: true,
        contactNotified: true,
        responderEta: 6,
      },
      currentScreen: 'app',
      activeApp: 'sos',
    }))
    get().vibrate(600)
    get().pushNotification({
      type: 'emergency',
      title: 'Emergency SOS Active',
      message: 'Location shared with your emergency contact and tourist helpline 1363.',
      action: null,
    })
    dispatch({ type: 'SOS_HOLD_COMPLETE' })
  },

  tickSos: (elapsed) =>
    set((s) => ({
      sos: { ...s.sos, elapsed, responderEta: Math.max(1, 6 - Math.floor(elapsed / 20)) },
    })),

  cancelSos: () => {
    set((s) => ({
      sos: { ...s.sos, status: 'resolved', hold: 0, elapsed: 0 },
      machine: 'APP_OPEN',
    }))
    get().showToast('SOS cancelled — you are marked safe', 'info')
    dispatch({ type: 'SOS_CANCEL' })
    // Return to idle so the app can be armed again.
    setTimeout(() => set((s) => ({ sos: { ...s.sos, status: 'idle' } })), 1200)
  },

  /* ---------------- camera ---------------- */

  setCameraTarget: (id) =>
    set((s) => ({
      camera: {
        ...s.camera,
        targetId: id,
        status: 'ready',
        error: null,
        confidence: 0,
        liveResult: null,
        frame: null,
      },
    })),

  setCameraMode: (mode) =>
    set((s) => ({
      camera: { ...s.camera, mode, status: 'ready', error: null, liveResult: null, frame: null },
    })),

  setLiveReading: (reading, frame) => {
    get().transition('APP_OPEN')
    set((s) => ({
      camera: {
        ...s.camera,
        status: 'result',
        liveResult: reading,
        frame,
        confidence: reading.confidence,
        error: null,
      },
    }))
    get().vibrate(50)
    dispatch({ type: 'CAMERA_RESULT', targetId: get().camera.targetId })
  },

  setCameraStatus: (status) => {
    if (status === 'scanning') get().transition('CAMERA_SCANNING')
    if (status === 'result') get().transition('APP_OPEN')
    set((s) => ({
      camera: {
        ...s.camera,
        status,
        confidence: status === 'result' ? confidenceFor(s.camera.targetId) : s.camera.confidence,
      },
    }))
    if (status === 'result') {
      get().vibrate(50)
      dispatch({ type: 'CAMERA_RESULT', targetId: get().camera.targetId })
    }
  },

  setCameraError: (message) =>
    set((s) => ({ camera: { ...s.camera, error: message, status: message ? 'error' : 'ready' } })),

  resetCamera: () =>
    set((s) => ({
      camera: { ...s.camera, status: 'ready', confidence: 0, error: null, liveResult: null, frame: null },
    })),

  /* ---------------- ai guide ---------------- */

  /** Scripted path — used offline and as the fallback when a live call fails. */
  askGuide: (questionId) => {
    const exchange = AI_EXCHANGES.find((e) => e.id === questionId)
    const question = exchange?.question ?? 'Tell me about this place.'
    const answer = exchange?.answer ?? AI_FALLBACK
    get().transition('AI_THINKING')
    set((s) => ({
      ai: {
        status: 'thinking',
        typed: 0,
        source: 'scripted',
        error: null,
        messages: [
          ...s.ai.messages,
          { id: nextId('m'), role: 'user', text: question },
          { id: nextId('m'), role: 'guide', text: answer, source: 'scripted' },
        ],
      },
    }))
    dispatch({ type: 'ASK_GUIDE', questionId })
  },

  /**
   * Live path. Posts the question immediately with an empty guide bubble so
   * the thinking indicator shows while the model request is in flight.
   */
  beginGuideQuestion: (question) => {
    get().transition('AI_THINKING')
    set((s) => ({
      ai: {
        status: 'thinking',
        typed: 0,
        source: 'live',
        error: null,
        messages: [
          ...s.ai.messages,
          { id: nextId('m'), role: 'user', text: question },
          { id: nextId('m'), role: 'guide', text: '', source: 'live' },
        ],
      },
    }))
    dispatch({ type: 'ASK_GUIDE', questionId: question })
  },

  resolveGuideAnswer: (answer, source, error = null) =>
    set((s) => {
      const messages = [...s.ai.messages]
      // Fill in the placeholder bubble created by beginGuideQuestion.
      for (let i = messages.length - 1; i >= 0; i -= 1) {
        if (messages[i].role === 'guide') {
          messages[i] = { ...messages[i], text: answer, source }
          break
        }
      }
      return { ai: { ...s.ai, messages, status: 'typing', typed: 0, source, error } }
    }),

  setAiStatus: (status) => {
    set((s) => ({ ai: { ...s.ai, status } }))
    if (status === 'done') get().transition('APP_OPEN')
  },

  setAiTyped: (n) => set((s) => ({ ai: { ...s.ai, typed: n } })),

  clearGuide: () => set({ ai: { status: 'idle', messages: [], typed: 0, source: 'scripted', error: null } }),

  /* ---------------- capture ---------------- */

  capturePhoto: (destinationId) => {
    const id = nextId('photo')
    set((s) => ({
      cap: {
        flashing: true,
        lastId: id,
        photos: [{ id, destinationId, time: s.time }, ...s.cap.photos].slice(0, 12),
      },
    }))
    get().vibrate(70)
    setTimeout(() => set((s) => ({ cap: { ...s.cap, flashing: false } })), 220)
  },

  setFlashing: (v) => set((s) => ({ cap: { ...s.cap, flashing: v } })),

  deletePhoto: (id) =>
    set((s) => ({
      cap: {
        ...s.cap,
        photos: s.cap.photos.filter((p) => p.id !== id),
        lastId: s.cap.lastId === id ? null : s.cap.lastId,
      },
    })),

  /* ---------------- content ---------------- */

  toggleItinerary: (id) => {
    set((s) => ({
      itinerary: s.itinerary.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
    }))
    get().vibrate(35)
  },

  toggleJournal: (id) => {
    set((s) => ({
      journal: s.journal.map((j) => (j.id === id ? { ...j, visited: !j.visited } : j)),
    }))
    get().vibrate(35)
  },

  pushNotification: (n) => {
    if (!get().notificationsEnabled) return
    const notification: WatchNotification = {
      id: nextId('n'),
      read: false,
      timestamp: n.timestamp ?? get().time,
      type: n.type,
      title: n.title,
      message: n.message,
      action: n.action,
    }
    set((s) => ({ notifications: [notification, ...s.notifications].slice(0, 20) }))
    dispatch({ type: 'NOTIFICATION_RECEIVED', id: notification.id })
  },

  markNotificationRead: (id) =>
    set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),

  markAllNotificationsRead: () =>
    set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

  clearNotifications: () => set({ notifications: [] }),

  nextWeatherFrame: () =>
    set((s) => ({ weatherFrame: (s.weatherFrame + 1) % WEATHER_FRAMES.length })),

  /* ---------------- safe zone ---------------- */

  triggerSafeZoneExit: () => {
    const state = get()
    if (!state.safeZoneEnabled || state.safeZone === 'outside') return
    if (!state.transition('SAFE_ZONE_ALERT')) return
    set({ safeZone: 'outside', safeZoneAlertSeen: false })
    get().vibrate(400)
    get().pushNotification({
      type: 'safeZone',
      title: 'Safe Zone Exit',
      message: 'You have left the Jaipur heritage safe zone. Tap to return.',
      action: { label: 'Return', app: 'navigation' },
    })
    dispatch({ type: 'SAFE_ZONE_EXIT' })
  },

  returnToSafeZone: () => {
    set({ safeZone: 'inside', safeZoneAlertSeen: true })
    get().transition('HOME')
    get().showToast('Back inside the safe zone', 'info')
    dispatch({ type: 'SAFE_ZONE_RETURN' })
  },

  /* ---------------- settings ---------------- */

  setLanguage: (lang) => {
    set({ selectedLanguage: lang })
    get().vibrate(30)
  },
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  toggleHaptics: () => set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),
  toggleNotificationsEnabled: () => set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
  toggleSafeZoneEnabled: () => set((s) => ({ safeZoneEnabled: !s.safeZoneEnabled })),

  /* ---------------- presentation ---------------- */

  setDemoMode: (on) => set({ demoMode: on, demoStep: on ? 0 : -1, demoLabel: on ? 'Starting' : '' }),
  setDemoStep: (index, label) => set({ demoStep: index, demoLabel: label }),
  setPresentationMode: (on) => set({ presentationMode: on }),
  toggleDebug: () => set((s) => ({ debugMode: !s.debugMode })),

  /* ---------------- feedback ---------------- */

  vibrate: (ms = 45) => {
    if (!get().hapticsEnabled) return
    set({ vibrating: true })
    if (vibrateTimer) clearTimeout(vibrateTimer)
    vibrateTimer = setTimeout(() => set({ vibrating: false }), ms)
  },

  showToast: (text, tone = 'info') => {
    set({ toast: { id: nextId('t'), text, tone } })
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => set({ toast: null }), 2600)
  },

  clearToast: () => set({ toast: null }),

  reset: () => {
    if (vibrateTimer) clearTimeout(vibrateTimer)
    if (toastTimer) clearTimeout(toastTimer)
    set({ ...initialState() })
  },
}))

/* ------------------------------------------------------------------ */
/* Selectors                                                           */
/* ------------------------------------------------------------------ */

export const selectUnreadCount = (s: WatchStore) => s.notifications.filter((n) => !n.read).length
export const selectDestination = (s: WatchStore) => byId(s.destinationId)
export const selectJournalProgress = (s: WatchStore) => ({
  visited: s.journal.filter((j) => j.visited).length,
  total: s.journal.length,
})
export const selectItineraryProgress = (s: WatchStore) => ({
  done: s.itinerary.filter((i) => i.completed).length,
  total: s.itinerary.length,
})
export const selectCameraKnown = (s: WatchStore) => isKnownTarget(s.camera.targetId)
