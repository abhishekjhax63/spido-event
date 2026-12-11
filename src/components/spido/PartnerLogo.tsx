import type { CSSProperties } from "react";
import type { PartnerMark } from "@/data/events";
import { Reveal } from "./Reveal";
import { cn } from "@/lib/utils";

/** Fixed stage sizes keep every partner mark optically consistent without stretching the art. */
const TILE = {
  sm: "h-11 w-11",
  md: "h-16 w-16",
  lg: "h-20 w-20 sm:h-24 sm:w-24",
} as const;
const WIDE = {
  sm: "h-9 w-[4.75rem]",
  md: "h-12 w-[7rem]",
  lg: "h-16 w-[9.5rem]",
} as const;

/**
 * Reusable sponsor logo. The supplied artwork is never re-coloured, stretched or filtered —
 * every effect (glass base, metallic sweep, border glow, hover lift) lives on the container.
 * Renders its own scroll-reveal, so it can be dropped anywhere without an outer <Reveal>.
 */
export function PartnerLogo({
  mark,
  tone = "crimson",
  size = "md",
  label,
  delay = 0,
  className,
  style,
}: {
  mark: PartnerMark;
  tone?: "crimson" | "electric";
  size?: keyof typeof TILE;
  /** Optional caption rendered beneath the mark. */
  label?: string;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const box = mark.tile ? TILE[size] : WIDE[size];
  return (
    <Reveal className={cn("block", className)} style={{ "--i": delay, ...style } as CSSProperties}>
      <span className={cn("rv-rise block")}>
        <span className={cn("partner-logo", tone === "electric" && "partner-logo--electric")}>
          <span aria-hidden className="partner-logo__sweep" />
          <span
            className={cn(
              "partner-logo__stage grid place-items-center overflow-hidden",
              box,
              mark.tile ? "rounded-[22%]" : "rounded-md",
              mark.lightPlate && "bg-platinum",
            )}
          >
            <img
              src={mark.src}
              alt={mark.name}
              width={mark.w}
              height={mark.h}
              loading="lazy"
              decoding="async"
              className={cn(
                "block",
                mark.tile ? "h-full w-full object-cover" : "max-h-full max-w-full object-contain",
              )}
            />
          </span>
          {label && <span className="hud mt-3 text-center text-silver">{label}</span>}
        </span>
      </span>
    </Reveal>
  );
}

/** A compact row of partner marks, sized to share one line on the smallest screens. */
export function PartnerLogoRow({
  marks,
  tone = "crimson",
  size = "md",
}: {
  marks: PartnerMark[];
  tone?: "crimson" | "electric";
  size?: keyof typeof TILE;
}) {
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {marks.map((m, i) => (
        <li key={m.key}>
          <PartnerLogo mark={m} tone={tone} size={size} delay={i} />
        </li>
      ))}
    </ul>
  );
}
