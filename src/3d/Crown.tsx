import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { buttonMaterial, caseEdgeMaterial } from './materials'
import { useSceneStore } from '../store/sceneStore'
import { pressCrown, rotateCrown } from '../watch/WatchActions'

/**
 * Digital crown (spec §1, item 5). A clean click returns home; dragging
 * vertically spins the wheel and pages the home grid, the way a real crown
 * scrolls. The drag is tracked on window so it survives the pointer leaving
 * the small mesh.
 */
export const Crown = () => {
  const group = useRef<THREE.Group>(null)
  const knurl = useRef<THREE.Group>(null)
  const pressed = useSceneStore((s) => s.pressed.crown)

  /** Ridges around the wheel — cheap geometry that reads as machined knurling. */
  const knurls = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2
        return {
          angle,
          position: [Math.sin(angle) * 0.06, 0, Math.cos(angle) * 0.06] as [number, number, number],
        }
      }),
    [],
  )

  const dragging = useRef(false)
  const moved = useRef(false)
  const lastY = useRef(0)
  const spin = useRef(0)

  useFrame((_, delta) => {
    if (!group.current || !knurl.current) return
    const targetX = pressed ? 0.5 : 0.522
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, targetX, 14, delta)
    knurl.current.rotation.y = THREE.MathUtils.damp(knurl.current.rotation.y, spin.current, 10, delta)
  })

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return
      const dy = e.clientY - lastY.current
      if (Math.abs(dy) < 1) return
      lastY.current = e.clientY
      moved.current = true
      spin.current += dy * 0.03
      rotateCrown(dy * 0.02)
    }

    const onUp = () => {
      if (!dragging.current) return
      dragging.current = false
      useSceneStore.getState().press('crown', false)
      document.body.style.cursor = 'auto'
      // Only a click without travel counts as a button press.
      if (!moved.current) pressCrown()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [])

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    dragging.current = true
    moved.current = false
    lastY.current = e.clientY
    useSceneStore.getState().press('crown', true)
    document.body.style.cursor = 'grabbing'
  }

  return (
    <group
      ref={group}
      position={[0.522, 0.28, 0]}
      rotation={[0, 0, Math.PI / 2]}
      onPointerDown={onPointerDown}
      onPointerOver={(e) => {
        e.stopPropagation()
        if (!dragging.current) document.body.style.cursor = 'grab'
      }}
      onPointerOut={() => {
        if (!dragging.current) document.body.style.cursor = 'auto'
      }}
    >
      {/* stem */}
      <mesh material={caseEdgeMaterial} castShadow>
        <cylinderGeometry args={[0.034, 0.034, 0.05, 20]} />
      </mesh>

      {/* knurled wheel: a body plus a ring of ridges, so the grain catches light */}
      <group ref={knurl} position={[0, 0.05, 0]}>
        <mesh material={buttonMaterial} castShadow>
          <cylinderGeometry args={[0.062, 0.062, 0.07, 32]} />
        </mesh>
        {knurls.map((k) => (
          <mesh key={k.angle} position={k.position} rotation={[0, -k.angle, 0]} material={buttonMaterial}>
            <boxGeometry args={[0.009, 0.056, 0.012]} />
          </mesh>
        ))}
        {/* recessed cap with a machined groove */}
        <mesh position={[0, 0.037, 0]} rotation={[Math.PI / 2, 0, 0]} material={caseEdgeMaterial}>
          <torusGeometry args={[0.03, 0.005, 8, 24]} />
        </mesh>
      </group>

      {/* retaining ring where the crown meets the case */}
      <mesh position={[0, 0.016, 0]} rotation={[Math.PI / 2, 0, 0]} material={caseEdgeMaterial}>
        <torusGeometry args={[0.05, 0.008, 8, 28]} />
      </mesh>
    </group>
  )
}
