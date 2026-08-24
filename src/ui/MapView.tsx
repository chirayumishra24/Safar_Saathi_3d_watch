import { memo } from 'react'
import { pointOnRoute, routePath, SAFE_ZONE } from '../simulation/GPSSimulator'
import type { Destination } from '../data/destinations'

const W = 320
const H = 180

/** Decorative street grid — deliberately abstract, not a real basemap. */
const STREETS = [
  'M -10 132 L 340 96',
  'M -10 60 L 340 118',
  'M 54 -10 L 96 190',
  'M 168 -10 L 142 190',
  'M 250 -10 L 276 190',
  'M -10 158 L 340 150',
]

type Props = {
  destination: Destination
  progress: number
  /** draws the geofence ring and shades a breach */
  showSafeZone?: boolean
  breached?: boolean
  /** animates the dashed route while a route is live */
  active?: boolean
  height?: number
  label?: string
}

export const MapView = memo(
  ({ destination, progress, showSafeZone, breached, active, height = 150, label }: Props) => {
    const route = destination.route
    const path = routePath(route, W, H)
    const me = pointOnRoute(route, progress)
    const end = route[route.length - 1]

    return (
      <div
        className="relative w-full overflow-hidden rounded-2xl border border-white/8"
        style={{ height, background: 'linear-gradient(165deg,#0F141C 0%,#0A0D13 100%)' }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="routeGrad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>
            <radialGradient id="zoneGrad">
              <stop offset="60%" stopColor={breached ? '#EF4444' : '#22C55E'} stopOpacity="0.03" />
              <stop offset="100%" stopColor={breached ? '#EF4444' : '#22C55E'} stopOpacity="0.14" />
            </radialGradient>
          </defs>

          {STREETS.map((d, i) => (
            <path key={i} d={d} stroke="rgba(245,233,208,0.07)" strokeWidth={i % 3 === 0 ? 5 : 2.5} fill="none" />
          ))}

          {showSafeZone && (
            <>
              <circle
                cx={SAFE_ZONE.cx * W}
                cy={SAFE_ZONE.cy * H}
                r={SAFE_ZONE.r * W}
                fill="url(#zoneGrad)"
                stroke={breached ? '#EF4444' : '#22C55E'}
                strokeOpacity={0.5}
                strokeWidth={1.4}
                strokeDasharray="6 5"
              />
              <text
                x={SAFE_ZONE.cx * W}
                y={(SAFE_ZONE.cy - SAFE_ZONE.r) * H - 5}
                textAnchor="middle"
                fontSize="7.5"
                letterSpacing="1.4"
                fill={breached ? '#EF4444' : '#22C55E'}
                opacity={0.85}
                fontWeight="700"
              >
                {breached ? 'SAFE ZONE EXIT' : 'SAFE ZONE'}
              </text>
            </>
          )}

          {/* full route, then the travelled portion drawn brightly on top */}
          <path d={path} stroke="rgba(56,189,248,0.22)" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d={path}
            stroke="url(#routeGrad)"
            strokeWidth={3.2}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="10 6"
            className={active ? 'route-dash' : undefined}
            opacity={0.95}
          />

          {/* destination pin */}
          <g transform={`translate(${end[0] * W} ${end[1] * H})`}>
            <circle r="8.5" fill="#38BDF8" opacity="0.18" />
            <circle r="4.2" fill="#38BDF8" />
            <circle r="1.7" fill="#0A0B0F" />
          </g>

          {/* current position */}
          <g transform={`translate(${me.x * W} ${me.y * H})`}>
            <circle r="11" fill={breached ? '#EF4444' : '#22C55E'} opacity="0.14" />
            <circle r="6" fill={breached ? '#EF4444' : '#22C55E'} opacity="0.3" />
            <circle r="3.6" fill={breached ? '#EF4444' : '#22C55E'} stroke="#0A0B0F" strokeWidth="1.2" />
          </g>
        </svg>

        {label && (
          <div className="absolute bottom-1.5 left-2 rounded-full bg-black/55 px-2 py-[3px] text-[8px] font-bold tracking-[0.12em] text-[#B9C2D0] backdrop-blur-sm">
            {label}
          </div>
        )}
      </div>
    )
  },
)

MapView.displayName = 'MapView'
