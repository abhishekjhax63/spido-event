// ============================================================
// Optional cinematic sound (spec 25).
// Sounds are synthesised with the Web Audio API (generated tones + noise)
// — NOT copyrighted tracks. Disabled by default; nothing autoplays.
// ============================================================

let ctx: AudioContext | null = null
let enabled = false

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

export function setSoundEnabled(on: boolean) {
  enabled = on
  if (on) {
    const a = audio()
    if (a && a.state === 'suspended') void a.resume()
  }
}

export function isSoundEnabled() {
  return enabled
}

function blip(freq: number, dur: number, type: OscillatorType, gain: number) {
  if (!enabled) return
  const a = audio()
  if (!a) return
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, a.currentTime)
  g.gain.setValueAtTime(0.0001, a.currentTime)
  g.gain.exponentialRampToValueAtTime(gain, a.currentTime + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur)
  osc.connect(g)
  g.connect(a.destination)
  osc.start()
  osc.stop(a.currentTime + dur + 0.02)
}

function noise(dur: number, gain: number, from: number, to: number) {
  if (!enabled) return
  const a = audio()
  if (!a) return
  const frames = Math.floor(a.sampleRate * dur)
  const buffer = a.createBuffer(1, frames, a.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames)
  const src = a.createBufferSource()
  src.buffer = buffer
  const filter = a.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(from, a.currentTime)
  filter.frequency.exponentialRampToValueAtTime(to, a.currentTime + dur)
  const g = a.createGain()
  g.gain.setValueAtTime(gain, a.currentTime)
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(a.destination)
  src.start()
}

/** Metallic interface click. */
export function playClick() {
  blip(320, 0.06, 'square', 0.025)
  blip(180, 0.09, 'triangle', 0.02)
}

/** Web-swing / mechanical whoosh. */
export function playWhoosh() {
  noise(0.5, 0.05, 200, 1800)
}

/** Energy pulse / activation. */
export function playEnergy() {
  blip(140, 0.5, 'sawtooth', 0.02)
  noise(0.7, 0.04, 600, 200)
}
