import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { useSceneStore, type CameraPreset } from '../store/sceneStore'

/**
 * Camera rig (spec §10).
 *
 * Rotation and zoom are clamped so the watch can be inspected from every
 * useful angle without ever ending up upside down mid-presentation.
 */

type Shot = { position: [number, number, number]; target: [number, number, number]; fov: number }

const PRESETS: Record<CameraPreset, Shot> = {
  default:   { position: [1.15, 0.5, 3.5],   target: [0, 0, 0],     fov: 32 },
  detail:    { position: [0.6, 0.22, 2.55],  target: [0, 0.02, 0],  fov: 30 },
  screen:    { position: [0, 0, 2.75],       target: [0, 0, 0],     fov: 30 },
  hardware:  { position: [2.5, 0.2, 1.85],   target: [0.2, -0.05, 0], fov: 34 },
  cinematic: { position: [1.75, 0.7, 3.15],  target: [0, 0.02, 0],  fov: 34 },
}

const MIN_DISTANCE = 1.9
const MAX_DISTANCE = 7

export const CameraController = () => {
  const controls = useRef<OrbitControlsImpl>(null)
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera

  const preset = useSceneStore((s) => s.preset)
  const presetNonce = useSceneStore((s) => s.presetNonce)
  const setPreset = useSceneStore((s) => s.setPreset)

  const flying = useRef(false)
  const desired = useRef(new THREE.Vector3())
  const desiredTarget = useRef(new THREE.Vector3())
  const desiredFov = useRef(32)

  /* Start a fly-to whenever a preset is selected. */
  useEffect(() => {
    const shot = PRESETS[preset]
    desired.current.set(...shot.position)
    desiredTarget.current.set(...shot.target)
    desiredFov.current = shot.fov
    flying.current = true
  }, [preset, presetNonce])

  /* Any manual drag cancels the fly-to so the user is never fought for control. */
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const cancel = () => {
      flying.current = false
    }
    c.addEventListener('start', cancel)
    return () => c.removeEventListener('start', cancel)
  }, [])

  /* Double-click anywhere resets to the default three-quarter shot. */
  useEffect(() => {
    const onDoubleClick = () => setPreset('default')
    window.addEventListener('dblclick', onDoubleClick)
    return () => window.removeEventListener('dblclick', onDoubleClick)
  }, [setPreset])

  useFrame((_, delta) => {
    const c = controls.current
    if (!c) return

    c.autoRotate = preset === 'cinematic' && !flying.current
    c.autoRotateSpeed = 0.75

    if (flying.current) {
      camera.position.lerp(desired.current, 1 - Math.exp(-4.2 * delta))
      c.target.lerp(desiredTarget.current, 1 - Math.exp(-4.2 * delta))
      camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov.current, 4.2, delta)
      camera.updateProjectionMatrix()
      if (camera.position.distanceTo(desired.current) < 0.012) flying.current = false
    }

    c.update()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.62}
      zoomSpeed={0.7}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      // Keep the watch upright: never let the camera cross the poles.
      minPolarAngle={Math.PI * 0.16}
      maxPolarAngle={Math.PI * 0.84}
      minAzimuthAngle={-Math.PI * 0.72}
      maxAzimuthAngle={Math.PI * 0.72}
    />
  )
}
