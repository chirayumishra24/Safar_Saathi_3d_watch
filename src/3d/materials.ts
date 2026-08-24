import * as THREE from 'three'
import { brushedMetalRoughness, siliconeRoughness } from './textures'

/**
 * Shared PBR materials (spec §9), in an all-black finish.
 *
 * The housing is black PVD-coated aluminium: dark but still metal, so it
 * survives on reflected light rather than base colour. That is why the
 * environment rig matters so much here — with nothing to reflect, black metal
 * renders as a flat silhouette.
 *
 * Materials are created once and reused, so rotating the watch never triggers
 * a shader recompile.
 */

const metalGrain = brushedMetalRoughness()
const siliconeGrain = siliconeRoughness()

export const CASE_COLOR = '#191B1F'
export const CASE_DARK = '#0E1013'

/** Main housing: black anodised, fine satin brush. */
export const caseMaterial = new THREE.MeshStandardMaterial({
  color: CASE_COLOR,
  metalness: 0.96,
  roughness: 0.42,
  roughnessMap: metalGrain,
  envMapIntensity: 1.5,
})

/** Darker flank band and internal edges. */
export const caseEdgeMaterial = new THREE.MeshStandardMaterial({
  color: CASE_DARK,
  metalness: 0.95,
  roughness: 0.58,
  roughnessMap: metalGrain,
  envMapIntensity: 1.15,
})

/** Polished black steel lip around the glass — carries the key highlight. */
export const polishedTrimMaterial = new THREE.MeshStandardMaterial({
  color: '#33373E',
  metalness: 1,
  roughness: 0.1,
  envMapIntensity: 2.3,
})

/** Cover glass. Thin, very smooth, faintly tinted. */
export const glassMaterial = new THREE.MeshPhysicalMaterial({
  color: '#04060A',
  metalness: 0,
  roughness: 0.02,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  ior: 1.5,
  reflectivity: 0.6,
  envMapIntensity: 2.2,
  transparent: true,
  opacity: 0.26,
})

/** Matte black surround printed under the glass. */
export const bezelMaterial = new THREE.MeshStandardMaterial({
  color: '#08090C',
  metalness: 0.15,
  roughness: 0.78,
})

/** Fluoroelastomer strap: matte black, slightly soft. */
export const strapMaterial = new THREE.MeshStandardMaterial({
  color: '#0D0F12',
  metalness: 0.02,
  roughness: 0.94,
  roughnessMap: siliconeGrain,
  envMapIntensity: 0.65,
})

/** Faint moulded ridge along the strap. */
export const strapRidgeMaterial = new THREE.MeshStandardMaterial({
  color: '#16191E',
  metalness: 0.02,
  roughness: 0.99,
  roughnessMap: siliconeGrain,
  envMapIntensity: 0.5,
})

/** Crown, side button, buckle: machined black steel. */
export const buttonMaterial = new THREE.MeshStandardMaterial({
  color: '#2B2F35',
  metalness: 1,
  roughness: 0.24,
  roughnessMap: metalGrain,
  envMapIntensity: 2,
})

/**
 * The one deliberate exception to the all-black finish: an emergency control
 * has to be findable by touch and unmistakable by sight.
 */
export const sosMaterial = new THREE.MeshStandardMaterial({
  color: '#B8342E',
  metalness: 0.4,
  roughness: 0.34,
  emissive: new THREE.Color('#EF4444'),
  emissiveIntensity: 0.3,
})

/** Speaker mesh, mic pinhole, antenna inlays. */
export const speakerMaterial = new THREE.MeshStandardMaterial({
  color: '#050607',
  metalness: 0.3,
  roughness: 0.88,
})

/** Ceramic sensor pod on the caseback. */
export const sensorPodMaterial = new THREE.MeshPhysicalMaterial({
  color: '#070809',
  metalness: 0,
  roughness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
  envMapIntensity: 1.6,
})

const ALL = [
  caseMaterial,
  caseEdgeMaterial,
  polishedTrimMaterial,
  glassMaterial,
  bezelMaterial,
  strapMaterial,
  strapRidgeMaterial,
  buttonMaterial,
  sosMaterial,
  speakerMaterial,
  sensorPodMaterial,
]

/** Cleanup helper for HMR / unmount. */
export const disposeMaterials = (): void => {
  ALL.forEach((m) => m.dispose())
  metalGrain.dispose()
  siliconeGrain.dispose()
}
