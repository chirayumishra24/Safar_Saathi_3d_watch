import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSceneStore } from '../store/sceneStore'
import { daylightSky, hawaMahalFacade, plazaTexture } from './textures'

/**
 * The setting (spec §8): the Hawa Mahal forecourt at mid-morning.
 *
 * Everything back here is hazed, blurred and low-contrast on purpose. It has
 * to place the watch in Jaipur without ever competing with it — the watch is
 * still the hero.
 */

/** Seamless sky dome. A sphere avoids the visible seam a cylinder leaves. */
const Sky = () => {
  const texture = useMemo(() => daylightSky(), [])

  return (
    <mesh position={[0, 0, 0]} scale={[1, 1, 1]}>
      <sphereGeometry args={[38, 40, 24]} />
      <meshBasicMaterial
        map={texture}
        side={THREE.BackSide}
        toneMapped={false}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  )
}

/** The Palace of Winds, set back behind the watch. */
const HawaMahal = () => {
  const texture = useMemo(() => hawaMahalFacade(), [])

  return (
    <group position={[0.4, 1.15, -26]}>
      <mesh>
        <planeGeometry args={[11.4, 6.41]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.78}
          color="#E8D9C6"
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </mesh>

      {/* a hazier wing further back adds depth to the courtyard */}
      <mesh position={[-7.4, -0.75, -9]} scale={0.8}>
        <planeGeometry args={[11.4, 6.41]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.3}
          color="#DCCDBC"
          depthWrite={false}
          toneMapped={false}
          fog={false}
        />
      </mesh>
    </group>
  )
}

/** Sunlit sandstone plaza. */
const Plaza = ({ quality }: { quality: 'high' | 'medium' | 'low' }) => {
  const texture = useMemo(() => plazaTexture(), [])

  return (
    <mesh position={[0, -1.68, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[60, 60]} />
      <meshStandardMaterial
        map={texture}
        color="#C6B096"
        roughness={quality === 'low' ? 0.9 : 0.72}
        metalness={0.05}
      />
    </mesh>
  )
}

/** Warm haze band along the horizon, hiding where the plaza meets the sky. */
const Haze = () => (
  <mesh position={[0, -0.9, -20]}>
    <planeGeometry args={[90, 7]} />
    <meshBasicMaterial
      color="#E2D2BA"
      transparent
      opacity={0.62}
      depthWrite={false}
      toneMapped={false}
      fog={false}
    />
  </mesh>
)

/** Dust catching the sun. One Points object, no per-frame allocation. */
const Dust = ({ count }: { count: number }) => {
  const points = useRef<THREE.Points>(null)

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    // Deterministic layout, so the scene looks identical on every run.
    for (let i = 0; i < count; i += 1) {
      const a = (i * 2.399963) % (Math.PI * 2)
      const r = 1.5 + ((i * 37) % 100) / 100 * 3.4
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = -1.6 + ((i * 53) % 100) / 100 * 3.9
      pos[i * 3 + 2] = Math.sin(a) * r * 0.5 - 0.5
      spd[i] = 0.014 + ((i * 17) % 100) / 100 * 0.04
    }
    return { positions: pos, speeds: spd }
  }, [count])

  useFrame((_, delta) => {
    const geometry = points.current?.geometry
    if (!geometry) return
    const array = geometry.attributes.position.array as Float32Array
    for (let i = 0; i < count; i += 1) {
      array[i * 3 + 1] += speeds[i] * delta
      if (array[i * 3 + 1] > 2.3) array[i * 3 + 1] = -1.7
    }
    geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.014}
        color="#FFF0D2"
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export const Backdrop = () => {
  const quality = useSceneStore((s) => s.quality)
  const count = quality === 'high' ? 120 : quality === 'medium' ? 60 : 0

  return (
    <group>
      <Sky />
      <HawaMahal />
      <Haze />
      <Plaza quality={quality} />
      {count > 0 && <Dust count={count} />}
    </group>
  )
}
