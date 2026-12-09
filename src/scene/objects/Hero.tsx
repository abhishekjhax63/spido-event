// ============================================================
// SPIDO EVENT — procedural superhero figure.
//
// HONEST NOTE (spec 09 / 30): no licensed animated superhero model is
// available, so this is a polished PROCEDURAL FALLBACK. It is a real
// articulated 3D rig (hip → spine → chest → neck → head, plus two 3-joint
// arms and two 3-joint legs). All movement is skeletal pose blending driven
// procedurally — never a CSS translation of a flat image.
//
// Poses: crouch · stand · swing · land · shoot · walk
// ============================================================

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { lens, suitFabric, suitPlate, titanium } from '../lib/materials'
import { damp } from '../lib/rng'

export type HeroPose = 'crouch' | 'stand' | 'swing' | 'land' | 'shoot' | 'walk'

type Joints = Record<string, [number, number, number]>

const ZERO: Joints = {
  hips: [0, 0, 0],
  spine: [0, 0, 0],
  chest: [0, 0, 0],
  neck: [0, 0, 0],
  head: [0, 0, 0],
  shL: [0, 0, 0.18],
  elL: [0, 0, 0],
  wrL: [0, 0, 0],
  shR: [0, 0, -0.18],
  elR: [0, 0, 0],
  wrR: [0, 0, 0],
  thL: [0, 0, 0],
  knL: [0, 0, 0],
  anL: [0, 0, 0],
  thR: [0, 0, 0],
  knR: [0, 0, 0],
  anR: [0, 0, 0],
}

const POSES: Record<HeroPose, Joints> = {
  stand: {
    ...ZERO,
    spine: [0.03, 0, 0],
    chest: [0.02, 0, 0],
    shL: [-0.1, 0, 0.2],
    elL: [-0.35, 0, 0],
    shR: [-0.1, 0, -0.2],
    elR: [-0.35, 0, 0],
  },
  crouch: {
    ...ZERO,
    hips: [0.18, 0, 0],
    spine: [0.14, 0, 0],
    chest: [0.2, 0, 0],
    neck: [-0.28, 0, 0],
    head: [-0.2, 0, 0],
    thL: [-1.35, 0, -0.12],
    knL: [2.05, 0, 0],
    anL: [-0.55, 0, 0],
    thR: [-1.12, 0.16, 0.12],
    knR: [1.9, 0, 0],
    anR: [-0.5, 0, 0],
    shL: [-0.5, 0, 0.8],
    elL: [-1.2, 0.2, 0],
    shR: [-0.95, 0, -0.35],
    elR: [-1.5, -0.2, 0],
  },
  land: {
    ...ZERO,
    hips: [0.3, 0, 0],
    spine: [0.22, 0, 0],
    chest: [0.3, 0, 0],
    neck: [-0.3, 0, 0],
    head: [-0.24, 0, 0],
    thL: [-1.7, 0, -0.2],
    knL: [2.5, 0, 0],
    anL: [-0.7, 0, 0],
    thR: [-1.7, 0, 0.2],
    knR: [2.5, 0, 0],
    anR: [-0.7, 0, 0],
    shL: [-1.1, 0, 1.15],
    elL: [-1.0, 0, 0],
    shR: [-1.1, 0, -1.15],
    elR: [-1.0, 0, 0],
  },
  swing: {
    ...ZERO,
    hips: [-0.25, 0, 0],
    spine: [-0.12, 0, 0],
    chest: [-0.1, 0, 0],
    neck: [0.3, 0, 0],
    head: [0.24, 0, 0],
    shL: [0, 0, 2.75],
    elL: [-0.25, 0, 0],
    shR: [0, 0, -2.75],
    elR: [-0.25, 0, 0],
    thL: [0.75, 0, -0.1],
    knL: [0.5, 0, 0],
    thR: [0.5, 0, 0.1],
    knR: [0.85, 0, 0],
    anL: [0.25, 0, 0],
    anR: [0.25, 0, 0],
  },
  shoot: {
    ...ZERO,
    hips: [0.1, -0.2, 0],
    spine: [0.08, 0, 0],
    chest: [0.1, 0, 0],
    neck: [-0.2, 0, 0],
    head: [-0.24, 0, 0],
    shR: [-2.15, 0, -0.22],
    elR: [-0.18, 0, 0],
    wrR: [0, 0, 0],
    shL: [0.5, 0, 0.5],
    elL: [-1.4, 0, 0],
    thL: [-0.5, 0, -0.15],
    knL: [1.0, 0, 0],
    thR: [-0.3, 0.1, 0.15],
    knR: [0.7, 0, 0],
  },
  walk: {
    ...ZERO,
    spine: [0.04, 0, 0],
    shL: [-0.2, 0, 0.28],
    elL: [-0.5, 0, 0],
    shR: [-0.2, 0, -0.28],
    elR: [-0.5, 0, 0],
  },
}

const JOINTS = Object.keys(ZERO)

type Props = {
  pose?: HeroPose
  scale?: number
  /** 0..1 blend speed multiplier */
  urgency?: number
  /** enable the idle breathing layer */
  breathe?: boolean
}

export function Hero({ pose = 'stand', scale = 1, urgency = 1, breathe = true }: Props) {
  const refs = useRef<Record<string, THREE.Group | null>>({})
  const reg = (k: string) => (o: THREE.Group | null) => {
    refs.current[k] = o
  }

  const target = useRef<Joints>(POSES[pose])
  const mats = useMemo(
    () => ({
      suit: suitFabric(),
      plate: suitPlate(),
      lens: lens('#8fd0ff'),
      trim: titanium({ color: '#40454f' }),
    }),
    [],
  )

  // keep a working copy so we don't mutate the shared pose tables
  const current = useRef<Joints>(Object.fromEntries(JOINTS.map((k) => [k, [...POSES[pose][k]] as [number, number, number]])))

  useFrame((_, dt) => {
    target.current = POSES[pose]
    const t = performance.now() * 0.001
    const lambda = 6 * urgency

    for (const k of JOINTS) {
      const g = refs.current[k]
      if (!g) continue
      const tgt = target.current[k]
      let [tx, ty, tz] = tgt

      // procedural locomotion / idle layers (real skeletal motion)
      if (pose === 'walk') {
        if (k === 'thL') tx += -0.55 + Math.sin(t * 4.2) * 0.52
        if (k === 'thR') tx += -0.55 + Math.sin(t * 4.2 + Math.PI) * 0.52
        if (k === 'knL') tx += 0.55 + Math.max(0, -Math.sin(t * 4.2)) * 1.05
        if (k === 'knR') tx += 0.55 + Math.max(0, -Math.sin(t * 4.2 + Math.PI)) * 1.05
        if (k === 'shL') tx += Math.sin(t * 4.2) * 0.5
        if (k === 'shR') tx += Math.sin(t * 4.2 + Math.PI) * 0.5
        if (k === 'hips') tz += Math.sin(t * 8.4) * 0.04
      }
      if (pose === 'swing') {
        if (k === 'shL') tz += Math.sin(t * 2.2) * 0.09
        if (k === 'shR') tz += -Math.sin(t * 2.2) * 0.09
        if (k === 'hips') ty += Math.sin(t * 1.6) * 0.08
      }
      if (breathe) {
        if (k === 'chest') tx += Math.sin(t * 1.6) * 0.02
        if (k === 'head') tx += Math.sin(t * 0.9) * 0.02
      }

      const c = current.current[k]
      c[0] = damp(c[0], tx, lambda, dt)
      c[1] = damp(c[1], ty, lambda, dt)
      c[2] = damp(c[2], tz, lambda, dt)
      g.rotation.set(c[0], c[1], c[2])
    }

    // subtle root sway for life
    const root = refs.current.hips
    if (root) root.position.y = Math.sin(t * 1.2) * 0.02
  })

  return (
    <group scale={scale} dispose={null}>
      {/* HIPS → SPINE → CHEST → NECK → HEAD */}
      <group ref={reg('hips')} position={[0, 1.02, 0]}>
        <mesh position={[0, 0.06, 0]} scale={[0.34, 0.22, 0.24]}>
          <sphereGeometry args={[1, 20, 16]} />
          <primitive object={mats.plate} attach="material" />
        </mesh>

        <group ref={reg('spine')} position={[0, 0.18, 0]}>
          <mesh position={[0, 0.16, 0]} scale={[0.34, 0.26, 0.23]}>
            <capsuleGeometry args={[0.5, 0.24, 6, 14]} />
            <primitive object={mats.suit} attach="material" />
          </mesh>

          <group ref={reg('chest')} position={[0, 0.36, 0]}>
            <mesh position={[0, 0.12, 0]} scale={[0.42, 0.3, 0.26]}>
              <capsuleGeometry args={[0.5, 0.3, 8, 18]} />
              <primitive object={mats.suit} attach="material" />
            </mesh>
            {/* chest armour + emblem plate */}
            <mesh position={[0, 0.14, 0.22]} scale={[0.3, 0.24, 0.1]}>
              <sphereGeometry args={[1, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <primitive object={mats.plate} attach="material" />
            </mesh>
            <mesh position={[0, 0.14, 0.3]}>
              <octahedronGeometry args={[0.09, 0]} />
              <primitive object={lens('#ff3b5c')} attach="material" />
            </mesh>

            {/* ARMS */}
            {(['L', 'R'] as const).map((side) => {
              const s = side === 'L' ? 1 : -1
              return (
                <group
                  key={side}
                  ref={reg(`sh${side}`)}
                  position={[0.46 * s, 0.24, 0]}
                >
                  <mesh position={[0, -0.24, 0]} scale={[0.13, 0.26, 0.13]}>
                    <capsuleGeometry args={[0.5, 0.3, 6, 12]} />
                    <primitive object={mats.suit} attach="material" />
                  </mesh>
                  <group ref={reg(`el${side}`)} position={[0, -0.48, 0]}>
                    <mesh position={[0, -0.22, 0]} scale={[0.11, 0.24, 0.11]}>
                      <capsuleGeometry args={[0.5, 0.3, 6, 12]} />
                      <primitive object={mats.suit} attach="material" />
                    </mesh>
                    {/* web-shooter wrist band */}
                    <mesh position={[0, -0.44, 0]} rotation-x={Math.PI / 2}>
                      <cylinderGeometry args={[0.12, 0.12, 0.1, 12]} />
                      <primitive object={mats.trim} attach="material" />
                    </mesh>
                    <group ref={reg(`wr${side}`)} position={[0, -0.46, 0]}>
                      <mesh scale={[0.09, 0.11, 0.07]}>
                        <sphereGeometry args={[1, 12, 10]} />
                        <primitive object={mats.plate} attach="material" />
                      </mesh>
                    </group>
                  </group>
                </group>
              )
            })}

            {/* NECK + HEAD/MASK */}
            <group ref={reg('neck')} position={[0, 0.34, 0]}>
              <mesh position={[0, 0.05, 0]}>
                <cylinderGeometry args={[0.11, 0.12, 0.14, 12]} />
                <primitive object={mats.suit} attach="material" />
              </mesh>
              <group ref={reg('head')} position={[0, 0.2, 0]}>
                <mesh scale={[0.23, 0.26, 0.24]}>
                  <sphereGeometry args={[1, 24, 20]} />
                  <primitive object={mats.suit} attach="material" />
                </mesh>
                {/* mask lenses */}
                <mesh position={[0.09, 0.02, 0.2]} rotation={[0, 0.3, 0.35]} scale={[0.1, 0.065, 0.05]}>
                  <sphereGeometry args={[1, 16, 12]} />
                  <primitive object={mats.lens} attach="material" />
                </mesh>
                <mesh position={[-0.09, 0.02, 0.2]} rotation={[0, -0.3, -0.35]} scale={[0.1, 0.065, 0.05]}>
                  <sphereGeometry args={[1, 16, 12]} />
                  <primitive object={mats.lens} attach="material" />
                </mesh>
                {/* mask webbing ridges */}
                <mesh position={[0, 0.02, 0.21]} rotation-x={Math.PI / 2}>
                  <torusGeometry args={[0.14, 0.008, 6, 20]} />
                  <primitive object={mats.trim} attach="material" />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* LEGS */}
        {(['L', 'R'] as const).map((side) => {
          const s = side === 'L' ? 1 : -1
          return (
            <group key={side} ref={reg(`th${side}`)} position={[0.17 * s, -0.06, 0]}>
              <mesh position={[0, -0.3, 0]} scale={[0.15, 0.32, 0.15]}>
                <capsuleGeometry args={[0.5, 0.34, 6, 12]} />
                <primitive object={mats.plate} attach="material" />
              </mesh>
              <group ref={reg(`kn${side}`)} position={[0, -0.62, 0]}>
                <mesh position={[0, -0.28, 0]} scale={[0.12, 0.3, 0.12]}>
                  <capsuleGeometry args={[0.5, 0.34, 6, 12]} />
                  <primitive object={mats.suit} attach="material" />
                </mesh>
                <group ref={reg(`an${side}`)} position={[0, -0.6, 0]}>
                  <mesh position={[0, -0.05, 0.1]} scale={[0.11, 0.07, 0.24]}>
                    <boxGeometry args={[1, 1, 1]} />
                    <primitive object={mats.plate} attach="material" />
                  </mesh>
                </group>
              </group>
            </group>
          )
        })}
      </group>
    </group>
  )
}
