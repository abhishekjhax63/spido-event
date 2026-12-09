import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Adds .is-in when scrolled into view; children use rv-line / rv-wipe / rv-rise / rv-draw. */
export function Reveal({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cn("rv", className)} {...rest}>
      {children}
    </div>
  );
}

/** One masked line of a headline. */
export function Line({
  children,
  i = 0,
  className,
}: {
  children: ReactNode;
  i?: number;
  className?: string;
}) {
  return (
    <span className="rv-line" style={{ "--i": i } as CSSProperties}>
      <span className={className}>{children}</span>
    </span>
  );
}

export function SceneTag({
  n,
  label,
  tone = "crimson",
}: {
  n: string;
  label: string;
  tone?: "crimson" | "electric";
}) {
  return (
    <p
      className={cn(
        "hud rv-rise flex flex-wrap items-center gap-x-3 gap-y-1",
        tone === "crimson" ? "text-crimson" : "text-electric-soft",
      )}
    >
      <span className="inline-block h-px w-10 shrink-0 bg-current" />
      <span className="whitespace-nowrap">Scene {n}</span>
      <span className="text-silver">/ {label}</span>
    </p>
  );
}
