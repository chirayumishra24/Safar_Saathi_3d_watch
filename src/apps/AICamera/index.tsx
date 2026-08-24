import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { CAMERA_TARGETS, CAMERA_PHASES, cameraLabel, isKnownTarget } from '../../simulation/CameraSimulator'
import { byId } from '../../data/destinations'
import { dispatch } from '../../watch/WatchEvents'
import { useDeviceCamera } from '../../watch/useDeviceCamera'
import { identifyLandmarkLive, isGroqConfigured } from '../../services/groq'

/* ------------------------------------------------------------------ */
/* Viewfinder                                                          */
/* ------------------------------------------------------------------ */

const Reticle = ({ scanning, accent }: { scanning: boolean; accent: string }) => {
  const corners = [
    'left-2 top-2 border-l-2 border-t-2 rounded-tl-lg',
    'right-2 top-2 border-r-2 border-t-2 rounded-tr-lg',
    'left-2 bottom-2 border-l-2 border-b-2 rounded-bl-lg',
    'right-2 bottom-2 border-r-2 border-b-2 rounded-br-lg',
  ]
  return (
    <>
      {corners.map((c) => (
        <motion.span
          key={c}
          className={`absolute h-6 w-6 ${c}`}
          style={{ borderColor: scanning ? accent : 'rgba(245,233,208,0.5)' }}
          animate={scanning ? { opacity: [0.4, 1, 0.4] } : { opacity: 0.7 }}
          transition={{ duration: 1.1, repeat: scanning ? Infinity : 0 }}
        />
      ))}
      {scanning && (
        <motion.div
          className="absolute inset-x-3 h-[2px] rounded-full"
          style={{ background: `linear-gradient(90deg,transparent,${accent},transparent)` }}
          animate={{ top: ['12%', '84%', '12%'] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
    </>
  )
}

/** Gradient stand-in used by the offline demo library. */
const DemoPlate = ({ image }: { image: string }) => (
  <div className="absolute inset-0" style={{ background: image }}>
    <svg viewBox="0 0 200 120" className="absolute bottom-0 left-0 h-full w-full opacity-30">
      <path d="M20 120V62l12-10 12 10v58Z" fill="#0A0B0F" />
      <path d="M56 120V44l22-16 22 16v76Z" fill="#0A0B0F" />
      <path d="M112 120V56l14-11 14 11v64Z" fill="#0A0B0F" />
      <path d="M148 120V72l16-12 16 12v48Z" fill="#0A0B0F" />
      <rect x="0" y="112" width="200" height="8" fill="#0A0B0F" />
    </svg>
  </div>
)

/* ------------------------------------------------------------------ */

export const AICameraApp = () => {
  const camera = useWatchStore((s) => s.camera)
  const setStatus = useWatchStore((s) => s.setCameraStatus)
  const setTarget = useWatchStore((s) => s.setCameraTarget)
  const setError = useWatchStore((s) => s.setCameraError)
  const setMode = useWatchStore((s) => s.setCameraMode)
  const setLiveReading = useWatchStore((s) => s.setLiveReading)
  const resetCamera = useWatchStore((s) => s.resetCamera)
  const openApp = useWatchStore((s) => s.openApp)
  const setDestination = useWatchStore((s) => s.setDestination)
  const showToast = useWatchStore((s) => s.showToast)
  const network = useWatchStore((s) => s.network)

  const device = useDeviceCamera()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [liveError, setLiveError] = useState<string | null>(null)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout)
    },
    [],
  )

  const visionReady = isGroqConfigured() && network === 'online'
  const target = byId(camera.targetId)
  const scanning = camera.status === 'scanning' || camera.status === 'identifying'
  const liveMode = camera.mode === 'live' && device.status === 'live'

  /* --- enabling the real camera --------------------------------------- */

  const enableCamera = async () => {
    await device.start()
    // `device.status` is stale in this closure; read the settled value instead.
    setMode('live')
  }

  useEffect(() => {
    if (camera.mode !== 'live') return
    if (device.status === 'denied' || device.status === 'unavailable' || device.status === 'insecure' || device.status === 'error') {
      setMode('demo')
      showToast(device.error ?? 'Camera unavailable — using demo library', 'warn')
    }
  }, [camera.mode, device.status, device.error, setMode, showToast])

  const disableCamera = () => {
    device.stop()
    setMode('demo')
  }

  /* --- scanning -------------------------------------------------------- */

  const scanDemo = () => {
    if (!isKnownTarget(camera.targetId)) {
      setError('Select a monument from the demo library.')
      return
    }
    dispatch({ type: 'CAMERA_SCAN', targetId: camera.targetId })
    timers.current.forEach(clearTimeout)
    timers.current = []
    let offset = 0
    CAMERA_PHASES.forEach((p) => {
      timers.current.push(setTimeout(() => setStatus(p.status), offset))
      offset += p.duration
    })
  }

  const scanLive = async () => {
    const frame = device.capture()
    if (!frame) {
      showToast('Could not read a frame from the camera', 'warn')
      return
    }
    setLiveError(null)
    dispatch({ type: 'CAMERA_SCAN', targetId: 'live-frame' })
    setStatus('scanning')
    timers.current.push(setTimeout(() => setStatus('identifying'), 700))

    const result = await identifyLandmarkLive(frame)
    timers.current.forEach(clearTimeout)
    timers.current = []

    if (result.ok) {
      setLiveReading(result.data, frame)
      return
    }
    setLiveError(result.message)
    // Recognition failed; drop back to the offline library rather than lying.
    setStatus('ready')
    showToast('Vision service unavailable — using demo library', 'warn')
    setMode('demo')
  }

  const scan = () => {
    if (scanning) return
    if (liveMode && visionReady) void scanLive()
    else scanDemo()
  }

  /* --- result ---------------------------------------------------------- */

  const reading = camera.liveResult
  const showLiveResult = camera.status === 'result' && reading !== null
  const showDemoResult = camera.status === 'result' && reading === null

  const accent = '#8B5CF6'

  return (
    <AppShell
      title="AI Camera"
      accent={accent}
      provenance={liveMode && visionReady ? 'LIVE AI' : 'SIMULATED'}
      actions={
        <button
          type="button"
          onClick={liveMode ? disableCamera : () => void enableCamera()}
          className="tap rounded-full bg-white/6 px-2 py-1 text-[8.5px] font-bold tracking-[0.1em]"
          style={{ color: liveMode ? '#22C55E' : '#8B95A7' }}
        >
          {liveMode ? 'LIVE' : 'DEMO'}
        </button>
      }
    >
      {camera.status === 'error' ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-[#8B95A7]">
            <Icon name="camera" size={20} />
          </div>
          <div className="text-[13px] font-semibold text-[#F5E9D0]">No target selected</div>
          <div className="text-[10.5px] leading-relaxed text-[#8B95A7]">
            {camera.error ?? 'Select a monument from the demo library.'}
          </div>
          <WButton tone="ai" size="sm" onClick={() => setPickerOpen(true)}>
            Open demo library
          </WButton>
        </div>
      ) : (
        <>
          <div
            className="relative h-[150px] w-full overflow-hidden rounded-2xl border border-white/10"
            style={{ background: '#05070A' }}
          >
            {/* The video element must stay mounted so the ref survives status flips. */}
            <video
              ref={device.videoRef}
              playsInline
              muted
              className="absolute inset-0 h-full w-full object-cover"
              style={{ opacity: liveMode ? 1 : 0 }}
            />

            {!liveMode && <DemoPlate image={target.image} />}

            {camera.frame && camera.status === 'result' && (
              <img src={camera.frame} alt="Captured frame" className="absolute inset-0 h-full w-full object-cover" />
            )}

            <Reticle scanning={scanning} accent={accent} />

            {device.status === 'requesting' && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-[10px] font-semibold tracking-[0.1em] text-[#8B5CF6]">
                REQUESTING CAMERA…
              </div>
            )}

            {liveMode && (
              <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-[3px] text-[8px] font-bold tracking-[0.1em] text-[#22C55E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
                LIVE CAMERA
              </span>
            )}
          </div>

          {/* enable prompt */}
          {!liveMode && device.status !== 'requesting' && (
            <button
              type="button"
              onClick={() => void enableCamera()}
              className="tap flex items-center gap-2 rounded-xl border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-2.5 py-2 text-left"
            >
              <Icon name="camera" size={15} className="text-[#8B5CF6]" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#F5E9D0]">Use this device&rsquo;s camera</div>
                <div className="truncate text-[9px] text-[#8B95A7]">
                  {device.error ?? 'Your browser will ask for permission'}
                </div>
              </div>
              <Icon name="chevron-right" size={12} className="text-[#8B5CF6]" strokeWidth={2.2} />
            </button>
          )}

          <div className="flex items-center justify-between px-1">
            <span
              className="text-[10px] font-bold tracking-[0.14em]"
              style={{ color: camera.status === 'result' ? '#22C55E' : accent }}
            >
              {cameraLabel(camera.status)}
            </span>
            {!liveMode && (
              <button
                type="button"
                onClick={() => setPickerOpen((o) => !o)}
                className="tap flex items-center gap-1 text-[9.5px] font-semibold text-[#8B95A7]"
              >
                {target.name}
                <Icon name={pickerOpen ? 'chevron-up' : 'chevron-down'} size={11} strokeWidth={2.2} />
              </button>
            )}
          </div>

          <AnimatePresence>
            {pickerOpen && !liveMode && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 gap-1.5 pb-1">
                  {CAMERA_TARGETS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTarget(t.id)
                        setPickerOpen(false)
                      }}
                      className="tap rounded-xl border px-2 py-1.5 text-left text-[10px] font-semibold"
                      style={{
                        borderColor: t.id === camera.targetId ? '#8B5CF666' : 'rgba(255,255,255,0.08)',
                        background: t.id === camera.targetId ? 'rgba(139,92,246,0.12)' : 'rgba(255,255,255,0.025)',
                        color: t.id === camera.targetId ? '#F5E9D0' : '#B9C2D0',
                      }}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {liveError && (
            <div className="rounded-xl border border-[#D39A4A]/30 bg-[#D39A4A]/8 px-2.5 py-1.5 text-[9px] leading-relaxed text-[#D39A4A]">
              {liveError}
            </div>
          )}

          <AnimatePresence mode="wait">
            {showLiveResult && (
              <motion.div
                key="live-result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card className="px-3 py-2.5" accent={accent}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="min-w-0 text-[15px] font-extrabold tracking-[0.02em] text-[#F5E9D0]">
                      {reading.name.toUpperCase()}
                    </h3>
                    <span className="metric shrink-0 rounded-full bg-[#8B5CF6]/18 px-2 py-1 text-[10px] text-[#8B5CF6]">
                      {reading.confidence}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-[#B9C2D0]">{reading.description}</p>
                  <p className="mt-1.5 text-[8px] font-bold tracking-[0.12em] text-[#8B5CF6]/70">
                    IDENTIFIED BY LIVE VISION MODEL
                  </p>
                </Card>
              </motion.div>
            )}

            {showDemoResult && (
              <motion.div
                key="demo-result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card className="px-3 py-2.5" accent={accent}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-extrabold tracking-[0.04em] text-[#F5E9D0]">
                        {target.name.toUpperCase()}
                      </h3>
                      <p className="mt-0.5 text-[10px] italic text-[#8B5CF6]">{target.tagline}</p>
                    </div>
                    <span className="metric shrink-0 rounded-full bg-[#8B5CF6]/18 px-2 py-1 text-[10px] text-[#8B5CF6]">
                      {camera.confidence}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-[#B9C2D0]">{target.description}</p>
                  <div className="mt-2 flex gap-3 text-[9px] text-[#8B95A7]">
                    <span className="flex items-center gap-1">
                      <Icon name="clock" size={10} /> {target.openHours}
                    </span>
                    <span className="flex items-center gap-1">
                      <Icon name="coins" size={10} /> {target.ticket}
                    </span>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-auto flex gap-2 pb-1 pt-1">
            {camera.status === 'result' ? (
              <>
                <WButton tone="neutral" variant="outline" icon="camera" full onClick={resetCamera}>
                  RESCAN
                </WButton>
                <WButton
                  tone="nav"
                  icon="navigation"
                  full
                  onClick={() => {
                    if (!reading) setDestination(target.id)
                    openApp('navigation')
                  }}
                >
                  NAVIGATE
                </WButton>
              </>
            ) : (
              <WButton tone="ai" icon="camera" full size="lg" onClick={scan} disabled={scanning}>
                {scanning ? cameraLabel(camera.status) : liveMode && visionReady ? 'IDENTIFY WHAT I SEE' : 'SCAN MONUMENT'}
              </WButton>
            )}
          </div>

          {liveMode && !visionReady && (
            <p className="pb-1 text-center text-[8.5px] leading-relaxed text-[#8B95A7]">
              Live camera is on, but no vision model is configured — scanning falls back to the demo library.
            </p>
          )}
        </>
      )}
    </AppShell>
  )
}
