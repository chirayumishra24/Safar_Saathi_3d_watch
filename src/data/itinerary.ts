export type ItineraryItem = {
  id: string
  time: string
  destination: string
  destinationId: string | null
  note: string
  completed: boolean
}

export const ITINERARY: ItineraryItem[] = [
  { id: 'it-1', time: '10:00', destination: 'Hawa Mahal', destinationId: 'hawa-mahal', note: 'Best light from the east side', completed: false },
  { id: 'it-2', time: '11:30', destination: 'City Palace', destinationId: 'city-palace', note: 'Chandra Mahal guided tour', completed: false },
  { id: 'it-3', time: '13:00', destination: 'Lunch', destinationId: null, note: 'Laxmi Misthan Bhandar, Johari Bazaar', completed: false },
  { id: 'it-4', time: '15:00', destination: 'Amber Fort', destinationId: 'amber-fort', note: 'Sheesh Mahal before sunset', completed: false },
]

export type JournalEntry = {
  id: string
  destinationId: string
  name: string
  visited: boolean
}

export const JOURNAL: JournalEntry[] = [
  { id: 'j-1', destinationId: 'hawa-mahal', name: 'Hawa Mahal', visited: true },
  { id: 'j-2', destinationId: 'city-palace', name: 'City Palace', visited: true },
  { id: 'j-3', destinationId: 'jantar-mantar', name: 'Jantar Mantar', visited: false },
  { id: 'j-4', destinationId: 'amber-fort', name: 'Amber Fort', visited: false },
]
