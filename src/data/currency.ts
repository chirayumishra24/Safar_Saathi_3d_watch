/** Fixed demonstration rates — no live FX API (spec §26). Rates are per 1 INR. */
export const RATES: Record<string, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 0.012, label: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.011, label: 'Euro' },
  GBP: { symbol: '£', rate: 0.0094, label: 'British Pound' },
  JPY: { symbol: '¥', rate: 1.78, label: 'Japanese Yen' },
  AED: { symbol: 'د.إ', rate: 0.044, label: 'UAE Dirham' },
}

export const RATE_DATE = '24 Aug 2026 · fixed demo rates'
