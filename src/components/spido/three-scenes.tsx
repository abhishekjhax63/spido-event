import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Three = typeof import("three");

/** A live handle into a running scene: per-frame update plus optional interaction. */
export interface SceneHandle {
  update: (t: number, pointer: { x: number; y: number }) => void;
  /** Highlight one node (topic) or clear the highlight with null. */
  setActive?: (index: number | null) => void;
}

interface SceneCtx {
  THREE: Three;
  scene: import("three").Scene;
  camera: import("three").PerspectiveCamera;
  renderer: import("three").WebGLRenderer;
  mobile: boolean;
}
type Build = (
  ctx: SceneCtx,
) => Promise<SceneHandle | ((t: number, pointer: { x: number; y: number }) => void)>;

/**
 * Lazy WebGL stage: loads three.js only when near the viewport, renders only while visible,
 * draws a single still frame for reduced motion, and shows `fallback` when WebGL is unavailable.
 */
function Stage({
  build,
  className,
  fallback,
  label,
  onScene,
}: {
  build: Build;
  className?: string | undefined;
  fallback: ReactNode;
  label: string;
  onScene?: ((handle: SceneHandle | null) => void) | undefined;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};
    const start = async () => {
      try {
        const THREE = await import("three");
        if (disposed) return;
        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        const mobile = window.matchMedia("(max-width: 767px)").matches;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        const size = () => {
          const w = el.clientWidth || 1;
          const h = el.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        size();
        renderer.domElement.style.width = "100%";
        renderer.domElement.style.height = "100%";
        renderer.domElement.setAttribute("aria-hidden", "true");
        el.appendChild(renderer.domElement);
        const built = await build({ THREE, scene, camera, renderer, mobile });
        if (disposed) {
          renderer.dispose();
          return;
        }
        const handle: SceneHandle = typeof built === "function" ? { update: built } : built;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const pointer = { x: 0, y: 0 };
        let visible = false;
        let raf = 0;
        const t0 = performance.now();
        const frame = () => {
          handle.update((performance.now() - t0) / 1000, pointer);
          renderer.render(scene, camera);
          if (visible && !reduced) raf = requestAnimationFrame(frame);
        };
        const io = new IntersectionObserver(([e]) => {
          const now = Boolean(e?.isIntersecting);
          if (now && !visible) {
            visible = true;
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(frame);
          }
          visible = now;
        });
        io.observe(el);
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          pointer.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
          pointer.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        };
        window.addEventListener("pointermove", move, { passive: true });
        const ro = new ResizeObserver(() => {
          size();
          if (!visible || reduced) renderer.render(scene, camera);
        });
        ro.observe(el);
        setReady(true);
        onScene?.(handle);
        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          ro.disconnect();
          window.removeEventListener("pointermove", move);
          onScene?.(null);
          renderer.dispose();
          renderer.domElement.remove();
        };
      } catch {
        if (!disposed) setFailed(true);
      }
    };
    // Defer loading three.js until the stage is close to the viewport.
    const gate = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          gate.disconnect();
          void start();
        }
      },
      { rootMargin: "400px" },
    );
    gate.observe(el);
    return () => {
      disposed = true;
      gate.disconnect();
      cleanup();
    };
  }, [build, onScene]);

  return (
    <div ref={host} role="img" aria-label={label} className={cn("relative", className)}>
      {(failed || !ready) && (
        <div
          className={cn(
            "absolute inset-0 grid place-items-center transition-opacity",
            !failed && "opacity-60",
          )}
        >
          {fallback}
        </div>
      )}
    </div>
  );
}

async function studio({ THREE, scene, renderer }: SceneCtx) {
  const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}

/** Soft radial glow captured to a texture, used for volumetric bloom sprites. */
function glowTexture(THREE: Three, tint: [number, number, number]) {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    const [r, gr, b] = tint;
    g.addColorStop(0, `rgba(${r},${gr},${b},1)`);
    g.addColorStop(0.25, `rgba(${r},${gr},${b},0.55)`);
    g.addColorStop(0.6, `rgba(${r},${gr},${b},0.14)`);
    g.addColorStop(1, `rgba(${r},${gr},${b},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const buildTrophy: Build = async (ctx) => {
  const { THREE, scene, camera } = ctx;
  await studio(ctx);
  camera.position.set(0, 1.5, 9.2);
  camera.lookAt(0, 1.1, 0);
  const metal = new THREE.MeshStandardMaterial({
    color: 0xc9d0dc,
    metalness: 1,
    roughness: 0.16,
    envMapIntensity: 1.25,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0b0c12, metalness: 0.9, roughness: 0.35 });
  const red = new THREE.MeshStandardMaterial({
    color: 0xe50932,
    emissive: 0xe50932,
    emissiveIntensity: 1.6,
    metalness: 0.4,
    roughness: 0.4,
  });
  const g = new THREE.Group();
  const v = (x: number, y: number) => new THREE.Vector2(x, y);
  // Cup profile, revolved.
  const cup = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        v(0, 0.9),
        v(0.16, 0.92),
        v(0.2, 1.2),
        v(0.34, 1.5),
        v(0.7, 1.95),
        v(1.02, 2.6),
        v(1.14, 3.3),
        v(1.18, 3.42),
        v(1.08, 3.42),
        v(1.02, 3.3),
        v(0.9, 2.65),
        v(0.6, 2.1),
        v(0, 1.9),
      ],
      72,
    ),
    metal,
  );
  const stem = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        v(0, -0.2),
        v(0.62, -0.2),
        v(0.6, -0.05),
        v(0.3, 0.1),
        v(0.16, 0.5),
        v(0.22, 0.72),
        v(0.16, 0.92),
        v(0, 0.92),
      ],
      48,
    ),
    metal,
  );
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.98, 0.62, 6), dark);
  base.position.y = -0.52;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.025, 8, 6), red);
  band.rotation.x = Math.PI / 2;
  band.position.y = -0.5;
  g.add(cup, stem, base, band);
  for (const s of [1, -1]) {
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.52, 0.07, 14, 40, Math.PI * 1.15),
      metal,
    );
    handle.position.set(s * 1.02, 2.62, 0);
    handle.rotation.z = s === 1 ? -Math.PI * 0.62 : Math.PI * 0.47;
    if (s === -1) handle.rotation.y = Math.PI;
    g.add(handle);
  }
  g.position.y = -0.4;
  scene.add(g);
  const key = new THREE.PointLight(0xe50932, 60, 30);
  key.position.set(-4, 3, 3);
  const rim = new THREE.PointLight(0x185adb, 40, 30);
  rim.position.set(4, 4, -2);
  const top = new THREE.SpotLight(0xffffff, 80, 30, 0.5, 0.6);
  top.position.set(0, 9, 3);
  scene.add(key, rim, top);
  return (t, p) => {
    g.rotation.y = t * 0.45 + p.x * 0.4;
    g.rotation.x = p.y * 0.08;
    key.position.x = Math.sin(t * 0.6) * 5;
  };
};

/* ---------------------------------------------------------------------------
 * AI WEB CORE
 *
 * A cinematic, physically-inspired intelligence core: an intricate three
 * dimensional spider-web network of metallic strands radiating from a luminous
 * energy core, with crimson and electric-blue energy pulses travelling the
 * web. Six nodes map to the masterclass topics; `setActive(i)` illuminates the
 * chosen node, energises its strand and rotates the core subtly toward it.
 * ------------------------------------------------------------------------- */
const WEB_TOPIC_COUNT = 6;

interface NodeRef {
  angle: number;
  k: number;
  mesh: import("three").Mesh;
  halo: import("three").Sprite;
  trace: import("three").Mesh;
}
interface PulseRef {
  mesh: import("three").Mesh;
  curve: import("three").CatmullRomCurve3;
  speed: number;
  offset: number;
  nodeIndex: number;
}

const buildWebCore: Build = async (ctx) => {
  const { THREE, scene, camera, mobile } = ctx;
  await studio(ctx);
  scene.fog = new THREE.FogExp2(0x080910, 0.021);
  camera.position.set(0, 0.35, 15.2);
  camera.lookAt(0, 0, 0);

  const group = new THREE.Group();
  scene.add(group);

  const SPOKES = mobile ? 9 : 12;
  const RINGS = mobile ? 4 : 6;
  const R = 5.6;

  const strandMat = new THREE.MeshStandardMaterial({
    color: 0x8e97a8,
    metalness: 0.96,
    roughness: 0.26,
    envMapIntensity: 1.15,
  });

  const coreGlowTex = glowTexture(THREE, [120, 180, 255]);
  const redGlowTex = glowTexture(THREE, [229, 9, 50]);
  const blueGlowTex = glowTexture(THREE, [24, 90, 219]);

  // ---- web: radial spokes -------------------------------------------------
  const spokeCurves: import("three").CatmullRomCurve3[] = [];
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const wob = i % 2 ? 0.6 : -0.5;
    const pts = [0.14, 0.34, 0.56, 0.78, 1].map(
      (f, k) =>
        new THREE.Vector3(
          Math.cos(a) * R * f,
          Math.sin(a) * R * f,
          Math.sin(a * 2 + k * 0.7) * 0.32 * f + wob * 0.12 * f,
        ),
    );
    const curve = new THREE.CatmullRomCurve3(pts);
    spokeCurves.push(curve);
    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, mobile ? 16 : 30, 0.021, mobile ? 4 : 5, false),
        strandMat,
      ),
    );
  }

  // ---- web: scalloped capture rings ---------------------------------------
  for (let j = 1; j <= RINGS; j++) {
    const rr = R * Math.pow(j / RINGS, 1.12);
    const zj = Math.sin(j * 1.3) * 0.22;
    const pts: import("three").Vector3[] = [];
    for (let i = 0; i < SPOKES * 2; i++) {
      const a = (i / (SPOKES * 2)) * Math.PI * 2;
      const rad = (i % 2 === 0 ? rr : rr * 0.9) * (0.97 + ((i * 37 + j * 11) % 7) / 100);
      pts.push(
        new THREE.Vector3(
          Math.cos(a) * rad,
          Math.sin(a) * rad,
          zj + Math.sin(i * 1.1 + j) * 0.12,
        ),
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts, true);
    group.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, mobile ? 40 : 90, 0.012, mobile ? 4 : 5, true),
        strandMat,
      ),
    );
  }

  // ---- luminous energy core ----------------------------------------------
  const coreGroup = new THREE.Group();
  group.add(coreGroup);
  const coreInner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshStandardMaterial({
      color: 0x0a1630,
      emissive: 0x2f6bff,
      emissiveIntensity: 1.7,
      metalness: 0.85,
      roughness: 0.2,
      flatShading: true,
    }),
  );
  const coreShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 1),
    new THREE.MeshBasicMaterial({
      color: 0x9cc2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: coreGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  coreGlow.scale.setScalar(6.4);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xa7b1c2,
    metalness: 1,
    roughness: 0.2,
  });
  const orbitRings = [1.7, 2.05].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016 + i * 0.006, 8, 120), ringMat);
    m.rotation.set(Math.PI / 2 + i * 0.7, i * 0.6, 0);
    return m;
  });
  coreGroup.add(coreInner, coreShell, coreGlow, ...orbitRings);

  // ---- neural connections + topic nodes -----------------------------------
  const nodeMat = () =>
    new THREE.MeshStandardMaterial({
      color: 0x0b1830,
      emissive: 0x2f6bff,
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.24,
      flatShading: true,
    });
  const nodes: NodeRef[] = [];
  const pulses: PulseRef[] = [];
  const nodeStep = SPOKES / WEB_TOPIC_COUNT;

  for (let i = 0; i < WEB_TOPIC_COUNT; i++) {
    const si = Math.round(i * nodeStep) % SPOKES;
    const angle = ((si / SPOKES) * Math.PI * 2);
    const rad = R * 0.9;
    const z = Math.sin(angle * 2 + 1) * 0.3;
    const pos = new THREE.Vector3(Math.cos(angle) * rad, Math.sin(angle) * rad, z);

    // Glowing neural trace along the spoke that carries the node.
    const traceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      pos.clone().multiplyScalar(0.34),
      pos.clone().multiplyScalar(0.67),
      pos,
    ]);
    const trace = new THREE.Mesh(
      new THREE.TubeGeometry(traceCurve, mobile ? 12 : 24, 0.014, 5, false),
      new THREE.MeshStandardMaterial({
        color: 0x05070f,
        emissive: 0x2f6bff,
        emissiveIntensity: 0.35,
        metalness: 0.6,
        roughness: 0.4,
      }),
    );
    const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), nodeMat());
    mesh.position.copy(pos);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: blueGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.22,
      }),
    );
    halo.scale.setScalar(1.5);
    halo.position.copy(pos);
    group.add(trace, mesh, halo);
    nodes.push({ angle, k: 0, mesh, halo, trace });

    // Energy pulse that travels this strand.
    pulses.push({
      mesh: new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 10, 10),
        new THREE.MeshBasicMaterial({
          color: i % 2 ? 0x4f8cff : 0xff2e52,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.9,
        }),
      ),
      curve: traceCurve,
      speed: 0.16 + (i % 3) * 0.03,
      offset: i / WEB_TOPIC_COUNT,
      nodeIndex: i,
    });
  }
  // Ambient pulses on the remaining strands for constant, subtle life.
  for (let i = 0; i < SPOKES; i++) {
    if (i % 2) continue;
    pulses.push({
      mesh: new THREE.Mesh(
        new THREE.SphereGeometry(0.05, 8, 8),
        new THREE.MeshBasicMaterial({
          color: 0xff2e52,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          opacity: 0.55,
        }),
      ),
      curve: spokeCurves[i]!,
      speed: 0.1 + (i % 4) * 0.02,
      offset: (i * 0.17) % 1,
      nodeIndex: -1,
    });
  }
  pulses.forEach((p) => group.add(p.mesh));

  // ---- atmospheric volumetrics -------------------------------------------
  const redHaze = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: redGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.28,
    }),
  );
  redHaze.scale.setScalar(14);
  redHaze.position.set(-5.5, -3.2, -3);
  const blueHaze = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: blueGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.3,
    }),
  );
  blueHaze.scale.setScalar(15);
  blueHaze.position.set(6, 3.5, -4);
  scene.add(redHaze, blueHaze);

  // ---- cinematic lighting -------------------------------------------------
  const ambient = new THREE.AmbientLight(0x223050, 0.6);
  const key = new THREE.PointLight(0xe50932, 95, 42, 2);
  key.position.set(-6.5, 4, 6);
  const rim = new THREE.PointLight(0x2f6bff, 95, 42, 2);
  rim.position.set(6.5, -3.5, 5);
  const top = new THREE.SpotLight(0xffffff, 70, 40, 0.6, 0.7, 2);
  top.position.set(0, 9, 5);
  scene.add(ambient, key, rim, top);

  let active: number | null = null;
  const planeFade = new THREE.Vector3();

  return {
    setActive(index) {
      active = index;
    },
    update(t, p) {
      const node = active != null ? nodes[active] : null;
      const targetY = (node ? -node.angle * 0.16 : 0) + p.x * 0.34;
      const targetX = (node ? 0.05 : 0) + p.y * 0.16;
      group.rotation.y += (targetY - group.rotation.y) * 0.05;
      group.rotation.x += (targetX - group.rotation.x) * 0.05;
      group.rotation.z = Math.sin(t * 0.14) * 0.018;

      coreInner.rotation.set(t * 0.22, t * 0.38, 0);
      coreInner.scale.setScalar(1 + Math.sin(t * 2.2) * 0.06 + (node ? 0.06 : 0));
      (coreInner.material as import("three").MeshStandardMaterial).emissiveIntensity =
        1.6 + Math.sin(t * 3) * 0.3 + (node ? 0.9 : 0);
      coreShell.rotation.set(t * 0.12, -t * 0.16, 0);
      coreShell.scale.setScalar(1 + Math.sin(t * 1.6) * 0.03);
      coreGlow.scale.setScalar(6.2 + Math.sin(t * 1.8) * 0.4 + (node ? 0.8 : 0));
      orbitRings.forEach((r, i) => {
        r.rotation.z = t * (0.16 + i * 0.1) * (i % 2 ? -1 : 1);
        r.rotation.x += 0.0016 * (i + 1);
      });

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]!;
        const on = i === active;
        n.k += ((on ? 1 : 0) - n.k) * 0.08;
        const mat = n.mesh.material as import("three").MeshStandardMaterial;
        mat.emissiveIntensity = 0.9 + n.k * 2.3 + Math.sin(t * 4 + i) * 0.14;
        mat.emissive.setHex(on ? 0xff2e52 : 0x2f6bff);
        n.mesh.rotation.y = t * 0.6 + i;
        n.mesh.scale.setScalar(1 + n.k * 0.6);
        (n.halo.material as import("three").SpriteMaterial).opacity = 0.22 + n.k * 0.7;
        (n.halo.material as import("three").SpriteMaterial).color.setHex(on ? 0xff2e52 : 0x185adb);
        n.halo.scale.setScalar(1.5 + n.k * 1.1 + Math.sin(t * 3 + i) * 0.1);
        (n.trace.material as import("three").MeshStandardMaterial).emissiveIntensity =
          0.35 + n.k * 2.4;
        (n.trace.material as import("three").MeshStandardMaterial).emissive.setHex(
          on ? 0xff2e52 : 0x2f6bff,
        );
      }

      for (const pu of pulses) {
        const f = (t * pu.speed + pu.offset) % 1;
        pu.curve.getPointAt(f, planeFade);
        pu.mesh.position.copy(planeFade);
        const on = pu.nodeIndex >= 0 && pu.nodeIndex === active;
        const swell = Math.sin(f * Math.PI);
        pu.mesh.scale.setScalar(0.7 + swell * 0.7 + (on ? 0.7 : 0));
        (pu.mesh.material as import("three").MeshBasicMaterial).opacity = 0.35 + swell * 0.55;
      }

      key.position.set(Math.sin(t * 0.5) * 6.5, 4 + Math.sin(t * 0.3) * 0.6, 6);
      rim.position.set(Math.sin(t * 0.4 + 2) * 6.5, -3.5, 5);
      redHaze.material.opacity = 0.2 + Math.sin(t * 0.7) * 0.08;
      blueHaze.material.opacity = 0.22 + Math.sin(t * 0.6 + 1) * 0.08;
    },
  };
};

export function Trophy3D({ className }: { className?: string }) {
  return (
    <Stage
      build={buildTrophy}
      className={className}
      label="Rotating metallic championship trophy"
      fallback={
        <svg
          viewBox="0 0 100 140"
          className="h-3/4 text-silver"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M26 14h48c0 34-8 52-24 58-16-6-24-24-24-58Z" />
          <path d="M26 22C8 22 10 50 32 52M74 22c18 0 16 28-6 30M50 72v26M34 104h32l6 22H28Z" />
        </svg>
      }
    />
  );
}

/**
 * The AI Web Core: an interactive web network and luminous core for the AI
 * Masterclass. `active` highlights the node mapped to a topic.
 */
export function AiWebCore({
  className,
  onScene,
}: {
  className?: string;
  onScene?: ((handle: SceneHandle | null) => void) | undefined;
}) {
  return (
    <Stage
      build={buildWebCore}
      className={className}
      onScene={onScene}
      label="Interactive AI web core: a metallic spider-web network radiating from a glowing intelligence core, with crimson and blue energy pulses"
      fallback={
        <div className="relative h-56 w-56">
          <div className="absolute inset-0 rounded-full border border-electric-soft/40 shadow-[0_0_90px_var(--electric)]" />
          <div className="absolute inset-[18%] rounded-full border border-crimson/50 shadow-[0_0_60px_var(--crimson)]" />
        </div>
      }
    />
  );
}
