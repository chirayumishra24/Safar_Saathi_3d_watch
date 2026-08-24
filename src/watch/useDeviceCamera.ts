import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Real device camera access for the AI Camera app.
 *
 * Asks the browser for permission on demand — never on page load — and hands
 * back a live MediaStream plus a frame grabber. Every failure path is
 * surfaced explicitly so the app can fall back to the offline demo library
 * instead of showing a dead viewfinder.
 *
 * getUserMedia requires a secure context, so this works on https and on
 * localhost, and reports `insecure` anywhere else.
 */

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'live'
  | 'denied'
  | 'unavailable'
  | 'insecure'
  | 'error'

export type DeviceCamera = {
  status: CameraStatus
  error: string | null
  videoRef: React.RefObject<HTMLVideoElement>
  start: () => Promise<void>
  stop: () => void
  /** Grabs the current frame as a JPEG data URL, or null if not live. */
  capture: (maxWidth?: number) => string | null
}

const isSecure = (): boolean =>
  typeof window !== 'undefined' &&
  (window.isSecureContext ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')

const supported = (): boolean =>
  typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

export const useDeviceCamera = (): DeviceCamera => {
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
  }, [])

  const start = useCallback(async () => {
    if (streamRef.current) return

    if (!supported()) {
      setStatus('unavailable')
      setError('This browser does not expose a camera API.')
      return
    }
    if (!isSecure()) {
      setStatus('insecure')
      setError('Camera access needs HTTPS or localhost.')
      return
    }

    setStatus('requesting')
    setError(null)

    try {
      // Prefer the rear camera on a phone or tablet; fall back to any camera.
      const stream = await navigator.mediaDevices
        .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
        .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }))

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play().catch(() => undefined)
      }
      setStatus('live')
    } catch (e) {
      const name = e instanceof DOMException ? e.name : ''
      if (name === 'NotAllowedError' || name === 'SecurityError') {
        setStatus('denied')
        setError('Camera permission was declined.')
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        setStatus('unavailable')
        setError('No camera was found on this device.')
      } else {
        setStatus('error')
        setError('The camera could not be started.')
      }
    }
  }, [])

  const capture = useCallback((maxWidth = 640): string | null => {
    const video = videoRef.current
    if (!video || !streamRef.current || video.videoWidth === 0) return null

    const scale = Math.min(1, maxWidth / video.videoWidth)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(video.videoWidth * scale)
    canvas.height = Math.round(video.videoHeight * scale)

    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

    // JPEG keeps the upload small enough for a fast round trip.
    return canvas.toDataURL('image/jpeg', 0.82)
  }, [])

  // Always release the camera when the app closes — the indicator light
  // staying on after the user leaves the screen would be unacceptable.
  useEffect(() => stop, [stop])

  return { status, error, videoRef, start, stop, capture }
}
