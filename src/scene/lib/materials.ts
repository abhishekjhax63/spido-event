// Shared material factory. Centralised so the whole cinematic universe
// uses one consistent lighting/material language (spec 04) and so
// materials can be reused + disposed predictably (spec 27).

import * as THREE from 'three'

export const SP = {
  absolute: '#030407',
  obsidian: '#08090e',
  crimson: '#e50932',
  crimsonDeep: '#850c25',
  electric: '#185adb',
  titanium: '#a7b1c2',
  platinum: '#f4f6fa',
} as const

/** Brushed titanium — the structural material of the whole interface. */
export function titanium(opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  return new THREE.MeshStandardMaterial({
    color: '#5b6270',
    metalness: 1,
    roughness: 0.38,
    envMapIntensity: 1.1,
    ...opts,
  })
}

/** Dark obsidian shell — matte, absorbs light, hides silhouettes. */
export function obsidian(opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  return new THREE.MeshStandardMaterial({
    color: '#08090e',
    metalness: 0.6,
    roughness: 0.72,
    ...opts,
  })
}

/** Carbon fibre weave approximation. */
export function carbon() {
  return new THREE.MeshStandardMaterial({
    color: '#0a0b10',
    metalness: 0.7,
    roughness: 0.55,
  })
}

/** Crimson competitive energy — emissive. */
export function crimsonEnergy(intensity = 2.4) {
  return new THREE.MeshStandardMaterial({
    color: '#3a0210',
    emissive: new THREE.Color(SP.crimson),
    emissiveIntensity: intensity,
    metalness: 0.4,
    roughness: 0.4,
    toneMapped: false,
  })
}

/** Electric-blue innovation energy — emissive. */
export function electricEnergy(intensity = 2.4) {
  return new THREE.MeshStandardMaterial({
    color: '#02102e',
    emissive: new THREE.Color(SP.electric),
    emissiveIntensity: intensity,
    metalness: 0.4,
    roughness: 0.4,
    toneMapped: false,
  })
}

/** Champion gold. */
export function gold() {
  return new THREE.MeshStandardMaterial({
    color: '#c9a227',
    metalness: 1,
    roughness: 0.26,
    emissive: new THREE.Color('#5a3c00'),
    emissiveIntensity: 0.35,
  })
}

export function silver() {
  return new THREE.MeshStandardMaterial({ color: '#c3c9d4', metalness: 1, roughness: 0.22 })
}

export function bronze() {
  return new THREE.MeshStandardMaterial({ color: '#a86a3c', metalness: 1, roughness: 0.34 })
}

/** Smoked glass — use sparingly; transmission is expensive (spec 27). */
export function smokedGlass(transmission = 0.9) {
  return new THREE.MeshPhysicalMaterial({
    color: '#0d1016',
    metalness: 0.2,
    roughness: 0.08,
    transmission,
    thickness: 0.6,
    ior: 1.4,
    transparent: true,
    opacity: 0.72,
    envMapIntensity: 1.4,
  })
}

/** Superhero tactical suit fabric — deep crimson with subtle sheen. */
export function suitFabric() {
  return new THREE.MeshStandardMaterial({
    color: '#8f0f24',
    metalness: 0.45,
    roughness: 0.52,
  })
}

export function suitPlate() {
  return new THREE.MeshStandardMaterial({
    color: '#120a10',
    metalness: 0.85,
    roughness: 0.35,
  })
}

/** Web/mask lens glow. */
export function lens(color: string = SP.electric) {
  return new THREE.MeshStandardMaterial({
    color: '#04122b',
    emissive: new THREE.Color(color),
    emissiveIntensity: 3,
    toneMapped: false,
  })
}
