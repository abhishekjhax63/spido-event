/**
 * Geometry for the SPIDO "Spider Armor" emblem — an original artwork built along the
 * visual direction of the supplied reference: a circular armoured shield with an
 * electric-blue metallic rim, a segmented crimson armour panel, a central Spider-Man
 * mask with reflective white lenses, sharp chrome spider legs reaching past the rim
 * and a fine tensioned web across the plating.
 *
 * Every path is derived from a handful of constants, so the React component, the
 * standalone SVG asset and the favicon variant can never drift apart. Nothing here
 * has a random component: the same input always produces the same emblem.
 */

export const CENTER = 100;
/** The legs reach past the rim, so the canvas is padded beyond the 200×200 body. */
export const VIEW_BOX = "-18 -18 236 236";

const D2R = Math.PI / 180;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** Polar → cartesian. 0° points right and angles grow clockwise (SVG y grows down). */
export function polar(radius: number, deg: number): [number, number] {
  return [r2(CENTER + radius * Math.cos(deg * D2R)), r2(CENTER + radius * Math.sin(deg * D2R))];
}

/** Closed polygon path from a list of points. */
export function poly(points: ReadonlyArray<readonly [number, number]>): string {
  return `${points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ")} Z`;
}

/**
 * One ring of a spider web: quadratic arcs that sag inward between neighbours, which is
 * what separates a real web from a set of straight chords.
 */
function webRing(
  origin: readonly [number, number],
  radius: number,
  spokes: number,
  sag = 0.87,
): string {
  let d = "";
  for (let i = 0; i <= spokes; i++) {
    const a = (i / spokes) * 360 - 90;
    const x = r2(origin[0] + radius * Math.cos(a * D2R));
    const y = r2(origin[1] + radius * Math.sin(a * D2R));
    if (i === 0) {
      d += `M${x},${y}`;
      continue;
    }
    const ma = a - 180 / spokes;
    const cx = r2(origin[0] + radius * sag * Math.cos(ma * D2R));
    const cy = r2(origin[1] + radius * sag * Math.sin(ma * D2R));
    d += ` Q${cx},${cy} ${x},${y}`;
  }
  return d;
}

function webSpoke(origin: readonly [number, number], from: number, to: number, deg: number): string {
  const [x1, y1] = [r2(origin[0] + from * Math.cos(deg * D2R)), r2(origin[1] + from * Math.sin(deg * D2R))];
  const [x2, y2] = [r2(origin[0] + to * Math.cos(deg * D2R)), r2(origin[1] + to * Math.sin(deg * D2R))];
  return `M${x1},${y1} L${x2},${y2}`;
}

/* ---------------------------------------------------------------------------
 * Rim
 * ------------------------------------------------------------------------- */
export const RIM_OUTER = 95.5;
export const RIM_METAL = 92.5;
export const RIM_BEZEL = 85.5;
export const RIM_CHROME = 83;
export const ARMOR_RADIUS = 80;

/* ---------------------------------------------------------------------------
 * Spider legs — four blades per side, mirrored exactly across the vertical axis.
 * ------------------------------------------------------------------------- */
const LEG_ANGLES = [-62, -24, 14, 54] as const;

function legOutline(deg: number): string {
  // Convert an absolute half-width in user units into an angular offset at that radius.
  const hw = (radius: number, width: number) => (width / radius) * (180 / Math.PI);
  const bend = -3.4;
  return poly([
    polar(34, deg - hw(34, 7.2)),
    polar(64, deg - hw(64, 5.6) + bend),
    polar(110, deg - 0.8 + bend * 1.7),
    polar(110, deg + 0.8 + bend * 1.7),
    polar(64, deg + hw(64, 5.6) + bend),
    polar(34, deg + hw(34, 7.2)),
  ]);
}

/** Blade outlines. Angles are mirrored as 180° − a, which is an exact flip in x. */
export const LEGS: readonly string[] = [
  ...LEG_ANGLES.map(legOutline),
  ...LEG_ANGLES.map((a) => legOutline(180 - a)),
];

/** Half of them (screen-right) so the loader can assemble the two sides independently. */
export const LEG_COUNT_PER_SIDE = LEG_ANGLES.length;

/* ---------------------------------------------------------------------------
 * Armour panel — twelve radial segments separated by chrome ridges.
 * ------------------------------------------------------------------------- */
const PANELS = 12;
const PANEL_INNER = 40;

export const ARMOR_RIDGES: readonly string[] = Array.from({ length: PANELS }, (_, i) => {
  const a = (i / PANELS) * 360 - 90;
  const [x1, y1] = polar(PANEL_INNER, a);
  const [x2, y2] = polar(RIM_CHROME, a);
  return `M${x1},${y1} L${x2},${y2}`;
});

/** Every other segment, used as a subtle shading layer so the panel reads as plated. */
export const ARMOR_SHADES: readonly string[] = Array.from({ length: PANELS }, (_, i) => {
  if (i % 2 === 0) return "";
  const a = (i / PANELS) * 360 - 90;
  const half = 180 / PANELS;
  return poly([
    polar(PANEL_INNER, a - half),
    polar(RIM_CHROME, a - half),
    polar(RIM_CHROME, a + half),
    polar(PANEL_INNER, a + half),
  ]);
}).filter(Boolean);

/* ---------------------------------------------------------------------------
 * Web over the armour
 * ------------------------------------------------------------------------- */
export const ARMOR_WEB_SPOKES = Array.from({ length: 16 }, (_, i) =>
  webSpoke([CENTER, CENTER], 6, ARMOR_RADIUS - 1, (i / 16) * 360 - 90),
);

export const ARMOR_WEB_RINGS = [0.22, 0.38, 0.54, 0.7, 0.86, 1].map((k) =>
  webRing([CENTER, CENTER], ARMOR_RADIUS * k, 16),
);

/* ---------------------------------------------------------------------------
 * The mask
 * ------------------------------------------------------------------------- */
/** Rounded skull tapering to the pointed chin, exactly like the reference silhouette. */
export const MASK_PATH =
  "M100 34 C122 34 138 50 138 71 C138 90 128 106 100 143 C72 106 62 90 62 71 C62 50 78 34 100 34 Z";

/**
 * Screen-left lens; the right one is the identical path mirrored in x. The inner corner
 * stays sharp and sits well clear of its twin so the two lenses never read as one blob.
 */
export const LENS_LEFT =
  "M95 79 C89 62 77 52.5 68 55 C60.5 57 59.5 65.5 63 71 C69 80.5 84 86 92 82.5 C94.5 81.2 95.6 80.9 95 79 Z";

/** The mirrored twin of {@link LENS_LEFT}, flipped about x = 100. */
export const MASK_MIRROR = "scale(-1,1) translate(-200,0)";

const MASK_WEB_ORIGIN: readonly [number, number] = [100, 84];
const MASK_WEB_RADII = [13, 27, 41, 55, 70, 86];

export const MASK_WEB_SPOKES = Array.from({ length: 12 }, (_, i) =>
  webSpoke(MASK_WEB_ORIGIN, 3, 96, (i / 12) * 360 - 90),
);

export const MASK_WEB_RINGS = MASK_WEB_RADII.map((r) => webRing(MASK_WEB_ORIGIN, r, 12, 0.9));

/* ---------------------------------------------------------------------------
 * Small favicon-scale variant — the same identity, with the detail the eye loses
 * below ~48px simply removed rather than blurred away.
 * ------------------------------------------------------------------------- */
export const FAVICON_VIEW_BOX = "-6 -6 212 212";
