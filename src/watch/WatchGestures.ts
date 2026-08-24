import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Gesture recognisers for the watch screen (spec §3, layer 2).
 * Pointer-events based, so the same code handles mouse, pen and touch.
 */

const SWIPE_THRESHOLD = 46
const SWIPE_MAX_OFF_AXIS = 60
const SWIPE_MAX_MS = 700

export type SwipeHandlers = {
  onPointerDown: (e: React.PointerEvent) => void
  onPointerUp: (e: React.PointerEvent) => void
  onPointerCancel: () => void
}

export const useSwipe = (
  onSwipe: (direction: 'left' | 'right') => void,
  enabled = true,
): SwipeHandlers => {
  const origin = useRef<{ x: number; y: number; t: number } | null>(null)

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    origin.current = { x: e.clientX, y: e.clientY, t: performance.now() }
  }, [])

  const onPointerUp = useCallback(
    (e: React.PointerEvent) => {
      const start = origin.current
      origin.current = null
      if (!start || !enabled) return
      const dx = e.clientX - start.x
      const dy = e.clientY - start.y
      const dt = performance.now() - start.t
      if (dt > SWIPE_MAX_MS) return
      if (Math.abs(dy) > SWIPE_MAX_OFF_AXIS) return
      if (Math.abs(dx) < SWIPE_THRESHOLD) return
      onSwipe(dx < 0 ? 'left' : 'right')
    },
    [onSwipe, enabled],
  )

  const onPointerCancel = useCallback(() => {
    origin.current = null
  }, [])

  return { onPointerDown, onPointerUp, onPointerCancel }
}

/* ------------------------------------------------------------------ */
/* Press-and-hold — the SOS gesture (spec §18)                         */
/* ------------------------------------------------------------------ */

export type HoldState = {
  progress: number
  holding: boolean
  handlers: {
    onPointerDown: (e: React.PointerEvent) => void
    onPointerUp: () => void
    onPointerLeave: () => void
    onPointerCancel: () => void
  }
}

export const useHold = (
  durationMs: number,
  onProgress: (value: number) => void,
  onComplete: () => void,
  enabled = true,
): HoldState => {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const raf = useRef(0)
  const startedAt = useRef(0)
  const done = useRef(false)

  const stop = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current)
    raf.current = 0
    setHolding(false)
    if (!done.current) {
      setProgress(0)
      onProgress(0)
    }
  }, [onProgress])

  const loop = useCallback(() => {
    const value = Math.min(1, (performance.now() - startedAt.current) / durationMs)
    setProgress(value)
    onProgress(value)
    if (value >= 1) {
      done.current = true
      setHolding(false)
      onComplete()
      return
    }
    raf.current = requestAnimationFrame(loop)
  }, [durationMs, onProgress, onComplete])

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!enabled) return
      e.stopPropagation()
      done.current = false
      startedAt.current = performance.now()
      setHolding(true)
      raf.current = requestAnimationFrame(loop)
    },
    [enabled, loop],
  )

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current)
  }, [])

  return {
    progress,
    holding,
    handlers: {
      onPointerDown,
      onPointerUp: stop,
      onPointerLeave: stop,
      onPointerCancel: stop,
    },
  }
}

/* ------------------------------------------------------------------ */
/* Long press — context actions on grid icons and list rows            */
/* ------------------------------------------------------------------ */

export const useLongPress = (onLongPress: () => void, ms = 550) => {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  useEffect(() => clear, [clear])

  return {
    onPointerDown: () => {
      clear()
      timer.current = setTimeout(onLongPress, ms)
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
  }
}
