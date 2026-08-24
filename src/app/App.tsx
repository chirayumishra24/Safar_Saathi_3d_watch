import { useEffect, useState } from 'react'
import { WatchScene } from '../3d/WatchScene'
import { StageControls } from './StageControls'
import { PresentationOverlay } from './PresentationOverlay'
import { DebugOverlay } from './DebugOverlay'
import { FallbackFrame } from './FallbackFrame'
import { ErrorBoundary } from './ErrorBoundary'
import { SimulationProvider } from './providers/SimulationProvider'
import { useSceneStore } from '../store/sceneStore'
import { useWatchStore } from '../store/watchStore'

/**
 * `?flat` renders the watch OS on its own, with no 3D layer at all.
 * Spec §3 requires the OS to be able to run independently of the scene; this
 * flag is how the team exercises that, and how the UI gets worked on without
 * paying for WebGL on every reload.
 */
const wantsFlatMode = (): boolean =>
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('flat')

/** Feature-detects WebGL once, before any Canvas is mounted. */
const detectWebgl = (): boolean => {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    )
  } catch {
    return false
  }
}

const SceneLoading = () => (
  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3">
    <div className="font-display text-[20px] tracking-[0.14em] text-[#D39A4A]/70">SAFAR SAATHI</div>
    <div className="h-[2px] w-[110px] overflow-hidden rounded-full bg-white/8">
      <div className="h-full w-1/3 animate-pulse rounded-full bg-[#D39A4A]" />
    </div>
    <div className="text-[9px] tracking-[0.2em] text-[#F5E9D0]/30">PREPARING DIGITAL TWIN</div>
  </div>
)

export const App = () => {
  const setWebglSupported = useSceneStore((s) => s.setWebglSupported)
  const webglSupported = useSceneStore((s) => s.webglSupported)
  const modelReady = useSceneStore((s) => s.modelReady)
  const presentationMode = useWatchStore((s) => s.presentationMode)
  const [checked, setChecked] = useState(false)
  const [flat] = useState(wantsFlatMode)

  useEffect(() => {
    const supported = !flat && detectWebgl()
    setWebglSupported(supported)
    setChecked(true)
  }, [setWebglSupported, flat])

  return (
    <SimulationProvider>
      <main
        className="relative h-full w-full overflow-hidden"
        style={{
          background: presentationMode
            ? 'radial-gradient(85% 70% at 42% 26%, #A9CBE4 0%, #7FA6C4 46%, #4C6B87 100%)'
            : 'radial-gradient(85% 70% at 42% 26%, #B7D4EA 0%, #8FB4CF 48%, #5E7E99 100%)',
          transition: 'background 600ms ease',
        }}
      >
        {!checked ? (
          <SceneLoading />
        ) : webglSupported ? (
          <ErrorBoundary fallback={(message) => <FallbackFrame reason={message} />}>
            {!modelReady && <SceneLoading />}
            <WatchScene />
          </ErrorBoundary>
        ) : (
          <FallbackFrame reason={flat ? '2D mode' : 'WebGL unavailable'} />
        )}

        {/*
          Cinematic vignette. Two jobs: it pulls the eye to the watch against a
          bright daylight sky, and it gives the overlay text a dark ground to
          sit on so the brand mark and captions stay legible.
        */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'radial-gradient(72% 62% at 50% 46%, rgba(0,0,0,0) 38%, rgba(8,10,14,0.34) 72%, rgba(6,8,11,0.72) 100%)',
          }}
        />

        <PresentationOverlay />
        <StageControls />
        <DebugOverlay />
      </main>
    </SimulationProvider>
  )
}
