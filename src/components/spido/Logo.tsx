import { useId } from "react";
import { cn } from "@/lib/utils";

// Right-hand legs; the left side mirrors them.
export const LEGS = [
  "M5,-12 L20,-22 L26,-44",
  "M6,-8 L28,-10 L40,-30",
  "M6,-2 L30,6 L42,28",
  "M5,4 L20,22 L26,46",
];
export const BODY = ["0,-27 7,-17 5,-8 0,-4 -5,-8 -7,-17", "0,-7 9,6 5,30 0,39 -5,30 -9,6"];

export function SpiderEmblem({ className, title }: { className?: string; title?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="-50 -52 100 104"
      className={cn("overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${id}ti`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--platinum)" />
          <stop offset="0.4" stopColor="var(--silver)" />
          <stop offset="0.55" stopColor="oklch(0.36 0.02 260)" />
          <stop offset="0.75" stopColor="var(--silver)" />
          <stop offset="1" stopColor="var(--platinum)" />
        </linearGradient>
        <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      {[1, -1].map((sx) => (
        <g
          key={sx}
          transform={`scale(${sx},1)`}
          fill="none"
          strokeLinejoin="miter"
          strokeLinecap="square"
        >
          {LEGS.map((d, i) => (
            <g key={i} data-leg>
              <path
                d={d}
                stroke="var(--crimson)"
                strokeWidth="5.4"
                opacity="0.75"
                filter={`url(#${id}glow)`}
              />
              <path d={d} stroke={`url(#${id}ti)`} strokeWidth="3.3" />
              <path
                d={d}
                data-pulse
                stroke="var(--crimson)"
                strokeWidth="1"
                pathLength={1}
                opacity="0.9"
              />
            </g>
          ))}
        </g>
      ))}
      <g data-body>
        {BODY.map((p) => (
          <polygon
            key={p}
            points={p}
            fill={`url(#${id}ti)`}
            stroke="var(--crimson)"
            strokeWidth="0.9"
          />
        ))}
        <polygon points="0,2 3.4,9 0,24 -3.4,9" fill="var(--crimson)" />
      </g>
    </svg>
  );
}

/* ---------------------------------------------------------------------------
 * Shield emblem — an original reconstruction inspired by the supplied shield
 * reference (crimson shield, deep-black metallic border, silver three-dimensional
 * spider, intricate web texture, beveled edges and a moving reflection).
 * ------------------------------------------------------------------------- */
const SHIELD_FULL =
  "M60 4 C78 4 96 8 110 10 C110 46 104 82 88 106 C76 124 66 133 60 136 C54 133 44 124 32 106 C16 82 10 46 10 10 C24 8 42 4 60 4 Z";
const SHIELD_LEFT =
  "M60 4 C42 4 24 8 10 10 C10 46 16 82 32 106 C44 124 54 133 60 136 Z";
const SHIELD_RIGHT =
  "M60 4 C78 4 96 8 110 10 C110 46 104 82 88 106 C76 124 66 133 60 136 Z";

const WEB_C = { x: 60, y: 66 };
const WEB = (() => {
  const spokes = 12;
  const rings = 6;
  const radius = 54;
  const sp = Array.from({ length: spokes }, (_, i) => {
    const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
    const x = (WEB_C.x + Math.cos(a) * radius).toFixed(1);
    const y = (WEB_C.y + Math.sin(a) * radius).toFixed(1);
    return `M${WEB_C.x},${WEB_C.y} L${x},${y}`;
  });
  const rg = Array.from({ length: rings }, (_, j) => {
    const r = radius * Math.pow((j + 1) / rings, 1.22);
    let d = "";
    for (let i = 0; i <= spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 - Math.PI / 2;
      const rr = r * (i % 2 === 0 ? 1 : 0.9);
      const x = (WEB_C.x + Math.cos(a) * rr).toFixed(1);
      const y = (WEB_C.y + Math.sin(a) * rr).toFixed(1);
      d += `${i === 0 ? "M" : "L"}${x},${y} `;
    }
    return `${d}Z`;
  });
  return { spokes: sp, rings: rg };
})();

/**
 * The SPIDO shield: crimson shield face, black metallic edge, web texture and a
 * silver spider. Hover states (reflection sweep, web illumination, perspective
 * tilt) are driven by the `.logo-shield` rules in the stylesheet.
 */
export function ShieldEmblem({
  className,
  title,
  live,
}: {
  className?: string;
  title?: string;
  /** Adds the loader hooks (data-plate / data-shield-plate) used by the intro assembly. */
  live?: boolean;
}) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 120 150"
      className={cn("logo-shield overflow-visible", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={`${id}face`} gradientUnits="userSpaceOnUse" x1="60" y1="6" x2="60" y2="136">
          <stop offset="0" stopColor="#ff415f" />
          <stop offset="0.45" stopColor="#e50932" />
          <stop offset="1" stopColor="#79091f" />
        </linearGradient>
        <linearGradient id={`${id}edge`} gradientUnits="userSpaceOnUse" x1="12" y1="6" x2="108" y2="136">
          <stop offset="0" stopColor="#f4f6fa" />
          <stop offset="0.32" stopColor="#8b93a3" />
          <stop offset="0.5" stopColor="#14161d" />
          <stop offset="0.68" stopColor="#9aa3b3" />
          <stop offset="1" stopColor="#3a3f4b" />
        </linearGradient>
        <linearGradient id={`${id}bevel`} gradientUnits="userSpaceOnUse" x1="20" y1="10" x2="100" y2="132">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="1" stopColor="#ffe3e8" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id={`${id}metal`} gradientUnits="userSpaceOnUse" x1="40" y1="30" x2="82" y2="106">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.36" stopColor="#c7ced9" />
          <stop offset="0.54" stopColor="#5d6474" />
          <stop offset="0.68" stopColor="#eef1f6" />
          <stop offset="1" stopColor="#767d8d" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.48" r="0.55">
          <stop offset="0" stopColor="#ff8fa3" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#e50932" stopOpacity="0.12" />
          <stop offset="1" stopColor="#e50932" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}web`} gradientUnits="userSpaceOnUse" x1="30" y1="20" x2="90" y2="120">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#d6dbe4" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id={`${id}sheen`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <path d={SHIELD_FULL} />
        </clipPath>
      </defs>

      {/* Black metallic outer border */}
      <path
        data-shield-frame={live ? "" : undefined}
        d={SHIELD_FULL}
        fill={`url(#${id}edge)`}
        stroke="#05060a"
        strokeWidth="2.4"
      />
      {/* Crimson shield face */}
      <path
        data-shield-plate={live ? "l" : undefined}
        d={SHIELD_LEFT}
        fill={`url(#${id}face)`}
      />
      <path
        data-shield-plate={live ? "r" : undefined}
        d={SHIELD_RIGHT}
        fill={`url(#${id}face)`}
      />
      {/* Inner rim light + beveled edge */}
      <g clipPath={`url(#${id}clip)`}>
        <ellipse cx={WEB_C.x} cy={WEB_C.y} rx="44" ry="52" fill={`url(#${id}glow)`} />
        <g data-web className="logo-shield__web" stroke={`url(#${id}web)`} fill="none">
          {WEB.spokes.map((d, i) => (
            <path
              key={`s${i}`}
              d={d}
              strokeWidth="0.5"
              opacity="0.5"
              pathLength={1}
              data-strand
            />
          ))}
          {WEB.rings.map((d, i) => (
            <path
              key={`r${i}`}
              d={d}
              strokeWidth="0.42"
              opacity="0.42"
              pathLength={1}
              data-strand
            />
          ))}
        </g>
        {/* Silver three-dimensional spider */}
        <g transform="translate(60,66) scale(0.74)" fill="none" strokeLinejoin="miter" strokeLinecap="square">
          {[1, -1].map((sx) => (
            <g key={sx} data-leg-wrap transform={`scale(${sx},1)`}>
              {LEGS.map((d, i) => (
                <g key={i} data-leg>
                  <path d={d} stroke="#2a0a12" strokeWidth="6.4" opacity="0.6" />
                  <path d={d} stroke={`url(#${id}metal)`} strokeWidth="4.4" />
                  <path
                    d={d}
                    data-pulse
                    stroke="#ff5470"
                    strokeWidth="1.2"
                    pathLength={1}
                    opacity="0.95"
                  />
                </g>
              ))}
            </g>
          ))}
          <g data-body>
            {BODY.map((p) => (
              <polygon
                key={p}
                points={p}
                fill={`url(#${id}metal)`}
                stroke="#3a0b14"
                strokeWidth="1"
              />
            ))}
            <polygon points="0,2 3.4,9 0,24 -3.4,9" fill="#c00d2c" />
          </g>
        </g>
        {/* Beveled inner highlight */}
        <path
          d={SHIELD_FULL}
          fill="none"
          stroke={`url(#${id}bevel)`}
          strokeWidth="1.6"
          transform="translate(60 70) scale(0.92) translate(-60 -70)"
        />
        {/* Moving reflection */}
        <rect
          className={cn("logo-shield__sheen", live && "logo-shield__sheen--live")}
          x="-50"
          y="0"
          width="44"
          height="150"
          fill={`url(#${id}sheen)`}
        />
      </g>
    </svg>
  );
}

/** The SPIDO EVENT lockup: SPIDO dominant, EVENT small and widely letter-spaced beneath it. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none", className)}>
      <span className="font-display text-metal pl-[0.2em] italic tracking-[0.2em]">SPIDO</span>
      <span className="mt-[0.22em] pl-[0.62em] font-mono text-[0.4em] tracking-[0.62em] text-silver">
        EVENT
      </span>
    </span>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <ShieldEmblem className="h-11 w-9 transition-transform duration-500 ease-[var(--ease-cine)] will-change-transform" />
      {!compact && <Wordmark className="text-2xl max-[360px]:hidden" />}
    </span>
  );
}
