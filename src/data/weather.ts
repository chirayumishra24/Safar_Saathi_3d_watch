export type WeatherFrame = {
  city: string
  temperature: number
  condition: string
  icon: 'sun' | 'cloud' | 'haze'
  humidity: number
  wind: number
  feelsLike: number
  uv: string
}

/** Deterministic 4-frame loop — the weather app steps through these. */
export const WEATHER_FRAMES: WeatherFrame[] = [
  { city: 'Jaipur', temperature: 32, condition: 'Sunny', icon: 'sun', humidity: 42, wind: 12, feelsLike: 35, uv: 'High' },
  { city: 'Jaipur', temperature: 33, condition: 'Sunny', icon: 'sun', humidity: 40, wind: 14, feelsLike: 36, uv: 'High' },
  { city: 'Jaipur', temperature: 32, condition: 'Light Haze', icon: 'haze', humidity: 44, wind: 11, feelsLike: 35, uv: 'Moderate' },
  { city: 'Jaipur', temperature: 31, condition: 'Partly Cloudy', icon: 'cloud', humidity: 46, wind: 13, feelsLike: 34, uv: 'Moderate' },
]

export const FORECAST = [
  { day: 'Mon', high: 33, low: 24, icon: 'sun' as const },
  { day: 'Tue', high: 34, low: 25, icon: 'sun' as const },
  { day: 'Wed', high: 31, low: 24, icon: 'cloud' as const },
  { day: 'Thu', high: 30, low: 23, icon: 'haze' as const },
]
