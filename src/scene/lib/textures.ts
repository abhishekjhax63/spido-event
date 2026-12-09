// Procedural canvas textures — no external image dependencies, so the
// cinematic layer never depends on broken remote URLs (spec 30).

import * as THREE from 'three'

/** Emissive building-window atlas: a grid of lit / dark cells. */
export function createWindowTexture(opts?: {
  cols?: number
  rows?: number
  palette?: string[]
}): THREE.CanvasTexture {
  const cols = opts?.cols ?? 18
  const rows = opts?.rows ?? 40
  const palette = opts?.palette ?? ['#ffd9a0', '#ffe9c4', '#bfe6ff', '#ff6a86', '#8fb4ff']

  const cw = 8
  const ch = 6
  const canvas = document.createElement('canvas')
  canvas.width = cols * cw
  canvas.height = rows * ch
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#05060a'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      if (Math.random() > 0.44) continue
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)]
      ctx.globalAlpha = 0.35 + Math.random() * 0.65
      ctx.fillRect(x * cw + 1, y * ch + 1, cw - 2, ch - 2)
    }
  }
  ctx.globalAlpha = 1

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

/** Soft radial glow sprite used for particles, sparks and light bloom stand-ins. */
export function createGlowTexture(color = '#ffffff', softness = 0.5): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grd = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  const c = new THREE.Color(color)
  grd.addColorStop(0, `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},1)`)
  grd.addColorStop(softness, `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},0.35)`)
  grd.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grd
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Fractal cloud / fog billboard texture. */
export function createCloudTexture(seed = 1): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, size, size)

  let s = seed * 9301 + 49297
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }

  for (let i = 0; i < 90; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = 18 + rand() * 46
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, 'rgba(180,196,220,0.20)')
    g.addColorStop(1, 'rgba(180,196,220,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}

/** Technical grid floor texture (arena / lab). */
export function createGridTexture(color = '#185adb'): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#04050a'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = color
  ctx.globalAlpha = 0.5
  ctx.lineWidth = 2
  for (let i = 0; i <= 8; i++) {
    const p = (i / 8) * size
    ctx.beginPath()
    ctx.moveTo(p, 0)
    ctx.lineTo(p, size)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, p)
    ctx.lineTo(size, p)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  return tex
}
