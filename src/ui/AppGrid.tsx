import { memo } from 'react'
import { motion } from 'framer-motion'
import { Icon, type IconName } from './Icon'
import { appsForPage } from '../watch/WatchNavigation'
import { useWatchStore, selectUnreadCount } from '../store/watchStore'
import { useLongPress } from '../watch/WatchGestures'
import { tr } from '../data/translations'
import type { AppMeta } from '../watch/WatchOS'

const GridIcon = ({ app, index }: { app: AppMeta; index: number }) => {
  const openApp = useWatchStore((s) => s.openApp)
  const showToast = useWatchStore((s) => s.showToast)
  const lang = useWatchStore((s) => s.selectedLanguage)
  const unread = useWatchStore(selectUnreadCount)
  const flashlightOn = useWatchStore((s) => s.flashlightOn)

  // Long press surfaces a one-line explanation rather than opening the app.
  const longPress = useLongPress(() => showToast(app.label, 'info'))

  const badgeCount = app.id === 'notifications' ? unread : 0
  const active = app.id === 'flashlight' && flashlightOn

  return (
    <motion.button
      type="button"
      onClick={() => openApp(app.id)}
      {...longPress}
      initial={{ opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, delay: Math.min(0.18, index * 0.018), ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.88 }}
      className="flex flex-col items-center gap-1 outline-none"
      aria-label={app.label}
    >
      <span
        className="relative flex h-[46px] w-[46px] items-center justify-center rounded-[15px] border transition-colors duration-200"
        style={{
          background: active ? `${app.accent}30` : `linear-gradient(160deg, ${app.accent}26, ${app.accent}0D)`,
          borderColor: active ? app.accent : `${app.accent}3D`,
          color: app.accent,
          boxShadow: active ? `0 0 16px ${app.accent}55` : undefined,
        }}
      >
        <Icon name={app.icon as IconName} size={21} strokeWidth={1.7} />
        {badgeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[8px] font-bold text-white">
            {badgeCount}
          </span>
        )}
      </span>
      <span className="deva w-[62px] truncate text-center text-[8.5px] font-medium leading-tight text-[#B9C2D0]">
        {tr(app.short, lang)}
      </span>
    </motion.button>
  )
}

/** 4-column app grid for one home page (spec §12). */
export const AppGrid = memo(({ page }: { page: number }) => {
  const apps = appsForPage(page)
  return (
    <div className="grid grid-cols-4 gap-x-1 gap-y-3 px-1.5 pb-1">
      {apps.map((app, i) => (
        <GridIcon key={app.id} app={app} index={i} />
      ))}
    </div>
  )
})

AppGrid.displayName = 'AppGrid'
