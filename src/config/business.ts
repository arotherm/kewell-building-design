export const business = {
  name: 'Kewell Building Design',
  shortName: 'Kewell',
  person: 'Jordan Kewell',
  role: 'Building Designer',
  location: 'Barrie, Ontario',
  region: 'Barrie and surrounding communities',
  description:
    'Building design and permit drawing support for additions, renovations, decks and new homes.',
} as const

export type ProjectType = 'Addition' | 'Renovation' | 'Deck' | 'New Home' | 'Not Sure Yet'

export const projectTypes: ProjectType[] = [
  'Addition',
  'Renovation',
  'Deck',
  'New Home',
  'Not Sure Yet',
]
