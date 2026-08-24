import { useState } from 'react'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card } from '../../ui/primitives'
import { RATES, RATE_DATE } from '../../data/currency'

const PRESETS = [100, 500, 1000, 2000, 5000]

export const CurrencyApp = () => {
  const [amount, setAmount] = useState(1000)

  const bump = (delta: number) => setAmount((a) => Math.max(0, Math.min(999999, a + delta)))

  return (
    <AppShell title="Currency Converter" accent="#D39A4A" provenance="DEMO DATA">
      <Card className="px-3 py-2.5">
        <div className="label-xs">Indian Rupee</div>
        <div className="flex items-baseline gap-1">
          <span className="text-[20px] font-bold text-[#D39A4A]">₹</span>
          <span className="metric text-[34px] text-[#F5E9D0]">{amount.toLocaleString('en-IN')}</span>
        </div>

        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => bump(-100)}
            aria-label="Decrease by 100"
            className="tap flex h-8 flex-1 items-center justify-center rounded-xl bg-white/6 text-[#F5E9D0]"
          >
            <Icon name="minus" size={14} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            onClick={() => bump(100)}
            aria-label="Increase by 100"
            className="tap flex h-8 flex-1 items-center justify-center rounded-xl bg-white/6 text-[#F5E9D0]"
          >
            <Icon name="plus" size={14} strokeWidth={2.4} />
          </button>
        </div>

        <div className="mt-1.5 flex gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(p)}
              className="tap flex-1 rounded-lg border px-1 py-1 text-[9px] font-bold"
              style={{
                borderColor: amount === p ? '#D39A4A66' : 'rgba(255,255,255,0.08)',
                background: amount === p ? 'rgba(211,154,74,0.12)' : 'transparent',
                color: amount === p ? '#D39A4A' : '#8B95A7',
              }}
            >
              {p >= 1000 ? `${p / 1000}k` : p}
            </button>
          ))}
        </div>
      </Card>

      <div className="flex flex-col gap-1.5 pb-1">
        {Object.entries(RATES).map(([code, { symbol, rate, label }]) => {
          const converted = amount * rate
          return (
            <Card key={code} className="flex items-center gap-2.5 px-3 py-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D39A4A]/14 text-[13px] font-bold text-[#D39A4A]">
                {symbol}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-semibold text-[#F5E9D0]">{code}</div>
                <div className="truncate text-[9px] text-[#8B95A7]">{label}</div>
              </div>
              <div className="metric shrink-0 text-[16px] text-[#F5E9D0]">
                {converted.toLocaleString('en-US', {
                  minimumFractionDigits: converted < 100 ? 2 : 0,
                  maximumFractionDigits: 2,
                })}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-auto flex items-center gap-1.5 px-1 pb-1 text-[8.5px] text-[#8B95A7]">
        <Icon name="info" size={10} />
        {RATE_DATE} · no live exchange-rate service is contacted
      </div>
    </AppShell>
  )
}
