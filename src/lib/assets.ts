// ============================================================
// SPIDO EVENT — asset manifest (spec 30).
// Single place that declares every cinematic asset, its status and
// the honest fallback used when a production asset is not supplied.
// `status: 'fallback'` means we render a polished procedural stand-in
// rather than fabricating a licensed asset.
// ============================================================

export type AssetStatus = 'ready' | 'fallback' | 'pending'

export type AssetEntry = {
  id: string
  kind: 'image' | 'video' | 'model' | 'brand' | 'audio'
  src: string
  status: AssetStatus
  /** What this asset is used for. */
  use: string
  /** Honest note about provenance / fallback (shown in the manifest of the code, not the UI). */
  note?: string
}

export const ASSETS: AssetEntry[] = [
  // --- Environment plates (AI-generated, supplied) ---
  {
    id: 'hero-city',
    kind: 'image',
    src: '/assets/img/hero-city.jpg',
    status: 'ready',
    use: 'Chapter 01 — rooftop city environment plate',
  },
  {
    id: 'hero-character',
    kind: 'image',
    src: '/assets/img/hero-character.jpg',
    status: 'ready',
    use: 'Character reference plate used as a masked cinematic cut-out layer',
    note: 'Static reference art. The living character in 3D is a procedural rigged stand-in (see /src/scene/objects/Hero.tsx).',
  },
  {
    id: 'arena',
    kind: 'image',
    src: '/assets/img/arena.jpg',
    status: 'ready',
    use: 'Gaming universe — arena atmosphere plate',
  },
  {
    id: 'lab',
    kind: 'image',
    src: '/assets/img/lab.jpg',
    status: 'ready',
    use: 'Hackathon universe — innovation lab plate',
  },
  {
    id: 'freefire-poster',
    kind: 'image',
    src: '/assets/img/freefire-poster.jpg',
    status: 'ready',
    use: 'Free Fire showcase battlefield layer',
  },
  {
    id: 'bgmi-poster',
    kind: 'image',
    src: '/assets/img/bgmi-poster.jpg',
    status: 'ready',
    use: 'BGMI showcase battlefield layer',
  },

  // --- Cinematic motion ---
  {
    id: 'cinematic-loop',
    kind: 'video',
    src: '/assets/video/cinematic-loop.mp4',
    status: 'ready',
    use: 'Reusable cinematic environment loop (loader → hero hand-off, arena & lab ambience)',
    note: 'Supplied 27s cinematic clip, reused as the shared motion plate.',
  },

  // --- 3D ---
  {
    id: 'hero-rig',
    kind: 'model',
    src: 'procedural://Hero.tsx',
    status: 'fallback',
    use: 'Continuous character journey across all six chapters',
    note: 'No licensed animated superhero GLB is available. A procedural, articulated 3D figure (bone hierarchy + procedural cycles) is used so movement is real 3D animation, never a CSS translation of a flat image.',
  },
  {
    id: 'mech-spider',
    kind: 'model',
    src: 'procedural://Spider.tsx',
    status: 'fallback',
    use: 'Loader assembly sequence + decorative easter-egg spider',
    note: 'Procedurally generated 8-legged mechanical spider (core, articulated legs, spark emitters).',
  },
  {
    id: 'neural-core',
    kind: 'model',
    src: 'procedural://NeuralCore.tsx',
    status: 'fallback',
    use: 'AI Masterclass interactive core',
    note: 'GPU point-cloud neural network with pointer-reactive connections.',
  },
  {
    id: 'trophy',
    kind: 'model',
    src: 'procedural://Trophy.tsx',
    status: 'fallback',
    use: '₹10L championship reveal + podium',
    note: 'Procedural golden trophy (lathe geometry) on a rising mechanical platform.',
  },

  // --- Brand ---
  {
    id: 'favicon',
    kind: 'brand',
    src: '/assets/brand/favicon.svg',
    status: 'ready',
    use: 'Browser favicon',
  },
  {
    id: 'emblem',
    kind: 'brand',
    src: '/assets/brand/emblem.svg',
    status: 'ready',
    use: 'Original spider emblem (loader, ending, social)',
  },
  {
    id: 'wordmark',
    kind: 'brand',
    src: 'inline://Wordmark.tsx',
    status: 'ready',
    use: 'Custom SPIDO / EVENT wordmark (metallic, crimson-edged)',
  },

  // --- Partner brand assets ---
  {
    id: 'partner-logos',
    kind: 'brand',
    src: 'inline://PartnerMark.tsx',
    status: 'fallback',
    use: 'Partner exhibition corridor',
    note: 'Verified official logos were not supplied. Each partner is rendered as a typographic wordmark in its declared brand colour (no fabricated logo marks, no invented claims), ready to swap for the real asset.',
  },
]

export const ASSET_BY_ID = Object.fromEntries(ASSETS.map((a) => [a.id, a]))
