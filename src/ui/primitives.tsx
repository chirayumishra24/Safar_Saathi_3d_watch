import { memo, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import type { Provenance } from '../watch/WatchState'

/* ------------------------------------------------------------------ */
/* Provenance badge — spec §53 demands the simulator never overclaims   */
/* ------------------------------------------------------------------ */

const PROVENANCE_COLOR: Record<Provenance, string> = {
  'LIVE PROTOTYPE': '#22C55E',
  'LIVE AI': '#8B5CF6',
  SIMULATED: '#38BDF8',
  'DEMO DATA': '#8B95A7',
  FUTURE: '#C85A32',
}

export const Badge = memo(({ kind }: { kind: Provenance }) => (
  <span className="badge" style={{ color: PROVENANCE_COLOR[kind] }}>
    {kind}
  </span>
))
Badge.displayName = 'Badge'

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type ButtonProps = {
  children: ReactNode
  onClick?: () => void
  icon?: IconName
  tone?: 'gold' | 'nav' | 'sos' | 'success' | 'ai' | 'neutral'
  variant?: 'solid' | 'outline' | 'ghost'
  full?: boolean
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
}

const TONES: Record<NonNullable<ButtonProps['tone']>, string> = {
  gold: '#D39A4A',
  nav: '#38BDF8',
  sos: '#EF4444',
  success: '#22C55E',
  ai: '#8B5CF6',
  neutral: '#8B95A7',
}

export const WButton = ({
  children,
  onClick,
  icon,
  tone = 'gold',
  variant = 'solid',
  full,
  size = 'md',
  disabled,
}: ButtonProps) => {
  const color = TONES[tone]
  const pad = size === 'sm' ? '7px 12px' : size === 'lg' ? '14px 20px' : '10px 16px'
  const fontSize = size === 'sm' ? 10 : size === 'lg' ? 13 : 11.5

  const style =
    variant === 'solid'
      ? { background: color, color: '#0A0B0F', border: `1px solid ${color}` }
      : variant === 'outline'
        ? { background: `${color}1A`, color, border: `1px solid ${color}66` }
        : { background: 'rgba(255,255,255,0.05)', color, border: '1px solid rgba(255,255,255,0.08)' }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-btn inline-flex items-center justify-center gap-1.5"
      style={{
        ...style,
        padding: pad,
        fontSize,
        width: full ? '100%' : undefined,
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      {icon && <Icon name={icon} size={fontSize + 3} />}
      <span>{children}</span>
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Cards, rows, tiles                                                  */
/* ------------------------------------------------------------------ */

export const Card = ({
  children,
  className = '',
  accent,
  onClick,
}: {
  children: ReactNode
  className?: string
  accent?: string
  onClick?: () => void
}) => (
  <div
    className={`w-card ${onClick ? 'tap cursor-pointer' : ''} ${className}`}
    onClick={onClick}
    style={accent ? { borderColor: `${accent}44`, background: `linear-gradient(180deg, ${accent}18, ${accent}06)` } : undefined}
  >
    {children}
  </div>
)

export const SectionLabel = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="flex items-center justify-between px-1 pb-1.5 pt-0.5">
    <span className="label-xs">{children}</span>
    {right}
  </div>
)

export const StatTile = ({
  label,
  value,
  unit,
  icon,
  accent = '#D39A4A',
  pulse,
}: {
  label: string
  value: string | number
  unit?: string
  icon?: IconName
  accent?: string
  pulse?: boolean
}) => (
  <Card className="flex-1 px-3 py-2.5">
    <div className="mb-1 flex items-center gap-1.5" style={{ color: accent }}>
      {icon && <Icon name={icon} size={12} className={pulse ? 'heart-beat' : ''} />}
      <span className="label-xs" style={{ color: accent, opacity: 0.85 }}>
        {label}
      </span>
    </div>
    <div className="flex items-baseline gap-1">
      <span className="metric text-[26px]" style={{ color: '#F5E9D0' }}>
        {value}
      </span>
      {unit && <span className="text-[10px] font-semibold text-[#8B95A7]">{unit}</span>}
    </div>
  </Card>
)

export const ListRow = ({
  title,
  subtitle,
  right,
  icon,
  accent = '#D39A4A',
  onClick,
  done,
}: {
  title: string
  subtitle?: string
  right?: ReactNode
  icon?: IconName
  accent?: string
  onClick?: () => void
  done?: boolean
}) => (
  <div
    className={`w-card tap flex items-center gap-2.5 px-3 py-2.5 ${onClick ? 'cursor-pointer' : ''}`}
    onClick={onClick}
    style={done ? { borderColor: '#22C55E44', background: 'rgba(34,197,94,0.08)' } : undefined}
  >
    {icon && (
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
        style={{ background: `${accent}1F`, color: accent }}
      >
        <Icon name={icon} size={16} />
      </div>
    )}
    <div className="min-w-0 flex-1">
      <div
        className="truncate text-[12.5px] font-semibold"
        style={{ color: done ? '#22C55E' : '#F5E9D0', textDecoration: done ? 'line-through' : undefined }}
      >
        {title}
      </div>
      {subtitle && <div className="truncate text-[10px] text-[#8B95A7]">{subtitle}</div>}
    </div>
    {right}
  </div>
)

/* ------------------------------------------------------------------ */
/* Progress ring                                                       */
/* ------------------------------------------------------------------ */

export const Ring = ({
  progress,
  size = 88,
  stroke = 7,
  color = '#D39A4A',
  track = 'rgba(255,255,255,0.09)',
  children,
}: {
  progress: number
  size?: number
  stroke?: number
  color?: string
  track?: string
  children?: ReactNode
}) => {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, progress)))}
          style={{ transition: 'stroke-dashoffset 220ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Toggle                                                              */
/* ------------------------------------------------------------------ */

export const Toggle = ({ on, onChange, color = '#22C55E' }: { on: boolean; onChange: () => void; color?: string }) => (
  <button
    type="button"
    onClick={onChange}
    aria-pressed={on}
    className="relative h-[22px] w-[40px] shrink-0 rounded-full transition-colors duration-200"
    style={{ background: on ? color : 'rgba(255,255,255,0.14)' }}
  >
    <span
      className="absolute top-[3px] h-4 w-4 rounded-full bg-white transition-all duration-200"
      style={{ left: on ? 21 : 3 }}
    />
  </button>
)

/* ------------------------------------------------------------------ */
/* Empty / error state — no blank screens anywhere (spec §44, §54)     */
/* ------------------------------------------------------------------ */

export const EmptyState = ({
  icon = 'info',
  title,
  message,
  action,
}: {
  icon?: IconName
  title: string
  message: string
  action?: ReactNode
}) => (
  <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
    <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/5 text-[#8B95A7]">
      <Icon name={icon} size={20} />
    </div>
    <div className="text-[13px] font-semibold text-[#F5E9D0]">{title}</div>
    <div className="text-[10.5px] leading-relaxed text-[#8B95A7]">{message}</div>
    {action && <div className="mt-2">{action}</div>}
  </div>
)
