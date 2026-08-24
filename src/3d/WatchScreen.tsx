import { useRef, type RefObject } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { bezelMaterial, glassMaterial } from './materials'
import { WatchUI } from '../ui/WatchUI'
import { useWatchStore } from '../store/watchStore'

/** Physical size of the display in world units, matched to 368 x 448 CSS px. */
export const SCREEN_W = 0.82
export const SCREEN_H = 0.998
/** Sits just proud of the case front face (case depth 0.24). */
export const SCREEN_Z = 0.132
const CSS_W = 368

/**
 * In transform mode drei projects the DOM layer at a fixed 1 CSS px = 1/40
 * world unit, so the scale has to be multiplied back up by that constant for
 * the UI to land exactly on the display plane.
 */
const DREI_TRANSFORM_UNITS_PER_WORLD = 40
const HTML_SCALE = (SCREEN_W / CSS_W) * DREI_TRANSFORM_UNITS_PER_WORLD

/**
 * The interactive display (spec §11).
 *
 * The 3D layer owns the glass and the emissive backing; the watch OS is a
 * plain DOM tree projected onto that plane. The screen holds no application
 * logic itself — it only forwards pointer events to the UI above it.
 */
export const WatchScreen = ({ occluders }: { occluders: RefObject<THREE.Object3D>[] }) => {
  const backing = useRef<THREE.Mesh>(null)
  const screenOn = useWatchStore((s) => s.screenOn)
  const bootProgress = useWatchStore((s) => s.bootProgress)
  const flashlightOn = useWatchStore((s) => s.flashlightOn)
  const brightness = useWatchStore((s) => s.brightness)

  useFrame((_, delta) => {
    if (!backing.current) return
    const material = backing.current.material as THREE.MeshStandardMaterial
    const target = flashlightOn ? 1.9 : screenOn ? 0.18 + brightness * 0.22 : 0.02
    material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, target, 6, delta)
    material.emissive.lerp(new THREE.Color(flashlightOn ? '#FFFFFF' : '#2B4A66'), 1 - Math.exp(-6 * delta))
  })

  return (
    <group>
      {/* black bezel surrounding the active area */}
      <RoundedBox
        args={[SCREEN_W + 0.045, SCREEN_H + 0.045, 0.05]}
        radius={0.072}
        smoothness={4}
        position={[0, 0, SCREEN_Z - 0.018]}
        material={bezelMaterial}
      />

      {/* emissive backing — this is what makes the case catch screen light */}
      <mesh ref={backing} position={[0, 0, SCREEN_Z - 0.006]}>
        <planeGeometry args={[SCREEN_W, SCREEN_H]} />
        <meshStandardMaterial
          color="#05070A"
          emissive="#2B4A66"
          emissiveIntensity={0.02}
          roughness={0.5}
          metalness={0}
        />
      </mesh>

      {/* the operating system, projected onto the display plane */}
      <Html
        transform
        occlude={occluders}
        position={[0, 0, SCREEN_Z]}
        scale={HTML_SCALE}
        zIndexRange={[20, 0]}
        style={{
          width: `${CSS_W}px`,
          opacity: bootProgress > 0.05 || screenOn ? 1 : 0,
          transition: 'opacity 300ms ease',
        }}
      >
        <WatchUI />
      </Html>

      {/* cover glass sits in front of the UI and catches highlights */}
      <RoundedBox
        args={[SCREEN_W + 0.038, SCREEN_H + 0.038, 0.01]}
        radius={0.068}
        smoothness={4}
        position={[0, 0, SCREEN_Z + 0.008]}
        material={glassMaterial}
        raycast={() => null}
      />
    </group>
  )
}
