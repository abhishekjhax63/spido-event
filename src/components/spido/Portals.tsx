import type { CSSProperties, PointerEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Reveal, Line, SceneTag } from "./Reveal";
import { MEDIA } from "@/data/media";
import { cn } from "@/lib/utils";

const tilt = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--px", String((e.clientX - r.left) / r.width - 0.5));
  e.currentTarget.style.setProperty("--py", String((e.clientY - r.top) / r.height - 0.5));
};
const untilt = (e: PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--px", "0");
  e.currentTarget.style.setProperty("--py", "0");
};

function Portal({
  tone,
  day,
  title,
  action,
  image,
  hash,
  i,
}: {
  tone: "crimson" | "electric";
  day: string;
  title: string;
  action: string;
  image: string;
  hash: string;
  i: number;
}) {
  const red = tone === "crimson";
  const shape = red
    ? "[clip-path:polygon(0_0,100%_5%,93%_100%,0_95%)]"
    : "[clip-path:polygon(0_5%,100%_0,100%_95%,7%_100%)]";
  return (
    <Link
      to="/events"
      hash={hash}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      style={{ "--px": 0, "--py": 0, "--i": i } as CSSProperties}
      className={cn(
        "group rv-wipe relative block h-[64svh] min-h-[420px] transition-transform duration-500 ease-out [transform:perspective(1400px)_rotateY(calc(var(--px)*7deg))_rotateX(calc(var(--py)*-6deg))] lg:h-[78svh]",
        red ? "lg:-mr-6" : "lg:-ml-6",
      )}
    >
      {/* Dimensional frame: metal bezel, inner shadow lip, then the scene. */}
      <span
        className={cn(
          "absolute inset-0 bg-linear-to-br from-platinum via-obsidian to-silver",
          shape,
        )}
      />
      <span className={cn("absolute inset-[3px] bg-void", shape)} />
      <span className={cn("absolute inset-[10px] overflow-hidden", shape)}>
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute -inset-[6%] h-[112%] w-[112%] max-w-none object-cover transition-transform duration-700 ease-out [transform:translate3d(calc(var(--px)*-26px),calc(var(--py)*-20px),0)_scale(1.02)] group-hover:[transform:translate3d(calc(var(--px)*-26px),calc(var(--py)*-20px),0)_scale(1.12)]"
        />
        <span
          className={cn("absolute inset-0 bg-linear-to-t from-void via-void/30 to-transparent")}
        />
        <span
          className={cn(
            "absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-500 group-hover:opacity-100",
            red ? "bg-crimson/25" : "bg-electric/30",
          )}
        />
        {/* Energy lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={cn(
            "absolute inset-0 h-full w-full",
            red ? "text-crimson" : "text-electric-soft",
          )}
          fill="none"
          stroke="currentColor"
        >
          {[18, 50, 82].map((x, k) => (
            <path
              key={x}
              d={`M${x},100 L${x + (red ? 8 : -8)},0`}
              pathLength={1}
              strokeWidth="0.35"
              strokeDasharray="0.18 0.82"
              className="motion-safe:animate-[pulse-line_3.5s_linear_infinite]"
              style={{ animationDelay: `${k * -1.1}s` }}
              opacity={0.7}
            />
          ))}
        </svg>
        <span className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_20px_var(--void)]" />
      </span>

      <span
        className={cn(
          "absolute inset-x-0 bottom-0 flex flex-col p-8 transition-transform duration-500 ease-out [transform:translate3d(calc(var(--px)*22px),calc(var(--py)*14px),0)] sm:p-12",
          !red && "lg:items-end lg:pl-20 lg:text-right",
        )}
      >
        <span className={cn("hud", red ? "text-crimson" : "text-electric-soft")}>{day}</span>
        <span className="font-display mt-3 max-w-[9ch] text-5xl text-platinum sm:text-7xl xl:text-8xl">
          {title}
        </span>
        <span className="hud mt-6 inline-flex items-center gap-3 text-platinum">
          {action}
          <span
            className={cn(
              "grid h-10 w-10 place-items-center border transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1",
              red ? "border-crimson bg-crimson/20" : "border-electric-soft bg-electric/30",
            )}
          >
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function Portals({ heading = true }: { heading?: boolean }) {
  return (
    <section id="universe" className="relative scroll-mt-24 px-4 py-20 sm:px-8 lg:py-28">
      <Reveal className="mx-auto max-w-[1500px]">
        {heading && (
          <div className="mb-12 flex flex-col gap-4 lg:mb-16 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-6xl sm:text-8xl lg:text-9xl">
              <Line>Choose your</Line>
              <Line i={1} className="text-metal">
                universe
              </Line>
            </h2>
            <p className="rv-rise max-w-xs text-sm text-muted-foreground">
              Two days. Two worlds. Step through the one that calls you — or both.
            </p>
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-0">
          <Portal
            i={0}
            tone="crimson"
            day="Day 01"
            title="Gaming Championship"
            action="Enter the Arena"
            image={MEDIA.arena}
            hash="gaming"
          />
          <Portal
            i={2}
            tone="electric"
            day="Day 02"
            title="Hackathon & AI"
            action="Build the Future"
            image={MEDIA.lab}
            hash="innovation"
          />
        </div>
      </Reveal>
    </section>
  );
}

export { SceneTag };
