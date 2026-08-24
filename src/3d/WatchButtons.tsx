import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { buttonMaterial, speakerMaterial } from './materials'
import { useSceneStore } from '../store/sceneStore'
import { pressSideButton } from '../watch/WatchActions'

/** Secondary side button — acts as Back (spec §1, item 5). */
export const SideButton = () => {
  const ref = useRef<THREE.Group>(null)
  const pressed = useSceneStore((s) => s.pressed.side)

  useFrame((_, delta) => {
    if (!ref.current) return
    const target = pressed ? 0.494 : 0.514
    ref.current.position.x = THREE.MathUtils.damp(ref.current.position.x, target, 16, delta)
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    pressSideButton()
  }

  return (
    <group
      ref={ref}
      position={[0.514, -0.14, 0]}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      <RoundedBox args={[0.046, 0.22, 0.085]} radius={0.021} smoothness={4} material={buttonMaterial} castShadow />
    </group>
  )
}

/** Speaker and microphone openings on the left flank (spec §9). */
export const SpeakerGrille = () => (
  <group position={[-0.508, 0.08, 0]} rotation={[0, 0, Math.PI / 2]}>
    {[-0.12, -0.06, 0, 0.06, 0.12].map((z) => (
      <mesh key={z} position={[0, 0, z]} material={speakerMaterial}>
        <cylinderGeometry args={[0.013, 0.013, 0.045, 12]} />
      </mesh>
    ))}
  </group>
)
