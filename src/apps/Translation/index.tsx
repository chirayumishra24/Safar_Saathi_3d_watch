import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card, WButton, EmptyState } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { LANGUAGES, PHRASES, getPhrase, renderPhrase, type LanguageId } from '../../data/translations'
import { TRANSLATE_PHASES, phaseLabel, waveformBar, WAVEFORM_BARS } from '../../simulation/TranslationSimulator'
import { dispatch } from '../../watch/WatchEvents'
import { cancelSpeech, canSpeak, speak } from '../../watch/speech'

/** Speaker control shown beside a phrase that can be read aloud. */
const SpeakButton = ({
  text,
  lang,
  accent,
  size = 26,
}: {
  text: string
  lang: LanguageId
  accent: string
  size?: number
}) => {
  const [speaking, setSpeaking] = useState(false)
  const supported = canSpeak(lang)

  useEffect(() => cancelSpeech, [])

  if (!supported) return null

  return (
    <button
      type="button"
      aria-label={speaking ? 'Stop speaking' : 'Speak this phrase'}
      onClick={() => {
        if (speaking) {
          cancelSpeech()
          setSpeaking(false)
          return
        }
        setSpeaking(true)
        speak(text, lang, { onEnd: () => setSpeaking(false) })
      }}
      className="tap flex shrink-0 items-center justify-center rounded-full border transition-colors"
      style={{
        width: size,
        height: size,
        borderColor: speaking ? accent : `${accent}55`,
        background: speaking ? `${accent}2E` : `${accent}14`,
        color: accent,
      }}
    >
      <Icon name={speaking ? 'pause' : 'play'} size={size * 0.42} />
    </button>
  )
}

const LangPill = ({
  value,
  onPick,
  accent,
}: {
  value: LanguageId
  onPick: (l: LanguageId) => void
  accent: string
}) => {
  const [open, setOpen] = useState(false)
  const current = LANGUAGES.find((l) => l.id === value)

  return (
    <div className="relative flex-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="tap w-full rounded-xl border px-2 py-1.5 text-center"
        style={{ borderColor: `${accent}55`, background: `${accent}12` }}
      >
        <div className="text-[8px] font-bold tracking-[0.14em]" style={{ color: accent }}>
          {current?.code}
        </div>
        <div className="deva truncate text-[11px] font-semibold text-[#F5E9D0]">{current?.native}</div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-white/12 bg-[#171C26] shadow-xl"
          >
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  onPick(l.id)
                  setOpen(false)
                }}
                className="deva block w-full px-2.5 py-1.5 text-left text-[10.5px] text-[#F5E9D0] hover:bg-white/8"
              >
                {l.native}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const Waveform = ({ active }: { active: boolean }) => {
  const [elapsed, setElapsed] = useState(0)
  const raf = useRef(0)

  useEffect(() => {
    if (!active) {
      setElapsed(0)
      return
    }
    const start = performance.now()
    const loop = () => {
      setElapsed(performance.now() - start)
      raf.current = requestAnimationFrame(loop)
    }
    raf.current = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf.current)
  }, [active])

  return (
    <div className="flex h-9 items-center justify-center gap-[3px]">
      {Array.from({ length: WAVEFORM_BARS }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-full transition-[height] duration-75"
          style={{
            height: `${Math.round(waveformBar(i, elapsed, active) * 34) + 3}px`,
            background: active ? '#22C55E' : 'rgba(255,255,255,0.14)',
          }}
        />
      ))}
    </div>
  )
}

export const TranslationApp = () => {
  const translate = useWatchStore((s) => s.translate)
  const setStatus = useWatchStore((s) => s.setTranslateStatus)
  const setPhrase = useWatchStore((s) => s.setPhrase)
  const setLanguages = useWatchStore((s) => s.setTranslateLanguages)
  const swap = useWatchStore((s) => s.swapTranslateLanguages)
  const vibrate = useWatchStore((s) => s.vibrate)
  const soundEnabled = useWatchStore((s) => s.soundEnabled)

  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  const phrase = getPhrase(translate.phraseId)
  const listening = translate.status === 'listening'
  const busy = translate.status !== 'idle' && translate.status !== 'result'

  const run = () => {
    if (busy) return
    clearTimers()
    vibrate(60)
    dispatch({ type: 'START_LISTENING', phraseId: translate.phraseId })
    let offset = 0
    TRANSLATE_PHASES.forEach((p) => {
      timers.current.push(setTimeout(() => setStatus(p.status), offset))
      offset += p.duration
    })
  }

  const source = phrase ? renderPhrase(phrase, translate.from) : null
  const target = phrase ? renderPhrase(phrase, translate.to) : null

  /*
   * Read the translation aloud the moment it lands — the whole point is that
   * a traveller can hold the watch out and let it speak for them. Held back
   * when sound is muted, and cancelled if the screen is left mid-sentence.
   */
  const spokenFor = useRef<string | null>(null)
  useEffect(() => {
    if (translate.status !== 'result' || !target || !soundEnabled) return
    const key = `${translate.phraseId}:${translate.to}`
    if (spokenFor.current === key) return
    spokenFor.current = key
    speak(target.text, translate.to)
  }, [translate.status, translate.phraseId, translate.to, target, soundEnabled])

  useEffect(() => {
    if (translate.status === 'idle') spokenFor.current = null
  }, [translate.status])

  useEffect(() => cancelSpeech, [])

  return (
    <AppShell title="AI Translate" accent="#22C55E" provenance="SIMULATED">
      <div className="flex items-center gap-1.5">
        <LangPill value={translate.from} accent="#8B95A7" onPick={(l) => setLanguages(l, translate.to)} />
        <button
          type="button"
          onClick={swap}
          aria-label="Swap languages"
          className="tap flex h-7 w-7 shrink-0 rotate-90 items-center justify-center rounded-full bg-white/7 text-[#22C55E]"
        >
          <Icon name="swap" size={13} strokeWidth={2} />
        </button>
        <LangPill value={translate.to} accent="#22C55E" onPick={(l) => setLanguages(translate.from, l)} />
      </div>

      {!phrase ? (
        <EmptyState
          icon="translate"
          title="Demo phrase not available"
          message="Choose one of the preset phrases below to see an on-device translation."
        />
      ) : (
        <Card className="px-3 py-2.5" accent={translate.status === 'result' ? '#22C55E' : undefined}>
          <div className="label-xs">{LANGUAGES.find((l) => l.id === translate.from)?.label}</div>
          <div className="mt-0.5 flex items-start gap-2">
            <div className="deva min-w-0 flex-1 text-[13px] font-semibold leading-snug text-[#F5E9D0]">
              {source?.text}
            </div>
            {source && <SpeakButton text={source.text} lang={translate.from} accent="#8B95A7" />}
          </div>

          <div className="my-2 h-px bg-white/8" />

          <div className="flex items-center justify-between">
            <span className="label-xs" style={{ color: '#22C55E' }}>
              {LANGUAGES.find((l) => l.id === translate.to)?.label}
            </span>
            <span className="text-[8px] font-bold tracking-[0.12em] text-[#8B95A7]">
              {translate.status === 'idle' ? 'READY' : phaseLabel(translate.status)}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {translate.status === 'result' || translate.status === 'idle' ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
              >
                <div className="mt-1 flex items-start gap-2">
                  <div className="deva min-w-0 flex-1 text-[16px] font-bold leading-snug text-[#22C55E]">
                    {target?.text}
                  </div>
                  {target && (
                    <SpeakButton text={target.text} lang={translate.to} accent="#22C55E" size={32} />
                  )}
                </div>
                {target?.roman && (
                  <div className="mt-0.5 text-[9.5px] italic text-[#8B95A7]">{target.roman}</div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="busy"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-1.5 flex h-[38px] items-center"
              >
                {listening ? (
                  <Waveform active />
                ) : (
                  <div className="flex items-center gap-1.5 text-[#22C55E]">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-current"
                        animate={{ opacity: [0.25, 1, 0.25] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.18 }}
                      />
                    ))}
                    <span className="ml-1 text-[10px] font-semibold">{phaseLabel(translate.status)}</span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      )}

      <button
        type="button"
        onClick={run}
        disabled={busy}
        className="tap relative mx-auto mt-0.5 flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all"
        style={{
          borderColor: listening ? '#22C55E' : 'rgba(34,197,94,0.4)',
          background: listening ? 'rgba(34,197,94,0.24)' : 'rgba(34,197,94,0.1)',
          color: '#22C55E',
          boxShadow: listening ? '0 0 26px rgba(34,197,94,0.45)' : 'none',
        }}
        aria-label="Speak a phrase"
      >
        {listening && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-[#22C55E]"
            animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <Icon name="mic" size={22} strokeWidth={1.7} />
      </button>

      <div className="label-xs px-1 pt-1">Preset phrases</div>
      <div className="flex flex-col gap-1.5 pb-1">
        {PHRASES.map((p) => (
          <button
            key={p.phraseId}
            type="button"
            onClick={() => setPhrase(p.phraseId)}
            className="tap w-full rounded-xl border px-2.5 py-1.5 text-left text-[11px] transition-colors"
            style={{
              borderColor: p.phraseId === translate.phraseId ? '#22C55E66' : 'rgba(255,255,255,0.07)',
              background: p.phraseId === translate.phraseId ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.025)',
              color: p.phraseId === translate.phraseId ? '#F5E9D0' : '#B9C2D0',
            }}
          >
            {p.english}
          </button>
        ))}
      </div>

      <div className="pb-1">
        <WButton tone="success" variant="ghost" icon="info" full size="sm">
          Works with no network connection
        </WButton>
      </div>
    </AppShell>
  )
}
