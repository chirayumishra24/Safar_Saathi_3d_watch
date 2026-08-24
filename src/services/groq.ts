/**
 * Groq client for the on-watch AI features.
 *
 * Two entry points: a text call for the Safar AI tour guide, and a vision call
 * that identifies a landmark from a camera frame.
 *
 * The key is read from `VITE_GROQ_API_KEY`, or from localStorage so the team
 * can paste one in during a demo without rebuilding. Note that either way the
 * key reaches the browser, which is acceptable for a local WRO demonstration
 * but must not be how a shipped product works — put a small server or edge
 * proxy in front of Groq before this is ever hosted publicly.
 *
 * Every function fails soft: if there is no key, the network is down, or the
 * request errors, the caller falls back to the scripted offline responses so
 * the demo never stalls in front of a judge.
 */

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
const STORAGE_KEY = 'safar.groqKey'

/** Supported text models in priority order. */
const TEXT_MODELS = [
  'groq/compound-mini',
  'openai/gpt-oss-120b',
  'groq/compound',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'llama3-70b-8192',
]

/** Supported multimodal models for landmark recognition in priority order. */
const VISION_MODELS = [
  'qwen/qwen3.6-27b',
  'meta-llama/llama-4-scout-17b-16e-instruct',
  'llama-3.2-11b-vision-preview',
]

const TIMEOUT_MS = 12000

export type GroqResult<T> =
  | { ok: true; data: T }
  | { ok: false; reason: 'no-key' | 'network' | 'api' | 'timeout' | 'parse'; message: string }

/* ------------------------------------------------------------------ */
/* Key management                                                      */
/* ------------------------------------------------------------------ */

export const getGroqKey = (): string => {
  const fromEnv = import.meta.env.VITE_GROQ_API_KEY as string | undefined
  if (fromEnv && fromEnv.trim()) return fromEnv.trim()
  try {
    return localStorage.getItem(STORAGE_KEY)?.trim() ?? ''
  } catch {
    return ''
  }
}

export const setGroqKey = (key: string): void => {
  try {
    if (key.trim()) localStorage.setItem(STORAGE_KEY, key.trim())
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Private-mode browsers reject storage; the env var still works.
  }
}

export const isGroqConfigured = (): boolean => getGroqKey().length > 0

/* ------------------------------------------------------------------ */
/* Transport                                                           */
/* ------------------------------------------------------------------ */

type Content = string | Array<Record<string, unknown>>
type Message = { role: 'system' | 'user' | 'assistant'; content: Content }

const cleanModelOutput = (raw: string): string => {
  return raw.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()
}

const callSingle = async (
  model: string,
  messages: Message[],
  maxTokens: number,
  key: string,
): Promise<GroqResult<string>> => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      return {
        ok: false,
        reason: 'api',
        message: `Groq returned ${response.status}${detail ? `: ${detail.slice(0, 160)}` : ''}`,
      }
    }

    const json = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const rawText = json.choices?.[0]?.message?.content?.trim()
    const text = rawText ? cleanModelOutput(rawText) : ''
    if (!text) return { ok: false, reason: 'parse', message: 'Groq returned an empty response' }
    return { ok: true, data: text }
  } catch (error) {
    const aborted = error instanceof DOMException && error.name === 'AbortError'
    return {
      ok: false,
      reason: aborted ? 'timeout' : 'network',
      message: aborted ? 'Groq request timed out' : 'Could not reach Groq',
    }
  } finally {
    clearTimeout(timer)
  }
}

const callWithFallback = async (
  models: string[],
  messages: Message[],
  maxTokens: number,
): Promise<GroqResult<string>> => {
  const key = getGroqKey()
  if (!key) return { ok: false, reason: 'no-key', message: 'No Groq API key configured' }

  let lastError: GroqResult<string> = { ok: false, reason: 'api', message: 'No models available' }

  for (const model of models) {
    const result = await callSingle(model, messages, maxTokens, key)
    if (result.ok) return result

    lastError = result
    // If it's a network timeout or offline issue, trying more models won't help.
    if (result.reason === 'timeout' || result.reason === 'network') {
      break
    }
    // If it's 404 (model_not_found) or 400 (decommissioned/unsupported), try next model.
  }

  return lastError
}

/* ------------------------------------------------------------------ */
/* Tour guide                                                          */
/* ------------------------------------------------------------------ */

const GUIDE_SYSTEM = `You are Safar Saathi, an AI tour guide built into a smartwatch worn by a tourist in Jaipur, Rajasthan.

Context you can rely on:
- The traveller is standing near Hawa Mahal in the walled Pink City.
- Their hotel is the Royal Heritage Hotel, room 204, 1.4 km away on Chandpole Bazaar.
- City Palace is 2.6 km away, Jantar Mantar 2.3 km, Albert Hall 4.1 km, Amber Fort 11.2 km.
- Today's plan: Hawa Mahal 10:00, City Palace 11:30, lunch 13:00, Amber Fort 15:00.

Rules:
- Answer in at most 3 short sentences. This is a 1.7-inch watch screen.
- Be concrete and factual about history, distances and practical advice.
- No markdown, no bullet points, no emoji. Plain sentences only.
- If asked something you cannot know, say so briefly and offer what you do know.`

export const askGuideLive = async (question: string): Promise<GroqResult<string>> =>
  callWithFallback(
    TEXT_MODELS,
    [
      { role: 'system', content: GUIDE_SYSTEM },
      { role: 'user', content: question },
    ],
    220,
  )

/* ------------------------------------------------------------------ */
/* Landmark recognition                                                */
/* ------------------------------------------------------------------ */

export type LandmarkReading = {
  name: string
  description: string
  confidence: number
}

const VISION_PROMPT = `You are the camera module of a tourist smartwatch in Jaipur, India.

Identify the main subject of this photo. Reply with ONLY a JSON object, no markdown fence:
{"name": "<subject name, or a short description if it is not a landmark>", "description": "<two factual sentences about it, useful to a tourist>", "confidence": <integer 0-100>}

If it is a recognisable monument, name it precisely. If it is an ordinary object, person or scene, describe what it actually is and give confidence below 40. Never invent a landmark that is not visible.`

/** Strips a ```json fence if the model adds one despite instructions. */
const parseReading = (raw: string): LandmarkReading | null => {
  const cleaned = cleanModelOutput(raw).replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Partial<LandmarkReading>
    if (!parsed.name) return null
    return {
      name: String(parsed.name).slice(0, 60),
      description: String(parsed.description ?? '').slice(0, 320),
      confidence: Math.max(0, Math.min(100, Math.round(Number(parsed.confidence) || 0))),
    }
  } catch {
    return null
  }
}

/** `imageDataUrl` must be a `data:image/jpeg;base64,...` string. */
export const identifyLandmarkLive = async (
  imageDataUrl: string,
): Promise<GroqResult<LandmarkReading>> => {
  const result = await callWithFallback(
    VISION_MODELS,
    [
      {
        role: 'user',
        content: [
          { type: 'text', text: VISION_PROMPT },
          { type: 'image_url', image_url: { url: imageDataUrl } },
        ],
      },
    ],
    320,
  )

  if (!result.ok) return result

  const reading = parseReading(result.data)
  if (!reading) {
    return { ok: false, reason: 'parse', message: 'Could not read the model response' }
  }
  return { ok: true, data: reading }
}
