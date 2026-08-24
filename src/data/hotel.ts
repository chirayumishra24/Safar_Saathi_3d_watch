export type Hotel = {
  name: string
  room: string
  address: string
  /** kilometres from the current tour position */
  distance: number
  checkIn: string
  checkOut: string
  phone: string
  wifi: string
}

export const HOTEL: Hotel = {
  name: 'Royal Heritage Hotel',
  room: '204',
  address: 'Chandpole Bazaar, Pink City, Jaipur 302001',
  distance: 1.4,
  checkIn: '24 Aug, 14:00',
  checkOut: '27 Aug, 11:00',
  phone: '+91 141 000 0204',
  wifi: 'RoyalHeritage_Guest',
}
