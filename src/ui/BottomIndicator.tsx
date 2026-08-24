import { memo } from 'react'
import { useWatchStore } from '../store/watchStore'
import { HOME_PAGES } from '../watch/WatchOS'

/** Page dots on home, and a home-affordance bar inside apps. */
export const BottomIndicator = memo(() => {
  const currentScreen = useWatchStore((s) => s.currentScreen)
  const homePage = useWatchStore((s) => s.homePage)
  const setHomePage = useWatchStore((s) => s.setHomePage)
  const goHome = useWatchStore((s) => s.goHome)

  if (currentScreen === 'home') {
    return (
      <div className="relative z-40 flex shrink-0 items-center justify-center gap-1.5 pb-3 pt-1.5">
        {Array.from({ length: HOME_PAGES }, (_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to page ${i + 1}`}
            onClick={() => setHomePage(i)}
            className="rounded-full transition-all duration-250"
            style={{
              width: i === homePage ? 16 : 5,
              height: 5,
              background: i === homePage ? '#D39A4A' : 'rgba(245,233,208,0.25)',
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="relative z-40 flex shrink-0 items-center justify-center pb-2.5 pt-1.5">
      <button
        type="button"
        aria-label="Return to home screen"
        onClick={goHome}
        className="h-[4px] w-[92px] rounded-full bg-[#F5E9D0]/30 transition-all duration-200 hover:bg-[#D39A4A]/70"
      />
    </div>
  )
})

BottomIndicator.displayName = 'BottomIndicator'
