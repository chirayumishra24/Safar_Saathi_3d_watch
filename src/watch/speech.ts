import type { LanguageId } from '../data/translations'

/**
 * Text-to-speech for the translator (spec §15).
 *
 * Uses the browser's built-in speech synthesis, so nothing is uploaded and it
 * keeps working with the network off — which matters, because the whole point
 * of the translator is that a tourist can use it without a data connection.
 *
 * Every call fails soft: if the engine is missing, or no voice exists for the
 * requested language, the caller is told and the UI simply hides the speaker.
 */

/** BCP-47 tags, best-first, for each language the watch supports. */
const LANG_TAGS: Record<LanguageId, string[]> = {
  english: ['en-IN', 'en-GB', 'en-US', 'en'],
  hindi: ['hi-IN', 'hi'],
  // Rajasthani has no synthesis voice anywhere; Hindi is the closest phonetic
  // match and is what a Jaipur listener would understand.
  rajasthani: ['hi-IN', 'hi'],
}

export const isSpeechSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window

let cachedVoices: SpeechSynthesisVoice[] = []

const loadVoices = (): SpeechSynthesisVoice[] => {
  if (!isSpeechSupported()) return []
  const voices = window.speechSynthesis.getVoices()
  if (voices.length > 0) cachedVoices = voices
  return cachedVoices
}

// Chrome populates the voice list asynchronously.
if (isSpeechSupported()) {
  loadVoices()
  window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
}

/** The best available voice for a language, or null if none matches. */
export const voiceFor = (lang: LanguageId): SpeechSynthesisVoice | null => {
  const voices = loadVoices()
  if (voices.length === 0) return null

  for (const tag of LANG_TAGS[lang]) {
    const exact = voices.find((v) => v.lang.toLowerCase() === tag.toLowerCase())
    if (exact) return exact
    const prefix = voices.find((v) => v.lang.toLowerCase().startsWith(tag.split('-')[0].toLowerCase()))
    if (prefix) return prefix
  }
  return null
}

export const canSpeak = (lang: LanguageId): boolean =>
  isSpeechSupported() && voiceFor(lang) !== null

export const cancelSpeech = (): void => {
  if (!isSpeechSupported()) return
  try {
    window.speechSynthesis.cancel()
  } catch {
    // nothing to cancel
  }
}

export type SpeakResult = 'spoken' | 'unsupported' | 'no-voice' | 'error'

/**
 * Speaks `text` in `lang`. Resolves when playback finishes, or immediately
 * with a reason when it cannot start. Any in-flight utterance is cancelled
 * first so taps never stack up.
 */
export const speak = (
  text: string,
  lang: LanguageId,
  { rate = 0.92, onEnd }: { rate?: number; onEnd?: () => void } = {},
): SpeakResult => {
  if (!isSpeechSupported()) return 'unsupported'

  const voice = voiceFor(lang)
  if (!voice) {
    onEnd?.()
    return 'no-voice'
  }

  try {
    cancelSpeech()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = voice
    utterance.lang = voice.lang
    // A touch slower than default: these are phrases meant to be repeated
    // aloud by a traveller who does not speak the language.
    utterance.rate = rate
    utterance.pitch = 1
    utterance.onend = () => onEnd?.()
    utterance.onerror = () => onEnd?.()
    window.speechSynthesis.speak(utterance)
    return 'spoken'
  } catch {
    onEnd?.()
    return 'error'
  }
}
