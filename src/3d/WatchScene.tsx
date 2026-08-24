import { Suspense, useCallback } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor, AdaptiveDpr, Preload } from '@react-three/drei'
import { WatchModel } from './WatchModel'
import { WatchLighting } from './WatchLighting'
import { CameraController } from './CameraController'
import { Backdrop } from './Backdrop'
import { useSceneStore } from '../store/sceneStore'
import { useWatchStore } from '../store/watchStore'

/**
 * The 3D stage (spec §3, layer 1).
 *
 * Presentation only — it renders hardware and hosts the screen plane, and
 * knows nothing about what the watch OS is currently doing.
 */
export const WatchScene = () => {
  const setQuality = useSceneStore((s) => s.setQuality)
  const setModelError = useSceneStore((s) => s.setModelError)
  const presentationMode = useWatchStore((s) => s.presentationMode)

  // Step the effect budget down rather than dropping frames (spec §44, §45).
  const onDecline = useCallback(() => {
    const current = useSceneStore.getState().quality
    setQuality(current === 'high' ? 'medium' : 'low')
  }, [setQuality])

  const onIncline = useCallback(() => {
    const current = useSceneStore.getState().quality
    if (current === 'low') setQuality('medium')
  }, [setQuality])

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      camera={{ position: [1.15, 0.5, 3.5], fov: 32, near: 0.1, far: 90 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = presentationMode ? 1.0 : 1.12
      }}
      onError={() => setModelError('3D scene failed to initialise')}
    >
      <color attach="background" args={['#9CC3E0']} />
      <fog attach="fog" args={['#D8C6AC', 14, 46]} />

      <PerformanceMonitor onDecline={onDecline} onIncline={onIncline}>
        <Suspense fallback={null}>
          <WatchLighting />
          <Backdrop />
          <WatchModel />
          <Preload all />
        </Suspense>
      </PerformanceMonitor>

      <CameraController />
      <AdaptiveDpr pixelated={false} />
    </Canvas>
  )
}
