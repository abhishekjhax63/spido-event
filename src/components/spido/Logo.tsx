import { useEffect, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  ARMOR_RADIUS,
  ARMOR_RIDGES,
  ARMOR_SHADES,
  ARMOR_WEB_RINGS,
  ARMOR_WEB_SPOKES,
  CENTER,
  LEG_COUNT_PER_SIDE,
  LEGS,
  LENS_LEFT,
  MASK_MIRROR,
  MASK_PATH,
  MASK_WEB_RINGS,
  MASK_WEB_SPOKES,
  RIM_BEZEL,
  RIM_CHROME,
  RIM_METAL,
  RIM_OUTER,
  VIEW_BOX,
} from "@/lib/emblem";

/* ---------------------------------------------------------------------------
 * SpiderArmorEmblem — the SPIDO identity mark.
 *
 * Rebuilt from scratch along the visual direction of the supplied reference: an
 * electric-blue metallic rim, a chrome bezel, a segmented crimson armour panel under
 * a tensioned web, a central Spider-Man mask with reflective white lenses and eight
 * sharp chrome blades reaching past the rim. Every element carries a data hook so the
 * intro timeline can assemble it layer by layer instead of spinning one flat image.
 * ------------------------------------------------------------------------- */
interface EmblemProps {
  className?: string;
  title?: string;
  /** Pointer-reactive perspective, moving reflections, eye ignition and a travelling pulse. */
  interactive?: boolean;
}

export function SpiderArmorEmblem({ className, title, interactive }: EmblemProps) {
  const raw = useId();
  const uid = `spido${raw.replace(/[^a-zA-Z0-9]/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !interactive) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty("--tilt-x", `${((0.5 - py) * 15).toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${((px - 0.5) * 19).toFixed(2)}deg`);
        el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
      });
    };
    const leave = () => {
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [interactive]);

  return (
    <svg
      ref={ref}
      viewBox={VIEW_BOX}
      className={cn("spido-emblem overflow-visible", interactive && "spido-emblem--live", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        {/* Electric-blue metallic rim: alternating light and deep bands read as brushed steel. */}
        <linearGradient id={`${uid}-rim`} x1="0.05" y1="0" x2="0.95" y2="1">
          <stop offset="0" stopColor="#dff6ff" />
          <stop offset="0.16" stopColor="#41b6ff" />
          <stop offset="0.36" stopColor="#0a2f74" />
          <stop offset="0.55" stopColor="#7fdcff" />
          <stop offset="0.74" stopColor="#12468f" />
          <stop offset="1" stopColor="#b6f0ff" />
        </linearGradient>
        {/* Specular rim: light catches the top-left, the lower right falls away. */}
        <linearGradient id={`${uid}-hi`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#9fe8ff" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={`${uid}-bezel`} x1="0" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#f2f6fc" />
          <stop offset="0.3" stopColor="#79869b" />
          <stop offset="0.55" stopColor="#12161f" />
          <stop offset="0.78" stopColor="#a4afc2" />
          <stop offset="1" stopColor="#2c3342" />
        </linearGradient>
        <linearGradient id={`${uid}-chrome`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.34" stopColor="#bcc7d9" />
          <stop offset="0.56" stopColor="#414a5c" />
          <stop offset="0.8" stopColor="#e8eef7" />
          <stop offset="1" stopColor="#6d7688" />
        </linearGradient>
        <radialGradient id={`${uid}-armor`} cx="0.5" cy="0.32" r="0.82">
          <stop offset="0" stopColor="#ff536e" />
          <stop offset="0.34" stopColor="#e30f35" />
          <stop offset="0.72" stopColor="#a0072a" />
          <stop offset="1" stopColor="#550417" />
        </radialGradient>
        <linearGradient id={`${uid}-ridge`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#f4f8ff" />
          <stop offset="1" stopColor="#7d8798" />
        </linearGradient>
        <linearGradient id={`${uid}-web`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#dbe3ef" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`${uid}-mask`} x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#ff4a66" />
          <stop offset="0.42" stopColor="#dc0b31" />
          <stop offset="1" stopColor="#83061f" />
        </linearGradient>
        <radialGradient id={`${uid}-lens`} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#e2edf9" />
          <stop offset="1" stopColor="#93a9c6" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.62" stopColor="#1f8bff" stopOpacity="0" />
          <stop offset="0.86" stopColor="#2b9dff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#0a4dbf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-glare`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.42" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${uid}-rimclip`}>
          <circle cx={CENTER} cy={CENTER} r={RIM_OUTER} />
        </clipPath>
        <clipPath id={`${uid}-maskclip`}>
          <path d={MASK_PATH} />
        </clipPath>
        <filter id={`${uid}-legshadow`} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1.6" floodColor="#04060c" floodOpacity="0.85" />
        </filter>
      </defs>

      {/* Outer bloom */}
      <circle cx={CENTER} cy={CENTER} r={RIM_OUTER + 8} fill={`url(#${uid}-halo)`} />

      {/* ---- Layer: outer metallic rim ---- */}
      <g data-armor="rim">
        {/* Chin spike: the rim resolves into a pointed blade at the bottom, as in the reference. */}
        <path
          d="M100 207 L112 179 L100 171 L88 179 Z"
          fill={`url(#${uid}-chrome)`}
          stroke="#04060c"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <circle cx={CENTER} cy={CENTER} r={RIM_OUTER} fill="#05070d" />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RIM_METAL}
          fill={`url(#${uid}-rim)`}
          stroke="#04060c"
          strokeWidth="1.5"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RIM_METAL - 1.6}
          fill="none"
          stroke={`url(#${uid}-hi)`}
          strokeWidth="2.6"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RIM_OUTER - 1.4}
          fill="none"
          stroke="#04060c"
          strokeWidth="1"
          opacity="0.8"
        />
      </g>

      {/* ---- Layer: inner shield (chrome bezel) ---- */}
      <g data-armor="bezel">
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RIM_BEZEL}
          fill={`url(#${uid}-bezel)`}
          stroke="#04060c"
          strokeWidth="1.6"
        />
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RIM_CHROME}
          fill={`url(#${uid}-chrome)`}
          stroke="#04060c"
          strokeWidth="1.4"
        />
      </g>

      {/* ---- Layer: crimson armour panel ---- */}
      <g data-armor="face">
        <circle cx={CENTER} cy={CENTER} r={ARMOR_RADIUS} fill={`url(#${uid}-armor)`} />
        <g fill="#20040c" opacity="0.34">
          {ARMOR_SHADES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g stroke={`url(#${uid}-ridge)`} strokeWidth="0.7" fill="none" opacity="0.72">
          {ARMOR_RIDGES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>

      {/* ---- Layer: web texture across the plating ---- */}
      <g
        data-armor="web"
        data-web
        clipPath={`url(#${uid}-rimclip)`}
        stroke={`url(#${uid}-web)`}
        fill="none"
      >
        {ARMOR_WEB_SPOKES.map((d) => (
          <path key={d} d={d} strokeWidth="0.45" opacity="0.4" pathLength={1} data-strand />
        ))}
        {ARMOR_WEB_RINGS.map((d) => (
          <path key={d} d={d} strokeWidth="0.4" opacity="0.34" pathLength={1} data-strand />
        ))}
      </g>

      {/* ---- Layer: sharp chrome spider legs ---- */}
      {(["r", "l"] as const).map((side) => (
        <g
          key={side}
          data-armor="legs"
          data-legs={side}
          filter={`url(#${uid}-legshadow)`}
        >
          {LEGS.slice(
            side === "r" ? 0 : LEG_COUNT_PER_SIDE,
            side === "r" ? LEG_COUNT_PER_SIDE : undefined,
          ).map((d) => (
            <g key={d} data-leg>
              <path d={d} fill="#04060c" stroke="#04060c" strokeWidth="2.6" strokeLinejoin="round" opacity="0.85" />
              <path d={d} fill={`url(#${uid}-chrome)`} stroke="#04060c" strokeWidth="0.7" />
              <path
                d={d}
                fill="none"
                stroke="#ffffff"
                strokeWidth="0.7"
                opacity="0.45"
                transform="translate(-0.7 -0.9)"
              />
              <path
                d={d}
                data-pulse
                fill="none"
                stroke="var(--electric-soft)"
                strokeWidth="1.1"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="0.2 1"
              />
            </g>
          ))}
        </g>
      ))}

      {/* ---- Layer: central Spider-Man mask ---- */}
      <g data-armor="mask">
        <ellipse cx={CENTER} cy="86" rx="34" ry="46" fill="#3a0412" opacity="0.5" />
        <path d={MASK_PATH} fill={`url(#${uid}-mask)`} stroke="#1b0209" strokeWidth="1.6" />
        <g
          clipPath={`url(#${uid}-maskclip)`}
          stroke="#2b0511"
          strokeWidth="0.6"
          fill="none"
          opacity="0.62"
        >
          {MASK_WEB_SPOKES.map((d) => (
            <path key={d} d={d} />
          ))}
          {MASK_WEB_RINGS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {/* Reflective lenses */}
        <g data-armor="eyes">
          <circle
            className="spido-emblem__eye-glow"
            cx="80"
            cy="72"
            r="20"
            fill="var(--electric)"
            opacity="0"
          />
          <circle
            className="spido-emblem__eye-glow"
            cx="120"
            cy="72"
            r="20"
            fill="var(--electric)"
            opacity="0"
          />
          <path
            className="spido-emblem__eye"
            d={LENS_LEFT}
            fill={`url(#${uid}-lens)`}
            stroke="#17040a"
            strokeWidth="1.5"
          />
          <path
            className="spido-emblem__eye"
            d={LENS_LEFT}
            transform={MASK_MIRROR}
            fill={`url(#${uid}-lens)`}
            stroke="#17040a"
            strokeWidth="1.5"
          />
          <path
            className="spido-emblem__eye-shine"
            d="M70 60.5 C77 56.5 85 57.5 90 62.5 C85 59.5 77 59 70 60.5 Z"
            fill="#ffffff"
            opacity="0.6"
          />
          <path
            className="spido-emblem__eye-shine"
            d="M70 60.5 C77 56.5 85 57.5 90 62.5 C85 59.5 77 59 70 60.5 Z"
            transform={MASK_MIRROR}
            fill="#ffffff"
            opacity="0.6"
          />
        </g>
        <path
          d={MASK_PATH}
          fill="none"
          stroke="#ff8798"
          strokeWidth="0.9"
          opacity="0.4"
          transform="translate(100 90) scale(0.97) translate(-100 -90)"
        />
      </g>

      {/* ---- Travelling energy pulse around the shield ---- */}
      <circle
        data-pulse
        cx={CENTER}
        cy={CENTER}
        r={RIM_OUTER - 4}
        fill="none"
        stroke="var(--electric-soft)"
        strokeWidth="2.4"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="0.16 1"
        opacity="0.9"
        transform={`rotate(-90 ${CENTER} ${CENTER})`}
      />

      {/* ---- Moving reflection ---- */}
      <g clipPath={`url(#${uid}-rimclip)`}>
        <rect
          className="spido-emblem__sheen"
          data-sheen
          x={-70}
          y={-20}
          width="46"
          height="240"
          fill={`url(#${uid}-sheen)`}
        />
        <ellipse
          className="spido-emblem__glare"
          cx={CENTER}
          cy={CENTER}
          rx="62"
          ry="62"
          fill={`url(#${uid}-glare)`}
        />
      </g>
    </svg>
  );
}

/**
 * The SPIDO EVENT lockup: SPIDO large, bold and dominant, EVENT significantly smaller
 * and widely letter-spaced beneath it.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex flex-col items-start leading-none", className)}>
      <span className="font-display text-metal pl-[0.2em] text-[1em] italic tracking-[0.2em]">
        SPIDO
      </span>
      <span className="mt-[0.24em] pl-[0.66em] font-mono text-[0.38em] tracking-[0.66em] text-silver">
        EVENT
      </span>
    </span>
  );
}

const EMBLEM_SIZE = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-16 w-16",
} as const;

const WORD_SIZE = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
} as const;

/**
 * SpidoLogo — the single brand lockup used everywhere in the site. Passing `compact`
 * drops the wordmark for places that already name the festival.
 */
export function SpidoLogo({
  className,
  compact,
  size = "md",
}: {
  className?: string;
  compact?: boolean;
  size?: keyof typeof EMBLEM_SIZE;
}) {
  return (
    <span className={cn("spido-logo inline-flex items-center gap-2", className)}>
      <SpiderArmorEmblem interactive className={EMBLEM_SIZE[size]} />
      {!compact && <Wordmark className={cn(WORD_SIZE[size], "max-[360px]:hidden")} />}
    </span>
  );
}
