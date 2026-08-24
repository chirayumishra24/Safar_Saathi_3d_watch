import { create } from 'zustand'

/**
 * Presentation-layer state. Deliberately separate from the watch OS store so
 * the smartwatch UI can run with no 3D scene at all (spec §3, layer 3).
 */

export type CameraPreset = 'default' | 'detail' | 'screen' | 'hardware' | 'cinematic'

export type Quality = 'high' | 'medium' | 'low'

export type SceneState = {
  preset: CameraPreset
  /** bumped to force a camera re-fly even when the preset is unchanged */
  presetNonce: number
  quality: Quality
  autoRotate: boolean
  modelReady: boolean
  modelError: string | null
  webglSupported: boolean
  /** pulses the physical crown / side button / SOS meshes */
  pressed: { crown: boolean; side: boolean; sos: boolean }
  crownAngle: number
  setPreset: (preset: CameraPreset) => void
  setQuality: (q: Quality) => void
  setAutoRotate: (v: boolean) => void
  setModelReady: (v: boolean) => void
  setModelError: (message: string | null) => void
  setWebglSupported: (v: boolean) => void
  press: (part: 'crown' | 'side' | 'sos', down: boolean) => void
  rotateCrown: (delta: number) => void
}

export const useSceneStore = create<SceneState>((set) => ({
  preset: 'default',
  presetNonce: 0,
  quality: 'high',
  autoRotate: false,
  modelReady: false,
  modelError: null,
  webglSupported: true,
  pressed: { crown: false, side: false, sos: false },
  crownAngle: 0,

  setPreset: (preset) => set((s) => ({ preset, presetNonce: s.presetNonce + 1 })),
  setQuality: (quality) => set({ quality }),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  setModelReady: (modelReady) => set({ modelReady }),
  setModelError: (modelError) => set({ modelError }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  press: (part, down) => set((s) => ({ pressed: { ...s.pressed, [part]: down } })),
  rotateCrown: (delta) => set((s) => ({ crownAngle: s.crownAngle + delta })),
}))
