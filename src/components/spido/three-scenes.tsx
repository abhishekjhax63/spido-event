import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Three = typeof import("three");
interface SceneCtx {
  THREE: Three;
  scene: import("three").Scene;
  camera: import("three").PerspectiveCamera;
  renderer: import("three").WebGLRenderer;
  mobile: boolean;
}
type Build = (ctx: SceneCtx) => Promise<(t: number, pointer: { x: number; y: number }) => void>;

/**
 * Lazy WebGL stage: loads three.js only when near the viewport, renders only while visible,
 * draws a single still frame for reduced motion, and shows `fallback` when WebGL is unavailable.
 */
function Stage({
  build,
  className,
  fallback,
  label,
}: {
  build: Build;
  className?: string | undefined;
  fallback: ReactNode;
  label: string;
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
        const update = await build({ THREE, scene, camera, renderer, mobile });
        if (disposed) {
          renderer.dispose();
          return;
        }
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const pointer = { x: 0, y: 0 };
        let visible = false;
        let raf = 0;
        const t0 = performance.now();
        const frame = () => {
          update((performance.now() - t0) / 1000, pointer);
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
        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          ro.disconnect();
          window.removeEventListener("pointermove", move);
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
  }, [build]);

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

const buildNeural: Build = async (ctx) => {
  const { THREE, scene, camera, mobile } = ctx;
  await studio(ctx);
  camera.position.set(0, 0, 15.5);
  const group = new THREE.Group();
  const n = mobile ? 70 : 150;
  const pts: import("three").Vector3[] = [];
  for (let i = 0; i < n; i++) {
    // Fibonacci shell with a second, looser layer.
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.39996;
    const rad = i % 3 === 0 ? 3.1 : 2.3;
    pts.push(new THREE.Vector3(Math.cos(a) * r * rad, y * rad, Math.sin(a) * r * rad));
  }
  const pos = new Float32Array(n * 3);
  pts.forEach((p, i) => p.toArray(pos, i * 3));
  const nodeGeo = new THREE.BufferGeometry();
  nodeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const nodes = new THREE.Points(
    nodeGeo,
    new THREE.PointsMaterial({
      color: 0x9cc2ff,
      size: mobile ? 0.09 : 0.075,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const seg: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    if (!a) continue;
    let links = 0;
    for (let j = i + 1; j < n && links < 3; j++) {
      const b = pts[j];
      if (b && a.distanceTo(b) < 1.25) {
        seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
        links++;
      }
    }
    if (i % 7 === 0) seg.push(a.x, a.y, a.z, 0, 0, 0);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({
      color: 0x185adb,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 1),
    new THREE.MeshStandardMaterial({
      color: 0x0a1630,
      emissive: 0x185adb,
      emissiveIntensity: 1.4,
      metalness: 0.8,
      roughness: 0.25,
      flatShading: true,
    }),
  );
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({
      color: 0x9cc2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    }),
  );
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xa7b1c2, metalness: 1, roughness: 0.2 });
  const rings = [3.6, 3.95, 4.3].map((r, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022 + i * 0.008, 10, 140), ringMat);
    m.rotation.set(Math.PI / 2 + i * 0.5, i * 0.7, 0);
    return m;
  });
  group.add(nodes, lines, core, shell, ...rings);
  scene.add(group);
  const light = new THREE.PointLight(0x4f8cff, 50, 20);
  scene.add(light);
  return (t, p) => {
    group.rotation.y += (p.x * 0.6 + t * 0.08 - group.rotation.y) * 0.05;
    group.rotation.x += (p.y * 0.35 - group.rotation.x) * 0.05;
    core.rotation.y = -t * 0.5;
    shell.rotation.set(t * 0.2, t * 0.3, 0);
    const pulse = 1 + Math.sin(t * 2) * 0.06;
    core.scale.setScalar(pulse);
    rings.forEach((r, i) => {
      r.rotation.z = t * (0.2 + i * 0.12) * (i % 2 ? -1 : 1);
      r.rotation.x += 0.0015 * (i + 1);
    });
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

export function NeuralCore({ className }: { className?: string }) {
  return (
    <Stage
      build={buildNeural}
      className={className}
      label="Interactive neural network with a glowing core and rotating metallic rings"
      fallback={
        <div className="h-40 w-40 rounded-full border border-electric-soft/50 shadow-[0_0_80px_var(--electric)]" />
      }
    />
  );
}
