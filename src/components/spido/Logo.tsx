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
      <SpiderEmblem className="h-9 w-9" />
      {!compact && <Wordmark className="text-2xl max-[360px]:hidden" />}
    </span>
  );
}
