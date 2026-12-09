// ============================================================
// Centralised quality controller (spec 27).
// Detects rendering capability once, exposes an adaptive tier and
// device pixel ratio used by the WebGL layer + particle counts.
// ============================================================

export type QualityTier = 'ultra' | 'high' | 'medium' | 'low'

export type QualityProfile = {
  tier: QualityTier
  dpr: [number, number]
  particles: number
  cityBuildings: number
  neuralNodes: number
  enablePost: boolean
  enableCharacter: boolean
  enableCursor: boolean
  enableVideo: boolean
  reducedMotion: boolean
  isMobile: boolean
}

function detectGpu(): number {
  // 0 = unknown, higher = stronger. Best-effort, no false claims.
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') ||
      canvas.getContext('webgl')) as WebGLRenderingContext | null
    if (!gl) return 0
    const dbg = gl.getExtension('WEBGL_debug_renderer_info')
    if (!dbg) return 1
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
    const s = renderer.toLowerCase()
    if (/apple m\d|rtx|radeon rx|geforce|arc a/.test(s)) return 3
    if (/iris|apple gpu|adreno 7|mali-g7|mali-g8|apple m1|apple m2/.test(s)) return 2
    if (/intel|adreno 6|mali-g5|powervr/.test(s)) return 1
    return 1
  } catch {
    return 0
  }
}

function computeProfile(): QualityProfile {
  const nav = navigator as Navigator & { deviceMemory?: number }
  const mem = nav.deviceMemory ?? 4
  const cores = navigator.hardwareConcurrency ?? 4
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    window.matchMedia('(max-width: 820px)').matches
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const gpu = detectGpu()

  let tier: QualityTier
  if (isMobile) {
    tier = cores >= 6 && gpu >= 2 && mem >= 6 ? 'medium' : 'low'
  } else if (gpu >= 3 && cores >= 8 && mem >= 8) {
    tier = 'ultra'
  } else if (gpu >= 2 && cores >= 4) {
    tier = 'high'
  } else {
    tier = 'medium'
  }

  const table: Record<QualityTier, Omit<QualityProfile, 'tier'>> = {
    ultra: {
      dpr: [1, 2],
      particles: 9000,
      cityBuildings: 90,
      neuralNodes: 2600,
      enablePost: true,
      enableCharacter: true,
      enableCursor: true,
      enableVideo: true,
      reducedMotion,
      isMobile,
    },
    high: {
      dpr: [1, 1.75],
      particles: 6000,
      cityBuildings: 64,
      neuralNodes: 1800,
      enablePost: false,
      enableCharacter: true,
      enableCursor: true,
      enableVideo: true,
      reducedMotion,
      isMobile,
    },
    medium: {
      dpr: [1, 1.4],
      particles: 3200,
      cityBuildings: 40,
      neuralNodes: 1000,
      enablePost: false,
      enableCharacter: true,
      enableCursor: !isMobile,
      enableVideo: true,
      reducedMotion,
      isMobile,
    },
    low: {
      dpr: [0.85, 1.1],
      particles: 1400,
      cityBuildings: 22,
      neuralNodes: 520,
      enablePost: false,
      enableCharacter: false,
      enableCursor: false,
      enableVideo: false,
      reducedMotion,
      isMobile,
    },
  }

  return { tier, ...table[tier] }
}

let cached: QualityProfile | null = null
export function getQuality(): QualityProfile {
  if (!cached) cached = computeProfile()
  return cached
}
