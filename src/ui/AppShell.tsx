import type { ReactNode } from 'react'
import { Icon } from './Icon'
import { Badge } from './primitives'
import { useWatchStore } from '../store/watchStore'
import { tr } from '../data/translations'
import type { Provenance } from '../watch/WatchState'

/**
 * Standard app chrome: back affordance, title, provenance badge, scroll body.
 * Every app uses it so navigation behaves identically everywhere (spec §13).
 */
export const AppShell = ({
  title,
  accent = '#D39A4A',
  provenance,
  children,
  actions,
  noScroll,
}: {
  title: string
  accent?: string
  provenance?: Provenance
  children: ReactNode
  actions?: ReactNode
  noScroll?: boolean
}) => {
  const back = useWatchStore((s) => s.back)
  const lang = useWatchStore((s) => s.selectedLanguage)

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-2 px-3 pb-2 pt-1">
        <button
          type="button"
          aria-label="Back"
          onClick={back}
          className="tap flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/6 text-[#F5E9D0]/80 hover:bg-white/12"
        >
          <Icon name="chevron-left" size={14} strokeWidth={2.1} />
        </button>
        <h2
          className="min-w-0 flex-1 truncate text-[11px] font-bold uppercase tracking-[0.14em] deva"
          style={{ color: accent }}
        >
          {tr(title, lang)}
        </h2>
        {actions}
        {provenance && <Badge kind={provenance} />}
      </div>

      <div className={`flex min-h-0 flex-1 flex-col gap-2 px-3 pb-1 ${noScroll ? 'overflow-hidden' : 'screen-scroll'}`}>
        {children}
      </div>
    </div>
  )
}
