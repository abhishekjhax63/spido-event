// Procedural spider-web geometry. Deterministic (seeded) so server and client render the same paths.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface WebOptions {
  spokes: number;
  rings: number;
  radius: number;
  /** Start angle and sweep in degrees. */
  start?: number;
  sweep?: number;
  seed?: number;
  sag?: number;
}

export function buildWeb({
  spokes,
  rings,
  radius,
  start = 0,
  sweep = 360,
  seed = 7,
  sag = 0.84,
}: WebOptions) {
  const rand = rng(seed);
  const full = sweep >= 360;
  const count = full ? spokes : spokes - 1;
  const angles: number[] = [];
  for (let i = 0; i < spokes; i++) {
    const jitter =
      i === 0 || (!full && i === spokes - 1) ? 0 : (rand() - 0.5) * (sweep / count) * 0.35;
    angles.push(((start + (sweep * i) / count + jitter) * Math.PI) / 180);
  }
  const f = (n: number) => n.toFixed(2);
  const spokePaths = angles.map(
    (a) => `M0,0 L${f(Math.cos(a) * radius)},${f(Math.sin(a) * radius)}`,
  );
  const ringPaths: string[] = [];
  for (let j = 1; j <= rings; j++) {
    const base = radius * Math.pow(j / rings, 1.25) * 0.96;
    const pts = angles.map((a) => {
      const r = base * (0.94 + rand() * 0.12);
      return [Math.cos(a) * r, Math.sin(a) * r] as const;
    });
    let d = "";
    const last = full ? pts.length : pts.length - 1;
    for (let i = 0; i < last; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % pts.length];
      if (!p || !q) continue;
      if (i === 0) d += `M${f(p[0])},${f(p[1])}`;
      const cx = ((p[0] + q[0]) / 2) * sag;
      const cy = ((p[1] + q[1]) / 2) * sag;
      d += ` Q${f(cx)},${f(cy)} ${f(q[0])},${f(q[1])}`;
    }
    ringPaths.push(d);
  }
  return { spokes: spokePaths, rings: ringPaths };
}
