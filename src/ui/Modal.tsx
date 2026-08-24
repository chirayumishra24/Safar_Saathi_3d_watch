import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { Icon } from './Icon'

/** In-screen sheet. Stays inside the watch bezel — never a browser dialog. */
export const Modal = ({
  open,
  title,
  onClose,
  children,
  accent = '#D39A4A',
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  accent?: string
}) => (
  <AnimatePresence>
    {open && (
      <motion.div
        className="absolute inset-0 z-50 flex flex-col justify-end"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
      >
        <div className="absolute inset-0 bg-black/62 backdrop-blur-[2px]" onClick={onClose} />
        <motion.div
          className="relative max-h-[82%] overflow-hidden rounded-t-[30px] border-t border-white/10 bg-[#11151C] pb-3"
          initial={{ y: 60 }}
          animate={{ y: 0 }}
          exit={{ y: 60 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center justify-between px-4 pb-1.5 pt-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em]" style={{ color: accent }}>
              {title}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="tap flex h-6 w-6 items-center justify-center rounded-full bg-white/8 text-[#F5E9D0]/70"
            >
              <Icon name="close" size={11} strokeWidth={2.2} />
            </button>
          </div>
          <div className="screen-scroll max-h-[300px] px-3 pb-2">{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
)

/** Transient toast pinned to the top of the screen. */
export const Toast = ({
  text,
  tone,
}: {
  text: string
  tone: 'info' | 'warn' | 'danger'
}) => {
  const color = tone === 'danger' ? '#EF4444' : tone === 'warn' ? '#D39A4A' : '#38BDF8'
  return (
    <motion.div
      initial={{ opacity: 0, y: -14, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute left-1/2 top-9 z-[70] w-[86%] -translate-x-1/2 rounded-2xl border px-3 py-2 text-center text-[10.5px] font-semibold leading-snug backdrop-blur-md"
      style={{ borderColor: `${color}55`, background: 'rgba(10,11,15,0.88)', color }}
    >
      {text}
    </motion.div>
  )
}
