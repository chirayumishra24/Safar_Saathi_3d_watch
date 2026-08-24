export type LanguageId = 'english' | 'hindi' | 'rajasthani'

export type Phrase = {
  phraseId: string
  english: string
  hindi: string
  rajasthani: string
  /** rough romanisation, shown under the script so a judge can read it aloud */
  hindiRoman: string
  rajasthaniRoman: string
}

export const LANGUAGES: { id: LanguageId; label: string; native: string; code: string }[] = [
  { id: 'english', label: 'English', native: 'English', code: 'EN' },
  { id: 'hindi', label: 'Hindi', native: 'हिन्दी', code: 'HI' },
  { id: 'rajasthani', label: 'Rajasthani', native: 'राजस्थानी', code: 'RJ' },
]

export const PHRASES: Phrase[] = [
  {
    phraseId: 'hello',
    english: 'Hello.',
    hindi: 'नमस्ते।',
    rajasthani: 'खम्मा घणी।',
    hindiRoman: 'Namaste.',
    rajasthaniRoman: 'Khamma Ghani.',
  },
  {
    phraseId: 'where-city-palace',
    english: 'Where is the City Palace?',
    hindi: 'सिटी पैलेस कहाँ है?',
    rajasthani: 'सिटी पैलेस कठे है?',
    hindiRoman: 'City Palace kahan hai?',
    rajasthaniRoman: 'City Palace kathe hai?',
  },
  {
    phraseId: 'how-much',
    english: 'How much does this cost?',
    hindi: 'यह कितने का है?',
    rajasthani: 'ओ कितरा को है?',
    hindiRoman: 'Yeh kitne ka hai?',
    rajasthaniRoman: 'O kitra ko hai?',
  },
  {
    phraseId: 'need-help',
    english: 'I need help.',
    hindi: 'मुझे मदद चाहिए।',
    rajasthani: 'म्हाने मदद चाइजे।',
    hindiRoman: 'Mujhe madad chahiye.',
    rajasthaniRoman: 'Mhane madad chaije.',
  },
  {
    phraseId: 'where-hotel',
    english: 'Where is my hotel?',
    hindi: 'मेरा होटल कहाँ है?',
    rajasthani: 'म्हारो होटल कठे है?',
    hindiRoman: 'Mera hotel kahan hai?',
    rajasthaniRoman: 'Mharo hotel kathe hai?',
  },
  {
    phraseId: 'thank-you',
    english: 'Thank you.',
    hindi: 'धन्यवाद।',
    rajasthani: 'घणी मेहरबानी।',
    hindiRoman: 'Dhanyavaad.',
    rajasthaniRoman: 'Ghani meherbani.',
  },
  {
    phraseId: 'what-is-this-place',
    english: 'What is this place?',
    hindi: 'यह जगह कौन सी है?',
    rajasthani: 'आ जगा कुण सी है?',
    hindiRoman: 'Yeh jagah kaun si hai?',
    rajasthaniRoman: 'Aa jaga kun si hai?',
  },
]

export const getPhrase = (id: string): Phrase | undefined =>
  PHRASES.find((p) => p.phraseId === id)

export const renderPhrase = (
  phrase: Phrase,
  lang: LanguageId,
): { text: string; roman: string | null } => {
  switch (lang) {
    case 'hindi':
      return { text: phrase.hindi, roman: phrase.hindiRoman }
    case 'rajasthani':
      return { text: phrase.rajasthani, roman: phrase.rajasthaniRoman }
    default:
      return { text: phrase.english, roman: null }
  }
}

/* ------------------------------------------------------------------ */
/* Curated UI dictionary — only these labels change with the global    */
/* language switch (spec §33). Anything absent falls back to English.  */
/* ------------------------------------------------------------------ */

type Dict = Record<string, string>

const HINDI: Dict = {
  Navigation: 'नेविगेशन',
  Translate: 'अनुवाद',
  Health: 'स्वास्थ्य',
  Home: 'होम',
  Profile: 'प्रोफ़ाइल',
  Settings: 'सेटिंग्स',
  Weather: 'मौसम',
  Hotel: 'होटल',
  'My Hotel': 'मेरा होटल',
  Journal: 'डायरी',
  Currency: 'मुद्रा',
  Camera: 'कैमरा',
  'AI Camera': 'एआई कैमरा',
  'AI Chat': 'एआई चैट',
  Attractions: 'आकर्षण',
  Notifications: 'सूचनाएँ',
  Flashlight: 'टॉर्च',
  Capture: 'कैप्चर',
  Maps: 'नक्शे',
  'Offline Maps': 'ऑफ़लाइन नक्शे',
  "Today's Plan": 'आज की योजना',
  'Current Location': 'वर्तमान स्थान',
  Destination: 'गंतव्य',
  Distance: 'दूरी',
  Start: 'शुरू करें',
  Back: 'वापस',
  Language: 'भाषा',
  Sound: 'ध्वनि',
  Brightness: 'चमक',
  'Safe Zone': 'सुरक्षित क्षेत्र',
  'Heart Rate': 'हृदय गति',
  Battery: 'बैटरी',
  Complete: 'पूर्ण',
  Completed: 'पूर्ण',
}

const RAJASTHANI: Dict = {
  Navigation: 'नेविगेशन',
  Translate: 'भाषांतर',
  Health: 'सेहत',
  Home: 'घर',
  Profile: 'प्रोफ़ाइल',
  Settings: 'सेटिंग',
  Weather: 'मौसम',
  Hotel: 'होटल',
  'My Hotel': 'म्हारो होटल',
  Journal: 'बही',
  Currency: 'रुपिया',
  Camera: 'कैमरा',
  'AI Camera': 'एआई कैमरा',
  'AI Chat': 'एआई बातां',
  Attractions: 'ठिकाणा',
  Notifications: 'खबरां',
  Flashlight: 'बत्ती',
  Capture: 'फोटू',
  Maps: 'नकसा',
  'Offline Maps': 'ऑफ़लाइन नकसा',
  "Today's Plan": 'आज रो कार्यक्रम',
  'Current Location': 'अबार री जगा',
  Destination: 'ठिकाणो',
  Distance: 'दूरी',
  Start: 'चालो',
  Back: 'पाछो',
  Language: 'भासा',
  Sound: 'आवाज',
  Brightness: 'उजास',
  'Safe Zone': 'सुरक्षित इलाको',
  'Heart Rate': 'धड़कन',
  Battery: 'बैटरी',
  Complete: 'पूरो',
  Completed: 'पूरो',
}

const DICTS: Record<LanguageId, Dict> = { english: {}, hindi: HINDI, rajasthani: RAJASTHANI }

/** Translate a curated UI label. Unknown keys pass through unchanged. */
export const tr = (key: string, lang: LanguageId): string => DICTS[lang][key] ?? key
