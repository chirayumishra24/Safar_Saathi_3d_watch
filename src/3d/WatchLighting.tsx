import { memo } from 'react'
import { Environment, Lightformer, ContactShadows } from '@react-three/drei'
import { useSceneStore } from '../store/sceneStore'
import { useWatchStore } from '../store/watchStore'

/**
 * Mid-morning daylight rig for the Hawa Mahal forecourt (spec §8).
 *
 * Black metal has almost no base colour to work with — it renders as a flat
 * silhouette unless there is something bright for it to reflect. The
 * environment below is therefore built as a real sky-and-ground dome rather
 * than a couple of accent lights, which is what gives the case its edges.
 */
export const WatchLighting = memo(() => {
  const quality = useSceneStore((s) => s.quality)
  const flashlightOn = useWatchStore((s) => s.flashlightOn)
  const sosActive = useWatchStore((s) => s.sos.status === 'active')

  const shadows = quality !== 'low'

  return (
    <>
      {/* sky fill — cool, from above */}
      <hemisphereLight args={['#BBD7EE', '#C4A882', 1.15]} />
      <ambientLight intensity={0.28} color="#FFF3E0" />

      {/* the sun: hard, warm, upper left, matching the sky texture */}
      <directionalLight
        position={[-4.6, 6.2, 4.2]}
        intensity={3.1}
        color="#FFF0D4"
        castShadow={shadows}
        shadow-mapSize={quality === 'high' ? 2048 : 1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.5, 3.5, 3.5, -3.5, 0.1, 18]} />
      </directionalLight>

      {/* sandstone bounce off the plaza, warm and from below */}
      <directionalLight position={[1.2, -3.4, 2.4]} intensity={0.85} color="#E6B98A" />

      {/* cool sky rim from behind to separate the black case from the facade */}
      <directionalLight position={[3.6, 2.2, -3.6]} intensity={1.5} color="#CFE2F7" />

      {/* the display glows onto its own bezel */}
      <pointLight
        position={[0, 0, 1.05]}
        intensity={flashlightOn ? 5.5 : sosActive ? 3.2 : 0.85}
        color={flashlightOn ? '#FFFFFF' : sosActive ? '#EF4444' : '#8FC0E8'}
        distance={flashlightOn ? 12 : 4.5}
      />

      {/*
        Reflection environment. The large bright rect above is the sky, the
        warm one below is the sunlit plaza — together they draw the highlight
        that runs down the polished lip of the case.
      */}
      <Environment resolution={quality === 'high' ? 256 : 128} frames={1}>
        <color attach="background" args={['#93BEDD']} />
        {/* sky dome */}
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#DCEBFA"
          position={[0, 6, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
        />
        {/* the sun disc */}
        <Lightformer form="circle" intensity={12} color="#FFF6E2" position={[-5, 5.5, 4]} scale={2.6} />
        {/* sunlit ground bounce */}
        <Lightformer
          form="rect"
          intensity={1.9}
          color="#E8C79C"
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[16, 16, 1]}
        />
        {/* the pink facade, reflected as a warm band behind the watch */}
        <Lightformer intensity={1.5} color="#D4795E" position={[0, 0.6, -7]} scale={[12, 5, 1]} />
        {/* soft frontal fill so the bezel edge stays legible head-on */}
        <Lightformer intensity={1.1} color="#FFFFFF" position={[-2.4, 1.4, 5]} scale={[5, 5, 1]} />
      </Environment>

      {shadows && (
        <ContactShadows
          position={[0, -1.655, 0]}
          opacity={0.42}
          scale={3.6}
          blur={2.8}
          far={2.2}
          resolution={quality === 'high' ? 512 : 256}
          color="#4A3524"
        />
      )}
    </>
  )
})

WatchLighting.displayName = 'WatchLighting'
