// ============================================================
// SPIDO EVENT — canonical event content.
// Single source of truth for copy, so sections never invent data.
// Anything not yet confirmed stays as an explicit "Announcing Soon".
// ============================================================

export type GameEvent = {
  id: 'freefire' | 'bgmi'
  name: string
  short: string
  tagline: string
  fee: string
  teamSize: string
  perks: string[]
  cta: string
  accent: 'crimson'
  video: string
  poster: string
}

export const GAMES: GameEvent[] = [
  {
    id: 'freefire',
    name: 'Free Fire',
    short: 'FF',
    tagline: 'THE BATTLE BEGINS',
    fee: '₹599',
    teamSize: '4 players per team',
    perks: [
      'Free Wi-Fi',
      'Lunch',
      'Charging facilities',
      'Exclusive prizes, gifts & awards for top 3 teams',
    ],
    cta: 'Register Your Squad',
    accent: 'crimson',
    // No per-title licensed gameplay loop was supplied; the shared cinematic
    // plate is used as ambient motion behind each poster (spec 30 — no broken URLs).
    video: '/assets/video/cinematic-loop.mp4',
    poster: '/assets/img/freefire-poster.jpg',
  },
  {
    id: 'bgmi',
    name: 'Battlegrounds Mobile India',
    short: 'BGMI',
    tagline: 'SURVIVE. DOMINATE. WIN.',
    fee: '₹599',
    teamSize: '4 players per team',
    perks: [
      'Free Wi-Fi',
      'Lunch',
      'Charging facilities',
      'Exclusive prizes, gifts & awards for top 3 teams',
    ],
    cta: 'Register Your Squad',
    accent: 'crimson',
    video: '/assets/video/cinematic-loop.mp4',
    poster: '/assets/img/bgmi-poster.jpg',
  },
]

export const HACKATHON_ROUNDS = [
  {
    id: 'ideate',
    label: 'ROUND 01',
    title: 'IDEATE',
    copy: 'A holographic blueprint assembles. Individual lines connect into a three-dimensional solution architecture.',
  },
  {
    id: 'build',
    label: 'ROUND 02',
    title: 'BUILD',
    copy: 'Digital components assemble into a working product. Code fragments travel along organised data pathways.',
  },
  {
    id: 'pitch',
    label: 'ROUND 03',
    title: 'PITCH',
    copy: 'A futuristic stage rises. Spotlights activate. The final product appears in a holographic display.',
  },
] as const

export const HACKATHON_FACTS = [
  'Three competitive rounds',
  'Problem statement revealed on event day',
  'No pre-built projects allowed',
  'Live development',
  'Free Wi-Fi',
  'Food',
  'Charging facilities',
  'Exclusive merchandise for every attendee',
  'Winner prizes & goodies',
  'Networking & marketing opportunities',
]

export type Partner = {
  id: string
  name: string
  domain: 'gaming' | 'hackathon' | 'technology' | 'ai'
  role: string
  note: string
  /** Official brand colour used for the enclosure accent */
  brand: string
  /** Optional path to a VERIFIED official logo. Left unset until a real
   *  asset is supplied — do not point at files that do not exist. */
  logo?: string
}

// Logos are placeholder wordmarks rendered procedurally until verified
// brand assets are supplied (spec 18/30 — do not fabricate logos).
export const PARTNERS: Partner[] = [
  {
    id: 'aws',
    name: 'AWS',
    domain: 'technology',
    role: 'Technology Partner',
    note: 'Cloud infrastructure & technical placement',
    brand: '#FF9900',
  },
  {
    id: 'buyhatke',
    name: 'Buyhatke',
    domain: 'hackathon',
    role: 'Hackathon Partner',
    note: 'Primary visibility across the hackathon universe',
    brand: '#2F6BFF',
  },
  {
    id: 'fragnado',
    name: 'Fragnado eSports',
    domain: 'gaming',
    role: 'eSports Partner',
    note: 'Primary visibility across the gaming universe',
    brand: '#E50932',
  },
  {
    id: 'fireblaze',
    name: 'Fireblaze',
    domain: 'ai',
    role: 'AI & Learning Partner',
    note: 'AI masterclass & learning placement',
    brand: '#FF5A1F',
  },
]

export type LeaderboardCategory = 'freefire' | 'bgmi' | 'hackathon'

export const LEADERBOARD_CATEGORIES: {
  id: LeaderboardCategory
  label: string
  accent: 'crimson' | 'electric'
}[] = [
  { id: 'freefire', label: 'Free Fire', accent: 'crimson' },
  { id: 'bgmi', label: 'BGMI', accent: 'crimson' },
  { id: 'hackathon', label: 'Hackathon', accent: 'electric' },
]

/** Real results are not published yet — never invent teams/scores (spec 19). */
export const LEADERBOARD_RESULTS: Record<
  LeaderboardCategory,
  { rank: number; team: string; score: string }[]
> = {
  freefire: [],
  bgmi: [],
  hackathon: [],
}

export const SITE = {
  name: 'SPIDO EVENT',
  org: 'Amity University Patna',
  kind: 'Two-Day Technology Festival',
  dates: 'Dates Announcing Soon',
  venue: 'Amity University Patna',
  heroTitle: 'SPIDO EVENT',
  heroSub: 'ENTER THE MULTIVERSE',
  heroLine: 'PLAY. BUILD. INNOVATE.',
  prizeHeadline: '₹10,00,000',
  prizeLabel: 'STATE-LEVEL PRIZE POOL',
  prizeDisclaimer:
    'The ₹10,00,000 prize pool belongs to the proposed state-level competition, not the SPIDO campus event. State-level qualification is subject to official confirmation.',
  ending: 'YOUR NEXT MOVE STARTS HERE.',
  nav: [
    { id: 'home', label: 'Home' },
    { id: 'events', label: 'Events' },
    { id: 'schedule', label: 'Schedule' },
    { id: 'partners', label: 'Partners' },
    { id: 'leaderboard', label: 'Leaderboard' },
  ],
} as const

export const CHAPTERS = [
  { id: 'arrival', index: '01', title: 'THE ARRIVAL' },
  { id: 'battle', index: '02', title: 'THE BATTLE' },
  { id: 'portal', index: '03', title: 'THE PORTAL' },
  { id: 'intelligence', index: '04', title: 'THE INTELLIGENCE' },
  { id: 'champions', index: '05', title: 'THE CHAMPIONS' },
  { id: 'final', index: '06', title: 'THE FINAL MOVE' },
] as const
