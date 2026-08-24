import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { sosMaterial, caseEdgeMaterial } from './materials'
import { useSceneStore } from '../store/sceneStore'
import { useWatchStore } from '../store/watchStore'
import { pressSosControl } from '../watch/WatchActions'

/**
 * Dedicated physical SOS control (spec §1, item 6).
 *
 * Pressing it opens the armed SOS screen; it deliberately does not fire an
 * emergency on its own — the confirming hold always happens on screen.
 */
export const SOSButton = () => {
  const group = useRef<THREE.Group>(null)
  const ring = useRef<THREE.Mesh>(null)
  const pressed = useSceneStore((s) => s.pressed.sos)
  const sosActive = useWatchStore((s) => s.sos.status === 'active')

  useFrame((state, delta) => {
    if (!group.current || !ring.current) return
    const target = pressed ? -0.494 : -0.514
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, target, 16, delta)

    const material = ring.current.material as THREE.MeshStandardMaterial
    const pulse = sosActive ? 0.7 + Math.sin(state.clock.elapsedTime * 6) * 0.6 : 0.3
    material.emissiveIntensity = THREE.MathUtils.damp(material.emissiveIntensity, pulse, 8, delta)
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    pressSosControl()
  }

  return (
    <group
      ref={group}
      position={[-0.514, -0.24, 0]}
      rotation={[0, 0, Math.PI / 2]}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      {/* recessed guard so the control cannot be brushed by accident */}
      <mesh material={caseEdgeMaterial} castShadow>
        <cylinderGeometry args={[0.062, 0.062, 0.05, 22]} />
      </mesh>
      <mesh ref={ring} position={[0, 0.028, 0]} material={sosMaterial} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.038, 22]} />
      </mesh>
    </group>
  )
}
