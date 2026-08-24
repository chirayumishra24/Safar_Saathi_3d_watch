import type { AppId } from './WatchState'
import { APPS, appMeta, HOME_PAGES } from './WatchOS'

/** Apps shown on a given home grid page, in registry order. */
export const appsForPage = (page: number) => APPS.filter((a) => a.page === page)

export const pageIndicators = Array.from({ length: HOME_PAGES }, (_, i) => i)

/** Title bar text for an open app, translated by the caller if needed. */
export const appTitle = (app: AppId): string => appMeta(app).label.toUpperCase()

/**
 * Apps that own the full screen and suppress the standard back chrome —
 * an active emergency or the flashlight must not be dismissed by accident.
 */
export const isImmersive = (app: AppId | null, sosActive: boolean, flashlight: boolean): boolean =>
  (app === 'sos' && sosActive) || (app === 'flashlight' && flashlight)

/** Cross-app jumps used by "Navigate", "Show Route" and notification actions. */
export type CrossAppIntent =
  | { app: 'navigation'; destinationId: string }
  | { app: AppId; destinationId?: undefined }

export const intentToNavigate = (destinationId: string): CrossAppIntent => ({
  app: 'navigation',
  destinationId,
})
