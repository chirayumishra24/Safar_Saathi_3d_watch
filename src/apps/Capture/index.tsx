import { AnimatePresence, motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton, EmptyState } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { byId } from '../../data/destinations'
import { playTone } from '../../watch/WatchAudio'

export const CaptureApp = () => {
  const cap = useWatchStore((s) => s.cap)
  const capturePhoto = useWatchStore((s) => s.capturePhoto)
  const deletePhoto = useWatchStore((s) => s.deletePhoto)
  const destinationId = useWatchStore((s) => s.destinationId)
  const currentLocation = useWatchStore((s) => s.currentLocation)
  const soundEnabled = useWatchStore((s) => s.soundEnabled)
  const showToast = useWatchStore((s) => s.showToast)

  const framed = byId(destinationId)
  const last = cap.photos.find((p) => p.id === cap.lastId) ?? cap.photos[0]

  const shoot = () => {
    if (soundEnabled) playTone('shutter')
    capturePhoto(destinationId)
  }

  return (
    <AppShell title="Capture & Share" accent="#8B5CF6" provenance="SIMULATED">
      <div
        className="relative h-[136px] w-full overflow-hidden rounded-2xl border border-white/10"
        style={{ background: framed.image }}
      >
        <svg viewBox="0 0 200 110" className="absolute bottom-0 h-full w-full opacity-30">
          <path d="M28 110V56l18-14 18 14v54Z" fill="#0A0B0F" />
          <path d="M74 110V38l26-19 26 19v72Z" fill="#0A0B0F" />
          <path d="M140 110V62l16-12 16 12v48Z" fill="#0A0B0F" />
        </svg>

        {/* rule-of-thirds guides */}
        <div className="pointer-events-none absolute inset-0">
          {[33.3, 66.6].map((p) => (
            <span key={`v${p}`} className="absolute top-0 h-full w-px bg-white/10" style={{ left: `${p}%` }} />
          ))}
          {[33.3, 66.6].map((p) => (
            <span key={`h${p}`} className="absolute left-0 h-px w-full bg-white/10" style={{ top: `${p}%` }} />
          ))}
        </div>

        <div className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-[3px] text-[8px] font-bold tracking-[0.1em] text-[#F5E9D0]">
          {currentLocation.toUpperCase()}
        </div>

        <AnimatePresence>
          {cap.flashing && <motion.div className="absolute inset-0 bg-white flash-white" exit={{ opacity: 0 }} />}
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={shoot}
        aria-label="Capture photo"
        className="tap mx-auto flex h-14 w-14 items-center justify-center rounded-full border-[3px] border-[#8B5CF6] bg-[#8B5CF6]/16 text-[#8B5CF6]"
      >
        <Icon name="shutter" size={24} strokeWidth={1.7} />
      </button>

      {cap.photos.length === 0 ? (
        <EmptyState
          icon="shutter"
          title="No photos yet"
          message="Press the shutter to capture the view. Photos stay on the watch in this demo."
        />
      ) : (
        <>
          {last && (
            <Card className="flex items-center gap-2.5 px-2.5 py-2" accent="#8B5CF6">
              <div
                className="h-11 w-11 shrink-0 rounded-xl border border-white/10"
                style={{ background: byId(last.destinationId).image }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-bold text-[#22C55E]">PHOTO CAPTURED</div>
                <div className="truncate text-[9.5px] text-[#8B95A7]">
                  {byId(last.destinationId).name} · {last.time}
                </div>
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => showToast('Shared to paired phone — simulated', 'info')}
                  aria-label="Share photo"
                  className="tap flex h-7 w-7 items-center justify-center rounded-full bg-white/7 text-[#8B5CF6]"
                >
                  <Icon name="share" size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => deletePhoto(last.id)}
                  aria-label="Delete photo"
                  className="tap flex h-7 w-7 items-center justify-center rounded-full bg-white/7 text-[#EF4444]"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
            </Card>
          )}

          <div className="label-xs px-1">Gallery · {cap.photos.length}</div>
          <div className="grid grid-cols-4 gap-1.5 pb-1">
            {cap.photos.map((p) => (
              <motion.button
                key={p.id}
                type="button"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                onClick={() => deletePhoto(p.id)}
                title="Tap to delete"
                className="tap aspect-square rounded-xl border border-white/10"
                style={{ background: byId(p.destinationId).image }}
              />
            ))}
          </div>
        </>
      )}

      <div className="mt-auto pb-1">
        <WButton tone="ai" variant="ghost" icon="info" full size="sm">
          Photos are local to this demo — nothing is uploaded
        </WButton>
      </div>
    </AppShell>
  )
}
