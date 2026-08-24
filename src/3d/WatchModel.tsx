import { useEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import {
  caseMaterial,
  caseEdgeMaterial,
  polishedTrimMaterial,
  strapMaterial,
  strapRidgeMaterial,
  buttonMaterial,
  speakerMaterial,
  sensorPodMaterial,
} from './materials'
import { WatchScreen } from './WatchScreen'
import { Crown } from './Crown'
import { SideButton, SpeakerGrille } from './WatchButtons'
import { SOSButton } from './SOSButton'
import { frameGeometry } from './geometry'
import { useSceneStore } from '../store/sceneStore'
import { useWatchStore } from '../store/watchStore'

/**
 * Procedural Safar Saathi watch (spec §9).
 *
 * Built entirely from primitives so the simulator has no binary asset
 * dependency. Swapping in a real GLB later means replacing only this file —
 * the screen, controls and OS layers do not care where the mesh came from.
 */

const CASE_W = 1.02
const CASE_H = 1.24
const CASE_D = 0.26
const CASE_R = 0.17

/* ------------------------------------------------------------------ */
/* Strap                                                               */
/* ------------------------------------------------------------------ */

/**
 * One half of the strap. Segments are laid along an arc so the band curves
 * away around an implied wrist, tapering and thinning as it goes.
 */
const StrapArm = ({ direction }: { direction: 1 | -1 }) => {
  const segments = useMemo(() => {
    const count = 13
    return Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count
      // Ease into the bend so the first segments stay flat against the case.
      const angle = Math.pow(t, 1.12) * 1.15
      const radius = 0.86
      const y = direction * (CASE_H / 2 - 0.02 + Math.sin(angle) * radius)
      const z = -0.05 - (1 - Math.cos(angle)) * radius
      return {
        key: i,
        t,
        position: [0, y, z] as [number, number, number],
        rotation: [direction * angle, 0, 0] as [number, number, number],
        width: 0.56 - t * 0.11,
        thickness: 0.07 - t * 0.018,
        length: 0.185,
      }
    })
  }, [direction])

  return (
    <group>
      {segments.map((s) => (
        <group key={s.key} position={s.position} rotation={s.rotation}>
          <RoundedBox
            args={[s.width, s.length, s.thickness]}
            radius={s.thickness * 0.42}
            smoothness={3}
            material={strapMaterial}
            castShadow
            receiveShadow
          />
          {/* moulded centre channel running the length of the band */}
          <RoundedBox
            args={[s.width * 0.42, s.length * 0.7, 0.004]}
            radius={0.002}
            smoothness={2}
            position={[0, 0, s.thickness / 2 + 0.001]}
            material={strapRidgeMaterial}
          />
        </group>
      ))}

      {/* adjustment holes on the lower arm, clasp on the upper */}
      {direction === -1 &&
        [5, 6, 7, 8].map((i) => {
          const s = segments[i]
          return (
            <mesh
              key={`hole-${i}`}
              position={s.position}
              rotation={[s.rotation[0] + Math.PI / 2, 0, 0]}
              material={speakerMaterial}
            >
              <cylinderGeometry args={[0.026, 0.026, 0.12, 14]} />
            </mesh>
          )
        })}

      {direction === 1 &&
        (() => {
          const s = segments[7]
          return (
            <group position={s.position} rotation={s.rotation}>
              {/* deployant clasp cover */}
              <RoundedBox
                args={[s.width + 0.02, 0.26, s.thickness + 0.022]}
                radius={0.022}
                smoothness={3}
                material={buttonMaterial}
                castShadow
              />
              <RoundedBox
                args={[s.width * 0.36, 0.1, 0.006]}
                radius={0.003}
                smoothness={2}
                position={[0, 0, s.thickness / 2 + 0.014]}
                material={caseEdgeMaterial}
              />
            </group>
          )
        })()}
    </group>
  )
}

/** Lug arms plus the spring bar the strap pivots on. */
const Lug = ({ direction }: { direction: 1 | -1 }) => (
  <group position={[0, direction * (CASE_H / 2 - 0.085), -0.035]}>
    {[-0.245, 0.245].map((x) => (
      <RoundedBox
        key={x}
        args={[0.17, 0.2, CASE_D * 0.58]}
        radius={0.05}
        smoothness={5}
        position={[x, direction * 0.06, 0]}
        material={caseMaterial}
        castShadow
      />
    ))}
    {/* spring bar between the lugs */}
    <mesh position={[0, direction * 0.1, 0]} rotation={[0, 0, Math.PI / 2]} material={buttonMaterial}>
      <cylinderGeometry args={[0.016, 0.016, 0.64, 12]} />
    </mesh>
  </group>
)

/* ------------------------------------------------------------------ */
/* Caseback                                                            */
/* ------------------------------------------------------------------ */

const CaseBack = ({ active }: { active: boolean }) => (
  <group position={[0, 0, -CASE_D / 2]}>
    {/* machined ring */}
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.008]} material={caseEdgeMaterial}>
      <cylinderGeometry args={[0.4, 0.4, 0.016, 40]} />
    </mesh>

    {/* domed ceramic sensor pod */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.014]} material={sensorPodMaterial}>
      <sphereGeometry args={[0.3, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2.9]} />
    </mesh>

    {/* photodiodes — green PPG pair and two infrared windows */}
    {[
      { x: -0.11, y: 0.05, color: '#0B4A32', emissive: '#22C55E' },
      { x: 0.11, y: 0.05, color: '#0B4A32', emissive: '#22C55E' },
      { x: -0.11, y: -0.09, color: '#2A1030', emissive: '#8B5CF6' },
      { x: 0.11, y: -0.09, color: '#2A1030', emissive: '#8B5CF6' },
    ].map((led) => (
      <mesh
        key={`${led.x}-${led.y}`}
        position={[led.x, led.y, -0.075]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.034, 0.034, 0.01, 16]} />
        <meshStandardMaterial
          color={led.color}
          emissive={led.emissive}
          emissiveIntensity={active ? 0.7 : 0.08}
          roughness={0.2}
          metalness={0}
        />
      </mesh>
    ))}

    {/* charging contacts */}
    {[-0.055, 0.055].map((x) => (
      <mesh key={`contact-${x}`} position={[x, -0.24, -0.01]} rotation={[Math.PI / 2, 0, 0]} material={buttonMaterial}>
        <cylinderGeometry args={[0.026, 0.026, 0.012, 14]} />
      </mesh>
    ))}
  </group>
)

/* ------------------------------------------------------------------ */

export const WatchModel = () => {
  const root = useRef<THREE.Group>(null)
  const caseRef = useRef<THREE.Mesh>(null)
  const backRef = useRef<THREE.Mesh>(null)

  const setModelReady = useSceneStore((s) => s.setModelReady)
  const vibrating = useWatchStore((s) => s.vibrating)
  const sosActive = useWatchStore((s) => s.sos.status === 'active')
  const bootProgress = useWatchStore((s) => s.bootProgress)
  const currentScreen = useWatchStore((s) => s.currentScreen)

  const occluders = useMemo(() => [caseRef, backRef], [])

  const trimGeometry = useMemo(
    () =>
      frameGeometry({
        outerW: CASE_W - 0.012,
        outerH: CASE_H - 0.012,
        outerR: CASE_R - 0.004,
        innerW: 0.876,
        innerH: 1.054,
        innerR: 0.086,
        depth: 0.03,
        bevel: 0.01,
      }),
    [],
  )

  const antennaGeometry = useMemo(
    () =>
      frameGeometry({
        outerW: CASE_W + 0.004,
        outerH: CASE_H + 0.004,
        outerR: CASE_R + 0.002,
        innerW: CASE_W - 0.026,
        innerH: CASE_H - 0.026,
        innerR: CASE_R - 0.013,
        depth: 0.011,
        bevel: 0,
      }),
    [],
  )

  useEffect(() => {
    return () => {
      trimGeometry.dispose()
      antennaGeometry.dispose()
    }
  }, [trimGeometry, antennaGeometry])

  useEffect(() => {
    setModelReady(true)
    return () => setModelReady(false)
  }, [setModelReady])

  const shake = useRef(0)

  useFrame((state, delta) => {
    if (!root.current) return

    // The watch rises out of darkness during boot (spec §7).
    const revealed = currentScreen === 'boot' ? 0.55 + bootProgress * 0.45 : 1
    root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, revealed, 4, delta))

    // Haptics: a short physical jolt of the whole device.
    if (vibrating) shake.current = 1
    shake.current = THREE.MathUtils.damp(shake.current, 0, 9, delta)
    const amp = shake.current * (sosActive ? 0.014 : 0.005)
    const t = state.clock.elapsedTime * 58
    root.current.position.x = Math.sin(t) * amp
    root.current.position.y = Math.cos(t * 1.3) * amp * 0.6
  })

  return (
    <group ref={root} name="safar-saathi-watch">
      <Lug direction={1} />
      <Lug direction={-1} />
      <StrapArm direction={1} />
      <StrapArm direction={-1} />

      {/* main case body */}
      <RoundedBox
        ref={caseRef}
        args={[CASE_W, CASE_H, CASE_D]}
        radius={CASE_R}
        smoothness={8}
        material={caseMaterial}
        castShadow
        receiveShadow
      />

      {/* darker anodised band around the flank — must not cover the display */}
      <RoundedBox
        args={[CASE_W + 0.008, CASE_H + 0.008, CASE_D - 0.13]}
        radius={CASE_R}
        smoothness={6}
        material={caseEdgeMaterial}
        raycast={() => null}
      />

      {/* antenna inlays: two fine gaps that follow the case outline exactly */}
      {[0.055, -0.055].map((z) => (
        <mesh
          key={z}
          geometry={antennaGeometry}
          position={[0, 0, z]}
          material={speakerMaterial}
          raycast={() => null}
        />
      ))}

      {/* stepped caseback, tapering in towards the wrist */}
      <RoundedBox
        args={[CASE_W - 0.14, CASE_H - 0.16, 0.07]}
        radius={CASE_R - 0.05}
        smoothness={6}
        position={[0, 0, -CASE_D / 2 - 0.022]}
        material={caseEdgeMaterial}
        castShadow
      />

      {/* polished chamfer lip framing the glass — a real ring, not a slab */}
      <mesh
        geometry={trimGeometry}
        position={[0, 0, CASE_D / 2 + 0.004]}
        material={polishedTrimMaterial}
        castShadow
        raycast={() => null}
      />

      <CaseBack active={currentScreen !== 'boot'} />
      <mesh ref={backRef} position={[0, 0, -CASE_D / 2 - 0.03]} visible={false}>
        <planeGeometry args={[CASE_W, CASE_H]} />
      </mesh>

      <WatchScreen occluders={occluders} />

      <Crown />
      <SideButton />
      <SOSButton />
      <SpeakerGrille />

      {/* microphone pinhole on the right flank */}
      <mesh position={[0.512, 0.02, 0]} rotation={[0, 0, Math.PI / 2]} material={speakerMaterial}>
        <cylinderGeometry args={[0.012, 0.012, 0.04, 12]} />
      </mesh>
    </group>
  )
}
