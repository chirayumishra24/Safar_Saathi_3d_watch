import { memo } from 'react'

/**
 * One inline SVG sprite for the whole watch OS. Inline keeps the simulator
 * free of external asset requests, which matters because the demo has to run
 * with the network switched off (spec §54).
 */

export type IconName =
  | 'navigation' | 'calendar' | 'camera' | 'chat' | 'heart' | 'user' | 'bed' | 'car'
  | 'landmark' | 'gear' | 'translate' | 'map' | 'book' | 'coins' | 'sun' | 'shutter'
  | 'bell' | 'disc' | 'torch' | 'info' | 'sos' | 'cloud' | 'haze'
  | 'gps' | 'wifi' | 'bluetooth' | 'battery' | 'chevron-left' | 'chevron-right'
  | 'chevron-up' | 'chevron-down' | 'mic' | 'check' | 'close' | 'play' | 'pause'
  | 'lungs' | 'shield' | 'phone' | 'swap' | 'plus' | 'minus' | 'trash' | 'share'
  | 'wind' | 'droplet' | 'flag' | 'clock' | 'search' | 'home' | 'sparkle' | 'arrow-up'

type Props = {
  name: IconName
  size?: number
  className?: string
  strokeWidth?: number
  filled?: boolean
}

const PATHS: Record<IconName, JSX.Element> = {
  navigation: <path d="M3 11 21 3l-8 18-2-7-8-3Z" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  camera: <><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.6" /></>,
  chat: <path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1.2-4.3A8 8 0 1 1 21 12Z" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 7.5 3C19.5 15.4 12 20 12 20Z" />,
  user: <><circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></>,
  bed: <><path d="M3 18v-9M3 13h18v5M21 18v-4" /><circle cx="7.5" cy="10.5" r="2" /><path d="M11 12.8V9.5h6.5a2.5 2.5 0 0 1 2.5 2.5v.8" /></>,
  car: <><path d="M4 16v2.5M20 16v2.5M3 16h18v-3.4l-1.6-4A2 2 0 0 0 17.5 7h-11a2 2 0 0 0-1.9 1.6L3 12.6Z" /><circle cx="7.5" cy="16" r="1.4" /><circle cx="16.5" cy="16" r="1.4" /></>,
  landmark: <><path d="M3 21h18M4.5 21V10M9.5 21V10M14.5 21V10M19.5 21V10M2.5 10 12 4l9.5 6Z" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.6v2.8M12 18.6v2.8M21.4 12h-2.8M5.4 12H2.6M18.6 5.4l-2 2M7.4 16.6l-2 2M18.6 18.6l-2-2M7.4 7.4l-2-2" /></>,
  translate: <><path d="M3 6h8M7 4v2c0 4-1.7 7-4 9M5.6 11.2c1.4 2.4 3.3 4 5.4 4.8" /><path d="m12.5 20 4-11 4 11M14 16.4h5" /></>,
  map: <><path d="m3 6.5 6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5Z" /><path d="M9 4v13.5M15 6.5V20" /></>,
  book: <><path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v16H5.5A1.5 1.5 0 0 0 4 20.5Z" /><path d="M4 17.5h15" /></>,
  coins: <><ellipse cx="9" cy="7" rx="6" ry="3" /><path d="M3 7v5c0 1.7 2.7 3 6 3s6-1.3 6-3" /><path d="M9 15v2c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" /><ellipse cx="15" cy="12" rx="6" ry="3" /></>,
  sun: <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.8v2M12 19.2v2M21.2 12h-2M5 12H3M18.4 5.6 17 7M7 17l-1.4 1.4M18.4 18.4 17 17M7 7 5.6 5.6" /></>,
  shutter: <><circle cx="12" cy="12" r="9" /><path d="M12 3v9l7.8 4.5M12 12 4.2 16.5M12 12l7.8-4.5" /></>,
  bell: <><path d="M18 15.5V11a6 6 0 1 0-12 0v4.5L4.5 18h15Z" /><path d="M10 20.5a2.2 2.2 0 0 0 4 0" /></>,
  disc: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.6" /></>,
  torch: <><path d="M9 3h6v3.5l-1.2 2v12.2h-3.6V8.5L9 6.5Z" /><path d="M9.5 6.5h5" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.6v.6" /></>,
  sos: <><path d="M12 2.6 21 19H3Z" /><path d="M12 9.6v4.2M12 16.6v.4" /></>,
  cloud: <path d="M7.2 18.5A4.2 4.2 0 0 1 7.6 10a5.6 5.6 0 0 1 10.7 1.4 3.6 3.6 0 0 1-.6 7.1Z" />,
  haze: <><circle cx="12" cy="9.5" r="3.4" /><path d="M4 15h16M6 18.5h12M8 12h-4M20 12h-4" /></>,
  gps: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /><path d="M12 1.6v2.6M12 19.8v2.6M22.4 12h-2.6M4.2 12H1.6" /></>,
  wifi: <><path d="M2.5 9a15 15 0 0 1 19 0" /><path d="M5.8 12.6a10 10 0 0 1 12.4 0" /><path d="M9.2 16.2a5 5 0 0 1 5.6 0" /><circle cx="12" cy="19.6" r="0.9" /></>,
  bluetooth: <path d="m7.5 7.5 9 9L12 21V3l4.5 4.5-9 9" />,
  battery: <><rect x="2" y="7" width="17" height="10" rx="2.6" /><path d="M21.5 10.5v3" /></>,
  'chevron-left': <path d="m15 5-7 7 7 7" />,
  'chevron-right': <path d="m9 5 7 7-7 7" />,
  'chevron-up': <path d="m5 15 7-7 7 7" />,
  'chevron-down': <path d="m5 9 7 7 7-7" />,
  mic: <><rect x="9" y="2.6" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3.4M8.6 21.4h6.8" /></>,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  close: <path d="M5.5 5.5 18.5 18.5M18.5 5.5 5.5 18.5" />,
  play: <path d="M7 4.5 19 12 7 19.5Z" />,
  pause: <><rect x="6.5" y="4.5" width="4" height="15" rx="1.2" /><rect x="13.5" y="4.5" width="4" height="15" rx="1.2" /></>,
  lungs: <><path d="M12 3v10" /><path d="M9.4 8.2C8 8.6 5 10.4 4.4 14.2c-.4 2.6.2 5 1.4 6.2 1 1 3.6.6 3.6-1.6V8.2Z" /><path d="M14.6 8.2c1.4.4 4.4 2.2 5 6 .4 2.6-.2 5-1.4 6.2-1 1-3.6.6-3.6-1.6V8.2Z" /></>,
  shield: <path d="M12 2.8 20 6v6.2c0 4.6-3.4 7.6-8 9.2-4.6-1.6-8-4.6-8-9.2V6Z" />,
  phone: <path d="M6.2 3.5h3l1.6 4-2 1.6a12.5 12.5 0 0 0 6.1 6.1l1.6-2 4 1.6v3a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 4.2 5.7a2 2 0 0 1 2-2.2Z" />,
  swap: <path d="M6.5 4.5v13m0 0L3 14m3.5 3.5L10 14M17.5 19.5v-13m0 0L14 10m3.5-3.5L21 10" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  trash: <><path d="M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5 7.6 20h8.8l1.1-13.5" /></>,
  share: <><circle cx="18" cy="5.5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="18.5" r="2.6" /><path d="m8.3 10.8 7.4-3.9M8.3 13.2l7.4 3.9" /></>,
  wind: <path d="M3 8h10a3 3 0 1 0-3-3M3 12h14a3 3 0 1 1-3 3M3 16h8" />,
  droplet: <path d="M12 3.2 17 10a5.8 5.8 0 1 1-10 0Z" />,
  flag: <path d="M5 21V3.8h12l-2.4 4L17 12H5" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 6.8V12l3.4 2.2" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
  home: <path d="M4 10.5 12 3.5l8 7V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1Z" />,
  sparkle: <path d="M12 3.2 13.9 9l5.8 1.9-5.8 1.9L12 18.6 10.1 12.8 4.3 10.9 10.1 9ZM19 3.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7Z" />,
  'arrow-up': <path d="M12 20V4.5m0 0L5.5 11M12 4.5 18.5 11" />,
}

/** Icons whose shapes read better solid than stroked. */
const FILL_BY_DEFAULT: IconName[] = ['navigation', 'play', 'heart', 'home', 'sparkle', 'flag', 'droplet', 'chat', 'cloud', 'phone']

export const Icon = memo(({ name, size = 20, className = '', strokeWidth = 1.6, filled }: Props) => {
  const solid = filled ?? FILL_BY_DEFAULT.includes(name)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill={solid ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={solid ? 0 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
})

Icon.displayName = 'Icon'
