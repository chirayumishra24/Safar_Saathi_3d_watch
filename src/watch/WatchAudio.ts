/**
 * Synthesised UI audio (spec §41, §44).
 *
 * Tones are generated with the Web Audio API rather than shipped as files, so
 * there is nothing to 404. If audio is unavailable — no AudioContext, or the
 * browser has not had a user gesture yet — every call fails silently and the
 * simulator carries on without sound.
 */

type ToneName = 'tap' | 'open' | 'back' | 'success' | 'warn' | 'alarm' | 'shutter' | 'boot'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = true

const ensure = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  if (ctx) return ctx
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
    master = ctx.createGain()
    master.gain.value = 0.18
    master.connect(ctx.destination)
    return ctx
  } catch {
    return null
  }
}

type ToneSpec = { freq: number; to?: number; duration: number; type: OscillatorType; gain: number }

const TONES: Record<ToneName, ToneSpec[]> = {
  tap:     [{ freq: 880,  duration: 0.045, type: 'sine',     gain: 0.5 }],
  open:    [{ freq: 520,  to: 880,  duration: 0.12, type: 'sine',     gain: 0.6 }],
  back:    [{ freq: 720,  to: 420,  duration: 0.11, type: 'sine',     gain: 0.5 }],
  success: [
    { freq: 660, duration: 0.09, type: 'sine', gain: 0.5 },
    { freq: 990, duration: 0.14, type: 'sine', gain: 0.45 },
  ],
  warn:    [
    { freq: 440, duration: 0.13, type: 'triangle', gain: 0.6 },
    { freq: 330, duration: 0.18, type: 'triangle', gain: 0.55 },
  ],
  alarm:   [
    { freq: 880, duration: 0.16, type: 'square', gain: 0.35 },
    { freq: 660, duration: 0.16, type: 'square', gain: 0.35 },
    { freq: 880, duration: 0.22, type: 'square', gain: 0.35 },
  ],
  shutter: [{ freq: 1600, to: 400, duration: 0.07, type: 'square', gain: 0.3 }],
  boot:    [
    { freq: 330, duration: 0.16, type: 'sine', gain: 0.4 },
    { freq: 494, duration: 0.16, type: 'sine', gain: 0.4 },
    { freq: 660, duration: 0.34, type: 'sine', gain: 0.45 },
  ],
}

export const setAudioEnabled = (value: boolean): void => {
  enabled = value
}

/** Browsers require a gesture before audio may start; call this on first tap. */
export const unlockAudio = (): void => {
  const context = ensure()
  if (context && context.state === 'suspended') void context.resume().catch(() => undefined)
}

export const playTone = (name: ToneName): void => {
  if (!enabled) return
  const context = ensure()
  if (!context || !master) return
  if (context.state === 'suspended') void context.resume().catch(() => undefined)

  let offset = 0
  for (const spec of TONES[name]) {
    try {
      const osc = context.createOscillator()
      const gain = context.createGain()
      const start = context.currentTime + offset

      osc.type = spec.type
      osc.frequency.setValueAtTime(spec.freq, start)
      if (spec.to) osc.frequency.exponentialRampToValueAtTime(spec.to, start + spec.duration)

      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(spec.gain, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + spec.duration)

      osc.connect(gain)
      gain.connect(master)
      osc.start(start)
      osc.stop(start + spec.duration + 0.02)
    } catch {
      // Audio is a nicety; never let it break an interaction.
      return
    }
    offset += spec.duration * 0.85
  }
}

/** Ambient pad used only in presentation mode. */
let ambient: { osc: OscillatorNode; gain: GainNode }[] = []

export const startAmbient = (): void => {
  if (!enabled || ambient.length > 0) return
  const context = ensure()
  if (!context || !master) return
  try {
    for (const freq of [110, 164.81, 220]) {
      const osc = context.createOscillator()
      const gain = context.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.value = 0.0001
      gain.gain.exponentialRampToValueAtTime(0.012, context.currentTime + 2)
      osc.connect(gain)
      gain.connect(master)
      osc.start()
      ambient.push({ osc, gain })
    }
  } catch {
    ambient = []
  }
}

export const stopAmbient = (): void => {
  const context = ctx
  ambient.forEach(({ osc, gain }) => {
    try {
      if (context) gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.6)
      osc.stop((context?.currentTime ?? 0) + 0.7)
    } catch {
      // already stopped
    }
  })
  ambient = []
}
