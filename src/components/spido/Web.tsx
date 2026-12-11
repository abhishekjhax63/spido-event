import { useMemo, type CSSProperties } from "react";
import { buildWeb } from "@/lib/web";
import { cn } from "@/lib/utils";

interface Props {
  variant?: "corner" | "full";
  className?: string;
  seed?: number;
  spokes?: number;
  rings?: number;
  /** Adds rv-draw so strands draw themselves when a parent .rv enters view. */
  draw?: boolean;
  /** How many spokes carry a travelling energy pulse (runs only while a parent is .is-live). */
  flow?: number;
  flowTone?: "crimson" | "electric";
  style?: CSSProperties;
}

/** Procedural web: a quarter web anchored to the top-left corner, or a full radial web. */
export function Web({
  variant = "corner",
  className,
  seed = 7,
  spokes,
  rings,
  draw,
  flow = 0,
  flowTone = "electric",
  style,
}: Props) {
  const web = useMemo(
    () =>
      variant === "corner"
        ? buildWeb({
            spokes: spokes ?? 7,
            rings: rings ?? 7,
            radius: 140,
            start: 0,
            sweep: 90,
            seed,
          })
        : buildWeb({ spokes: spokes ?? 14, rings: rings ?? 8, radius: 100, seed }),
    [variant, seed, spokes, rings],
  );
  return (
    <svg
      aria-hidden
      viewBox={variant === "corner" ? "0 0 100 100" : "-100 -100 200 200"}
      preserveAspectRatio={variant === "corner" ? "xMinYMin slice" : "xMidYMid slice"}
      className={cn("pointer-events-none text-silver", className)}
      fill="none"
      stroke="currentColor"
      style={style}
    >
      {web.spokes.map((d, i) => (
        <path
          key={`s${i}`}
          d={d}
          pathLength={1}
          strokeWidth={variant === "corner" ? 0.2 : 0.28}
          className={draw ? "rv-draw" : undefined}
          style={{ "--i": i } as CSSProperties}
          data-strand
        />
      ))}
      {web.rings.map((d, i) => (
        <path
          key={`r${i}`}
          d={d}
          pathLength={1}
          strokeWidth={variant === "corner" ? 0.13 : 0.18}
          opacity={0.7}
          className={draw ? "rv-draw" : undefined}
          style={{ "--i": i + 4 } as CSSProperties}
          data-strand
        />
      ))}
      {/* Energy pulses: a duplicate of the first `flow` spokes, carrying a travelling dash. */}
      {web.spokes.slice(0, flow).map((d, i) => (
        <path
          key={`f${i}`}
          d={d}
          pathLength={1}
          className="web-flow"
          stroke={flowTone === "crimson" ? "var(--crimson)" : "var(--electric-soft)"}
          strokeWidth={variant === "corner" ? 0.42 : 0.58}
          strokeLinecap="round"
          strokeDasharray="0.16 1"
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}
