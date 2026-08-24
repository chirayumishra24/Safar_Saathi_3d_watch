import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { AppShell } from '../../ui/AppShell'
import { Icon } from '../../ui/Icon'
import { Card } from '../../ui/primitives'
import { useWatchStore } from '../../store/watchStore'
import { AI_EXCHANGES } from '../../data/aiResponses'
import { askGuideLive, isGroqConfigured } from '../../services/groq'

const THINK_MS = 700
const CHARS_PER_TICK = 2
const TICK_MS = 16

/**
 * Safar AI tour guide (spec §16).
 *
 * When a Groq key is present the watch asks a real model and the answer is
 * badged LIVE AI. With no key, no network, or a failed call, it falls back to
 * the scripted offline answers badged SIMULATED — the demo never stalls.
 */
export const AIChatApp = () => {
  const ai = useWatchStore((s) => s.ai)
  const askGuide = useWatchStore((s) => s.askGuide)
  const beginGuideQuestion = useWatchStore((s) => s.beginGuideQuestion)
  const resolveGuideAnswer = useWatchStore((s) => s.resolveGuideAnswer)
  const setAiStatus = useWatchStore((s) => s.setAiStatus)
  const setAiTyped = useWatchStore((s) => s.setAiTyped)
  const clearGuide = useWatchStore((s) => s.clearGuide)
  const network = useWatchStore((s) => s.network)

  const [draft, setDraft] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const inFlight = useRef(false)

  const live = isGroqConfigured() && network === 'online'
  const busy = ai.status === 'thinking' || ai.status === 'typing'

  const last = ai.messages[ai.messages.length - 1]
  const answer = last?.role === 'guide' ? last.text : ''

  /* --- ask ------------------------------------------------------------ */

  const ask = async (question: string, scriptedId?: string) => {
    if (busy || inFlight.current) return

    if (!live) {
      // Offline path: replay the nearest scripted exchange.
      askGuide(scriptedId ?? question)
      return
    }

    inFlight.current = true
    beginGuideQuestion(question)
    const result = await askGuideLive(question)
    inFlight.current = false

    if (result.ok) {
      resolveGuideAnswer(result.data, 'live')
      return
    }
    // Fall back to the script, and say why in one line.
    const scripted = AI_EXCHANGES.find((e) => e.id === scriptedId)
    resolveGuideAnswer(
      scripted?.answer ??
        'I could not reach the guide service just now. Try one of the suggested questions for an offline answer.',
      'scripted',
      result.message,
    )
  }

  /* --- thinking -> typing -> done ------------------------------------- */

  useEffect(() => {
    if (ai.status !== 'thinking') return
    // Live calls leave 'thinking' when the response lands, not on a timer.
    if (ai.source === 'live') return
    const t = setTimeout(() => setAiStatus('typing'), THINK_MS)
    return () => clearTimeout(t)
  }, [ai.status, ai.source, setAiStatus])

  useEffect(() => {
    if (ai.status !== 'typing') return
    const id = setInterval(() => {
      const state = useWatchStore.getState()
      const next = state.ai.typed + CHARS_PER_TICK
      if (next >= answer.length) {
        setAiTyped(answer.length)
        setAiStatus('done')
      } else {
        setAiTyped(next)
      }
    }, TICK_MS)
    return () => clearInterval(id)
  }, [ai.status, answer.length, setAiTyped, setAiStatus])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [ai.messages.length, ai.typed])

  const visible = ai.messages.map((m, i) => {
    const isLastGuide = i === ai.messages.length - 1 && m.role === 'guide'
    if (!isLastGuide) return m
    if (ai.status === 'thinking') return { ...m, text: '' }
    return { ...m, text: m.text.slice(0, ai.typed) }
  })

  const unanswered = AI_EXCHANGES.filter(
    (e) => !ai.messages.some((m) => m.role === 'user' && m.text === e.question),
  )

  return (
    <AppShell
      title="Safar AI"
      accent="#8B5CF6"
      provenance={live ? 'LIVE AI' : 'SIMULATED'}
      actions={
        ai.messages.length > 0 ? (
          <button
            type="button"
            onClick={clearGuide}
            className="tap rounded-full bg-white/6 px-2 py-1 text-[8.5px] font-bold tracking-[0.1em] text-[#8B95A7]"
          >
            CLEAR
          </button>
        ) : undefined
      }
      noScroll
    >
      <div ref={scroller} className="screen-scroll flex min-h-0 flex-1 flex-col gap-2">
        {ai.messages.length === 0 && (
          <Card className="px-3 py-2.5" accent="#8B5CF6">
            <div className="mb-1 flex items-center gap-1.5 text-[#8B5CF6]">
              <Icon name="sparkle" size={13} />
              <span className="label-xs" style={{ color: '#8B5CF6' }}>Safar AI</span>
            </div>
            <p className="text-[12px] font-semibold leading-snug text-[#F5E9D0]">
              What am I looking at?
            </p>
            <p className="mt-1 text-[10.5px] leading-relaxed text-[#B9C2D0]">
              You are near Hawa Mahal, one of Jaipur&rsquo;s most iconic landmarks. Ask me anything
              about where you are standing.
            </p>
            <p className="mt-1.5 text-[9px] text-[#8B95A7]">
              {live
                ? 'Connected to the live guide model.'
                : 'Offline mode — answering from the on-device script.'}
            </p>
          </Card>
        )}

        {visible.map((m) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
          >
            <div
              className="max-w-[86%] rounded-2xl px-2.5 py-1.5 text-[11px] leading-relaxed"
              style={
                m.role === 'user'
                  ? { background: 'rgba(211,154,74,0.16)', border: '1px solid rgba(211,154,74,0.3)', color: '#F5E9D0' }
                  : { background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.28)', color: '#E7E3F5' }
              }
            >
              {m.role === 'guide' && ai.status === 'thinking' && m.text === '' ? (
                <span className="flex items-center gap-1 py-0.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-[#8B5CF6]"
                      animate={{ opacity: [0.25, 1, 0.25] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.16 }}
                    />
                  ))}
                  <span className="ml-1 text-[9.5px] text-[#8B5CF6]">thinking</span>
                </span>
              ) : (
                <>
                  <span className={ai.status === 'typing' && m.role === 'guide' ? 'caret' : undefined}>
                    {m.text}
                  </span>
                  {m.role === 'guide' && m.source === 'live' && ai.status === 'done' && (
                    <span className="mt-1 block text-[8px] font-bold tracking-[0.12em] text-[#8B5CF6]/70">
                      LIVE AI
                    </span>
                  )}
                </>
              )}
            </div>
          </motion.div>
        ))}

        {ai.error && (
          <div className="rounded-xl border border-[#D39A4A]/30 bg-[#D39A4A]/8 px-2.5 py-1.5 text-[9px] leading-relaxed text-[#D39A4A]">
            Live guide unavailable ({ai.error}) — answered from the offline script.
          </div>
        )}
      </div>

      {/* free-text question box */}
      <form
        className="mt-1 flex shrink-0 items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault()
          const question = draft.trim()
          if (!question) return
          setDraft('')
          void ask(question)
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={live ? 'Ask anything…' : 'Offline — pick a question below'}
          disabled={!live || busy}
          className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#F5E9D0] outline-none placeholder:text-[#8B95A7]/70 focus:border-[#8B5CF6]/60 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!live || busy || !draft.trim()}
          aria-label="Send question"
          className="tap flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/18 text-[#8B5CF6] disabled:opacity-40"
        >
          <Icon name="arrow-up" size={14} strokeWidth={2.2} />
        </button>
      </form>

      <div className="shrink-0 pt-1.5">
        <div className="label-xs px-1 pb-1.5">Suggested</div>
        <div className="flex flex-col gap-1.5 pb-1">
          {(unanswered.length > 0 ? unanswered : AI_EXCHANGES).map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => void ask(e.question, e.id)}
              disabled={busy}
              className="tap flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-white/[0.025] px-2.5 py-1.5 text-left text-[10.5px] text-[#B9C2D0] disabled:opacity-40"
            >
              <span className="min-w-0 truncate">{e.question}</span>
              <Icon name="chevron-right" size={11} strokeWidth={2.2} />
            </button>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
