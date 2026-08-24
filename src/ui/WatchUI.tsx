import { Suspense, lazy, useCallback, useMemo, type ComponentType } from 'react'
import { AnimatePresence } from 'framer-motion'
import { StatusBar } from './StatusBar'
import { BottomIndicator } from './BottomIndicator'
import { ScreenTransition } from './TransitionManager'
import { BootSequence } from './BootSequence'
import { SafeZoneAlert } from './SafeZoneAlert'
import { Toast } from './Modal'
import { EmptyState } from './primitives'
import { useWatchStore } from '../store/watchStore'
import { useSwipe } from '../watch/WatchGestures'
import { wakeScreen } from '../watch/WatchActions'
import { isImmersive } from '../watch/WatchNavigation'
import type { AppId } from '../watch/WatchState'

import { HomeScreen } from '../apps/Home'
import { NavigationApp } from '../apps/Navigation'
import { SosApp } from '../apps/SOS'
import { FlashlightApp } from '../apps/Flashlight'

/* Heavier apps load on demand so the first paint stays quick. */
const TranslationApp = lazy(() => import('../apps/Translation').then((m) => ({ default: m.TranslationApp })))
const HealthApp = lazy(() => import('../apps/Health').then((m) => ({ default: m.HealthApp })))
const AICameraApp = lazy(() => import('../apps/AICamera').then((m) => ({ default: m.AICameraApp })))
const AIChatApp = lazy(() => import('../apps/AIChat').then((m) => ({ default: m.AIChatApp })))
const AttractionsApp = lazy(() => import('../apps/Attractions').then((m) => ({ default: m.AttractionsApp })))
const OfflineMapsApp = lazy(() => import('../apps/OfflineMaps').then((m) => ({ default: m.OfflineMapsApp })))
const HotelApp = lazy(() => import('../apps/Hotel').then((m) => ({ default: m.HotelApp })))
const ItineraryApp = lazy(() => import('../apps/Itinerary').then((m) => ({ default: m.ItineraryApp })))
const JournalApp = lazy(() => import('../apps/Journal').then((m) => ({ default: m.JournalApp })))
const CurrencyApp = lazy(() => import('../apps/Currency').then((m) => ({ default: m.CurrencyApp })))
const WeatherApp = lazy(() => import('../apps/Weather').then((m) => ({ default: m.WeatherApp })))
const CaptureApp = lazy(() => import('../apps/Capture').then((m) => ({ default: m.CaptureApp })))
const NotificationsApp = lazy(() => import('../apps/Notifications').then((m) => ({ default: m.NotificationsApp })))
const ProfileApp = lazy(() => import('../apps/Profile').then((m) => ({ default: m.ProfileApp })))
const SettingsApp = lazy(() => import('../apps/Settings').then((m) => ({ default: m.SettingsApp })))
const RideApp = lazy(() => import('../apps/Ride').then((m) => ({ default: m.RideApp })))
const StorageApp = lazy(() => import('../apps/Storage').then((m) => ({ default: m.StorageApp })))
const AboutApp = lazy(() => import('../apps/About').then((m) => ({ default: m.AboutApp })))

const REGISTRY: Record<AppId, ComponentType> = {
  navigation: NavigationApp,
  translate: TranslationApp,
  health: HealthApp,
  sos: SosApp,
  aiCamera: AICameraApp,
  aiChat: AIChatApp,
  attractions: AttractionsApp,
  offlineMaps: OfflineMapsApp,
  hotel: HotelApp,
  itinerary: ItineraryApp,
  journal: JournalApp,
  currency: CurrencyApp,
  weather: WeatherApp,
  capture: CaptureApp,
  notifications: NotificationsApp,
  flashlight: FlashlightApp,
  profile: ProfileApp,
  settings: SettingsApp,
  ride: RideApp,
  storage: StorageApp,
  about: AboutApp,
}

const AppLoading = () => (
  <div className="flex flex-1 items-center justify-center">
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D39A4A]"
          style={{ animationDelay: `${i * 120}ms` }}
        />
      ))}
    </div>
  </div>
)

/**
 * Root of the smartwatch operating system.
 *
 * Renders as a plain DOM tree, which is what lets the whole OS run inside the
 * 3D screen, in a fallback 2D frame, or in isolation during development.
 */
export const WatchUI = () => {
  const currentScreen = useWatchStore((s) => s.currentScreen)
  const activeApp = useWatchStore((s) => s.activeApp)
  const flashlightOn = useWatchStore((s) => s.flashlightOn)
  const sosActive = useWatchStore((s) => s.sos.status === 'active')
  const brightness = useWatchStore((s) => s.brightness)
  const vibrating = useWatchStore((s) => s.vibrating)
  const toast = useWatchStore((s) => s.toast)
  const swipe = useWatchStore((s) => s.swipe)

  const swipeHandlers = useSwipe(swipe, currentScreen === 'home')

  // A touch both wakes the display and starts swipe tracking.
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      wakeScreen()
      swipeHandlers.onPointerDown(e)
    },
    [swipeHandlers],
  )

  const immersive = isImmersive(activeApp, sosActive, flashlightOn)

  const screen = useMemo(() => {
    if (currentScreen === 'boot') return null
    if (currentScreen === 'home') return <HomeScreen />
    if (!activeApp) return <HomeScreen />

    const Component = REGISTRY[activeApp]
    if (!Component) {
      return (
        <EmptyState
          icon="info"
          title="Screen unavailable"
          message="This feature is not part of the demonstration build."
        />
      )
    }
    return (
      <Suspense fallback={<AppLoading />}>
        <Component />
      </Suspense>
    )
  }, [currentScreen, activeApp])

  const key = currentScreen === 'app' && activeApp ? `app-${activeApp}` : currentScreen

  return (
    <div
      className="watch-screen"
      style={{
        filter: `brightness(${0.55 + brightness * 0.45})`,
        transform: vibrating ? 'translate3d(0.6px, -0.6px, 0)' : undefined,
        transition: 'transform 60ms linear',
      }}
      onPointerDown={onPointerDown}
      onPointerUp={swipeHandlers.onPointerUp}
      onPointerCancel={swipeHandlers.onPointerCancel}
    >
      {currentScreen === 'boot' ? (
        <BootSequence />
      ) : (
        <div className="flex h-full flex-col">
          {!immersive && <StatusBar />}

          <div className="relative min-h-0 flex-1">
            <ScreenTransition id={key}>{screen}</ScreenTransition>
          </div>

          {!immersive && <BottomIndicator />}
        </div>
      )}

      <SafeZoneAlert />

      <AnimatePresence>
        {toast && <Toast key={toast.id} text={toast.text} tone={toast.tone} />}
      </AnimatePresence>
    </div>
  )
}
