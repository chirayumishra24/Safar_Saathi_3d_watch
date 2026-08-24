import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

/**
 * Screen transitions (spec §13): scale 0.94 -> fade -> translate -> scale 1.0
 * in 200–350 ms. Restrained on purpose — no bounce, no cartoon overshoot.
 */

const variants = {
  enter: { opacity: 0, scale: 0.94, y: 10 },
  center: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: -6 },
}

export const ScreenTransition = ({ id, children }: { id: string; children: ReactNode }) => (
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={id}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 flex flex-col"
    >
      {children}
    </motion.div>
  </AnimatePresence>
)

/** Horizontal page slide, used by the home grid pager. */
export const PageTransition = ({
  id,
  direction,
  children,
}: {
  id: string
  direction: number
  children: ReactNode
}) => (
  <AnimatePresence mode="wait" initial={false} custom={direction}>
    <motion.div
      key={id}
      custom={direction}
      initial={{ opacity: 0, x: direction * 34 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: direction * -24 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
    </motion.div>
  </AnimatePresence>
)

/** Staggered reveal for list content inside an app. */
export const Stagger = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
)
