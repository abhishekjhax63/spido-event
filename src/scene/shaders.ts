// Optimised custom GLSL used in a few places only (spec 05): the energy
// portal, holographic panels and the neural data layers. Everything else
// uses cheap built-in materials so the shader budget stays small.

import * as THREE from 'three'

/** Swirling portal/vortex energy field. */
export function portalMaterial(colorA = '#e50932', colorB = '#185adb') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uProgress;
      uniform vec3 uColorA;
      uniform vec3 uColorB;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p){
        vec2 i = floor(p); vec2 f = fract(p);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float ang = atan(p.y, p.x);
        float swirl = ang + uTime * 0.9 - r * 3.2;
        float n = noise(vec2(swirl * 1.6, r * 3.0 - uTime * 0.6));
        float ring = smoothstep(1.0, 0.2, r) * (0.55 + 0.45 * n);
        float core = smoothstep(0.42, 0.0, r);
        float alpha = ring * smoothstep(1.02, 0.6, r);
        vec3 col = mix(uColorA, uColorB, clamp(uProgress + n * 0.25, 0.0, 1.0));
        col += core * vec3(1.0);
        gl_FragColor = vec4(col, alpha * (0.55 + 0.45 * uProgress));
      }
    `,
  })
}

/** Holographic panel — scanlines + fresnel-ish edge. */
export function holoMaterial(color = '#185adb') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vNormal;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      varying vec3 vNormal;
      uniform float uTime;
      uniform vec3 uColor;
      void main() {
        float scan = 0.5 + 0.5 * sin((vUv.y * 90.0) - uTime * 3.0);
        float grid = smoothstep(0.48, 0.5, abs(fract(vUv.x * 12.0) - 0.5)) +
                     smoothstep(0.48, 0.5, abs(fract(vUv.y * 12.0) - 0.5));
        float edge = pow(1.0 - abs(vNormal.z), 2.0);
        float a = 0.16 + 0.24 * scan + 0.22 * grid + 0.4 * edge;
        gl_FragColor = vec4(uColor * (0.8 + edge), a);
      }
    `,
  })
}

/** Tension-aware web fibre (subtle energy along a strand). */
export function webMaterial(color = '#dfe6f2') {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uTension: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uTension;
      void main() {
        float pulse = 0.5 + 0.5 * sin(vUv.x * 22.0 - uTime * 6.0);
        float a = (0.35 + 0.65 * pulse * (0.3 + uTension)) * (0.6 + 0.4 * uTension);
        gl_FragColor = vec4(uColor, a);
      }
    `,
  })
}
