import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon, type IconName } from '../../ui/Icon'
import { Card, WButton, EmptyState } from '../../ui/primitives'
import { useWatchStore, selectUnreadCount } from '../../store/watchStore'
import type { NotificationType } from '../../watch/WatchState'

const META: Record<NotificationType, { icon: IconName; color: string }> = {
  safeZone: { icon: 'shield', color: '#EF4444' },
  hotel: { icon: 'bed', color: '#D39A4A' },
  navigation: { icon: 'navigation', color: '#38BDF8' },
  battery: { icon: 'battery', color: '#D39A4A' },
  emergency: { icon: 'sos', color: '#EF4444' },
  guide: { icon: 'sparkle', color: '#8B5CF6' },
}

export const NotificationsApp = () => {
  const notifications = useWatchStore((s) => s.notifications)
  const unread = useWatchStore(selectUnreadCount)
  const markRead = useWatchStore((s) => s.markNotificationRead)
  const markAll = useWatchStore((s) => s.markAllNotificationsRead)
  const clear = useWatchStore((s) => s.clearNotifications)
  const openApp = useWatchStore((s) => s.openApp)

  return (
    <AppShell
      title="Alerts & Notifications"
      accent="#EF4444"
      provenance="SIMULATED"
      actions={
        unread > 0 ? (
          <button
            type="button"
            onClick={markAll}
            className="tap rounded-full bg-white/6 px-2 py-1 text-[8.5px] font-bold tracking-[0.1em] text-[#8B95A7]"
          >
            READ ALL
          </button>
        ) : undefined
      }
    >
      {notifications.length === 0 ? (
        <EmptyState
          icon="bell"
          title="Nothing to read"
          message="Safe-zone, hotel and navigation alerts will appear here as the journey progresses."
        />
      ) : (
        <>
          <div className="flex items-center justify-between px-1">
            <span className="label-xs">{unread} unread</span>
            <button
              type="button"
              onClick={clear}
              className="tap text-[9px] font-semibold tracking-[0.08em] text-[#8B95A7] hover:text-[#EF4444]"
            >
              CLEAR ALL
            </button>
          </div>

          <div className="flex flex-col gap-1.5 pb-1">
            {notifications.map((n, i) => {
              const meta = META[n.type]
              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: Math.min(0.2, i * 0.04) }}
                >
                  <Card
                    className="px-2.5 py-2"
                    accent={n.read ? undefined : meta.color}
                    onClick={() => markRead(n.id)}
                  >
                    <div className="flex items-start gap-2.5">
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: `${meta.color}1F`, color: meta.color }}
                      >
                        <Icon name={meta.icon} size={15} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span
                            className="truncate text-[11.5px] font-bold"
                            style={{ color: n.read ? '#B9C2D0' : '#F5E9D0' }}
                          >
                            {n.title}
                          </span>
                          <span className="metric shrink-0 text-[8.5px] text-[#8B95A7]">{n.timestamp}</span>
                        </div>
                        <p className="mt-0.5 text-[9.5px] leading-relaxed text-[#8B95A7]">{n.message}</p>

                        {n.action && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              markRead(n.id)
                              openApp(n.action!.app)
                            }}
                            className="tap mt-1.5 rounded-full border px-2 py-[3px] text-[8.5px] font-bold tracking-[0.08em]"
                            style={{ borderColor: `${meta.color}55`, color: meta.color, background: `${meta.color}12` }}
                          >
                            {n.action.label.toUpperCase()}
                          </button>
                        )}
                      </div>

                      {!n.read && (
                        <span
                          className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: meta.color }}
                        />
                      )}
                    </div>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </>
      )}

      <div className="mt-auto pb-1">
        <WButton tone="neutral" variant="ghost" icon="gear" full size="sm" onClick={() => openApp('settings')}>
          Notification settings
        </WButton>
      </div>
    </AppShell>
  )
}
