export type AIExchange = { id: string; question: string; answer: string }

/** Scripted local answers — no network call (spec §16). */
export const AI_EXCHANGES: AIExchange[] = [
  {
    id: 'what-is-this-place',
    question: 'What is this place?',
    answer:
      'You are near Hawa Mahal, one of Jaipur’s most iconic landmarks. Its five-storey facade has 953 windows built so royal women could watch the street unseen.',
  },
  {
    id: 'visit-nearby',
    question: 'What should I visit nearby?',
    answer:
      'City Palace is 2.6 km away and Jantar Mantar 2.3 km. Both sit inside the walled city, so you can walk between them in under fifteen minutes.',
  },
  {
    id: 'tell-hawa-mahal',
    question: 'Tell me about Hawa Mahal.',
    answer:
      'Built in 1799 by Maharaja Sawai Pratap Singh and designed by Lal Chand Ustad, its honeycomb facade is shaped like Krishna’s crown and cools the interior by funnelling breeze — which is why it is called the Palace of Winds.',
  },
  {
    id: 'where-hotel',
    question: 'Where is my hotel?',
    answer:
      'Royal Heritage Hotel, room 204, is 1.4 km north-west on Chandpole Bazaar. I can start navigation whenever you are ready.',
  },
  {
    id: 'how-far-city-palace',
    question: 'How far is City Palace?',
    answer:
      'City Palace is 2.6 km from you — about 12 minutes by road, or 30 minutes on foot through Sireh Deori Bazaar.',
  },
]

export const AI_FALLBACK =
  'Demo response not available. Pick one of the suggested questions to see a scripted answer from the on-device guide.'
