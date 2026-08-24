import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { WButton } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'

/**
 * Flashlight (spec §30). When on, the whole display becomes the light source —
 * the 3D layer picks the same flag up and emits real light from the watch face.
 */
export const FlashlightApp = () => {
  const on = useWatchStore((s) => s.flashlightOn)
  const toggle = useWatchStore((s) => s.toggleFlashlight)
  const back = useWatchStore((s) => s.back)

  if (on) {
    return (
      <motion.button
        type="button"
        onClick={toggle}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="absolute inset-0 z-[65] flex flex-col items-center justify-center gap-2"
        style={{ background: '#FFFFFF' }}
        aria-label="Turn flashlight off"
      >
        <Icon name="torch" size={38} className="text-[#0A0B0F]" strokeWidth={1.5} />
        <span className="text-[13px] font-extrabold tracking-[0.2em] text-[#0A0B0F]">FLASHLIGHT ON</span>
        <span className="text-[9.5px] font-semibold tracking-[0.1em] text-[#0A0B0F]/55">TAP ANYWHERE TO TURN OFF</span>
      </motion.button>
    )
  }

  return (
    <AppShell title="Flashlight" accent="#F5E9D0" provenance="LIVE PROTOTYPE" noScroll>
      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        <button
          type="button"
          onClick={toggle}
          aria-label="Turn flashlight on"
          className="tap flex h-[120px] w-[120px] flex-col items-center justify-center gap-1.5 rounded-full border-2 border-[#F5E9D0]/30 bg-[#F5E9D0]/6 text-[#F5E9D0]"
        >
          <Icon name="torch" size={38} strokeWidth={1.5} />
          <span className="text-[10px] font-bold tracking-[0.16em]">OFF</span>
        </button>

        <p className="px-8 text-center text-[10px] leading-relaxed text-[#8B95A7]">
          Turns the display into a full-brightness torch for dark stairwells and unlit heritage lanes.
        </p>
      </div>

      <div className="pb-1">
        <WButton tone="neutral" variant="outline" icon="chevron-left" full size="sm" onClick={back}>
          BACK
        </WButton>
      </div>
    </AppShell>
  )
}
