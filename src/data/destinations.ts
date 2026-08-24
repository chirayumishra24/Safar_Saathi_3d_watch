export type Coordinates = { lat: number; lng: number }

export type Destination = {
  id: string
  name: string
  city: string
  /** kilometres from the tour start point (Hawa Mahal) */
  distance: number
  description: string
  /** short line the AI camera returns on recognition */
  tagline: string
  /** CSS gradient stand-in for a landmark photo (no external assets required) */
  image: string
  coordinates: Coordinates
  /** normalised polyline in screen space (0..1) used by the map/route renderer */
  route: Array<[number, number]>
  openHours: string
  ticket: string
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'hawa-mahal',
    name: 'Hawa Mahal',
    city: 'Jaipur',
    distance: 0,
    description:
      'The Palace of Winds. Built in 1799 by Maharaja Sawai Pratap Singh, its 953 latticed windows let royal women watch street festivals unseen.',
    tagline: 'Known as the Palace of Winds.',
    image: 'linear-gradient(160deg,#C85A32 0%,#8B3A1E 45%,#3A1A10 100%)',
    coordinates: { lat: 26.9239, lng: 75.8267 },
    route: [
      [0.18, 0.78],
      [0.32, 0.66],
      [0.44, 0.58],
      [0.58, 0.44],
      [0.72, 0.34],
      [0.84, 0.22],
    ],
    openHours: '09:00 – 17:00',
    ticket: '₹50',
  },
  {
    id: 'city-palace',
    name: 'City Palace',
    city: 'Jaipur',
    distance: 2.6,
    description:
      'The royal residence at the heart of the walled city, blending Rajput and Mughal architecture. Home to the Chandra Mahal and the Mubarak Mahal museum.',
    tagline: 'The living royal residence of Jaipur.',
    image: 'linear-gradient(160deg,#D39A4A 0%,#8A5F22 50%,#2C1E0C 100%)',
    coordinates: { lat: 26.9255, lng: 75.8236 },
    route: [
      [0.18, 0.78],
      [0.3, 0.7],
      [0.42, 0.55],
      [0.6, 0.46],
      [0.78, 0.3],
    ],
    openHours: '09:30 – 17:00',
    ticket: '₹200',
  },
  {
    id: 'jantar-mantar',
    name: 'Jantar Mantar',
    city: 'Jaipur',
    distance: 2.3,
    description:
      'A UNESCO World Heritage observatory of 19 masonry instruments, including the Samrat Yantra — the world’s largest stone sundial, accurate to two seconds.',
    tagline: 'A stone observatory accurate to two seconds.',
    image: 'linear-gradient(160deg,#B8894A 0%,#6E4B24 50%,#241708 100%)',
    coordinates: { lat: 26.9247, lng: 75.8246 },
    route: [
      [0.18, 0.78],
      [0.34, 0.64],
      [0.52, 0.5],
      [0.7, 0.36],
    ],
    openHours: '09:00 – 16:30',
    ticket: '₹200',
  },
  {
    id: 'amber-fort',
    name: 'Amber Fort',
    city: 'Jaipur',
    distance: 11.2,
    description:
      'A hilltop fortress of pale yellow and pink sandstone overlooking Maota Lake, famed for the mirrored Sheesh Mahal hall.',
    tagline: 'The mirrored hilltop fortress above Maota Lake.',
    image: 'linear-gradient(160deg,#C9A227 0%,#7A5C1B 50%,#22190A 100%)',
    coordinates: { lat: 26.9855, lng: 75.8513 },
    route: [
      [0.14, 0.84],
      [0.28, 0.7],
      [0.46, 0.58],
      [0.62, 0.4],
      [0.8, 0.18],
    ],
    openHours: '08:00 – 17:30',
    ticket: '₹500',
  },
  {
    id: 'albert-hall',
    name: 'Albert Hall Museum',
    city: 'Jaipur',
    distance: 4.1,
    description:
      'The oldest museum in Rajasthan, an Indo-Saracenic landmark in Ram Niwas Garden holding miniatures, carpets and an Egyptian mummy.',
    tagline: 'Rajasthan’s oldest museum.',
    image: 'linear-gradient(160deg,#A97C50 0%,#5E4128 50%,#1C1209 100%)',
    coordinates: { lat: 26.9117, lng: 75.8194 },
    route: [
      [0.2, 0.8],
      [0.34, 0.68],
      [0.5, 0.52],
      [0.66, 0.38],
      [0.82, 0.24],
    ],
    openHours: '09:00 – 17:00',
    ticket: '₹150',
  },
]

export const byId = (id: string): Destination =>
  DESTINATIONS.find((d) => d.id === id) ?? DESTINATIONS[0]

/** Ordered nearby list shown by the Attractions app. */
export const NEARBY_ORDER = ['hawa-mahal', 'city-palace', 'jantar-mantar', 'albert-hall', 'amber-fort']
