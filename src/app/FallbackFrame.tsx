import { WatchUI } from '../ui/WatchUI'
import { Icon } from '../ui/Icon'
import { pressCrown, pressSideButton, pressSosControl } from '../watch/WatchActions'

/**
 * 2D fallback (spec §44). If WebGL is unavailable the demonstration still
 * runs — the watch OS is plain DOM, so it drops into a CSS bezel with the
 * three physical controls rendered as buttons.
 */
export const FallbackFrame = ({ reason }: { reason: string }) => (
  <div className="flex h-full w-full flex-col items-center justify-center gap-5 px-6">
    <div className="flex items-center gap-2 rounded-full border border-[#D39A4A]/25 bg-[#D39A4A]/8 px-3 py-1.5 text-[10px] font-semibold tracking-[0.1em] text-[#D39A4A]">
      <Icon name="info" size={12} />
      {reason} — running the watch in 2D mode
    </div>

    <div className="relative flex items-center">
      {/* left flank controls */}
      <div className="flex flex-col gap-3 pr-1">
        <button
          type="button"
          onClick={pressSosControl}
          className="h-9 w-3 rounded-l-md bg-[#C43A34] transition-colors hover:bg-[#EF4444]"
          aria-label="SOS control"
        />
      </div>

      <div
        className="rounded-[54px] p-2.5"
        style={{
          background: 'linear-gradient(150deg,#D6AC70,#8A6A38 55%,#4A3819)',
          boxShadow: '0 30px 70px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.35)',
        }}
      >
        <WatchUI />
      </div>

      {/* right flank controls */}
      <div className="flex flex-col gap-3 pl-1">
        <button
          type="button"
          onClick={pressCrown}
          className="h-7 w-3.5 rounded-r-md bg-[#D6AC70] transition-colors hover:bg-[#F0C88A]"
          aria-label="Digital crown"
        />
        <button
          type="button"
          onClick={pressSideButton}
          className="h-11 w-3 rounded-r-md bg-[#D6AC70] transition-colors hover:bg-[#F0C88A]"
          aria-label="Side button"
        />
      </div>
    </div>

    <p className="text-[9.5px] tracking-[0.14em] text-[#F5E9D0]/30">
      CROWN = HOME · SIDE BUTTON = BACK · RED CONTROL = SOS
    </p>
  </div>
)
