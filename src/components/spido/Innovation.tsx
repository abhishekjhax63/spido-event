import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Button3D } from "./Button3D";
import { Reveal, Line, SceneTag } from "./Reveal";
import { NeuralCore } from "./three-scenes";
import { Dust } from "./Dust";
import { MEDIA } from "@/data/media";
import { getEvent, HACKATHON_GROUPS, HACKATHON_ROUNDS } from "@/data/events";
import { parallax, useGsap } from "@/lib/motion";

const CODE = [
  "cart.add(sku)",
  "POST /checkout",
  "price.compare()",
  "<Product />",
  "rank(results)",
  "await ship()",
];

/** Scene 03 — Hackathon. */
export function Hackathon() {
  const ref = useGsap<HTMLElement>((env, root) => parallax(env, root));
  return (
    <section
      ref={ref}
      id="hackathon"
      className="relative scroll-mt-24 overflow-hidden px-5 py-24 sm:px-10 lg:py-36"
    >
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(70%_50%_at_75%_30%,color-mix(in_oklab,var(--electric)_28%,transparent),transparent)]"
      />
      <Reveal className="relative mx-auto max-w-[1500px]">
        <SceneTag n="03" label="Day 02 — E-Commerce Hackathon" tone="electric" />
        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-12">
          <h2 className="font-display text-[17vw] sm:text-8xl lg:col-span-7 xl:text-[9.5rem]">
            <Line>Build what</Line>
            <Line i={1} className="text-electric-soft">
              doesn't exist
            </Line>
            <Line i={2}>yet.</Line>
          </h2>
          <div className="relative lg:col-span-5">
            <div className="rv-wipe relative aspect-[4/3] overflow-hidden [clip-path:polygon(8%_0,100%_0,100%_88%,92%_100%,0_100%,0_12%)]">
              <img
                data-par="8"
                src={MEDIA.commerce}
                alt="Holographic shopping interfaces with a wireframe sneaker, headphones, parcel and bag linked by streams of data"
                loading="lazy"
                decoding="async"
                className="absolute -top-[9%] left-0 h-[118%] w-full object-cover"
              />
            </div>
            <div aria-hidden className="pointer-events-none absolute -inset-y-6 -inset-x-2 sm:-inset-x-6">
              {CODE.map((c, i) => (
                <span
                  key={c}
                  data-par={6 + i * 5}
                  className="glass hud absolute px-3 py-2 text-electric-soft normal-case tracking-normal"
                  style={{
                    left: `${[-1, 60, 8, 68, 28, -1][i]}%`,
                    top: `${[6, -4, 88, 70, 100, 48][i]}%`,
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-20 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="hud rv-rise text-silver">
              Proposed hackathon partner · subject to approval
            </p>
            <p className="font-display rv-rise mt-3 text-7xl text-platinum italic sm:text-8xl">
              Buyhatke
            </p>
            <p className="rv-rise mt-8 border-l-2 border-electric pl-4 text-sm text-silver">
              Hackathon registration fee and team size:{" "}
              <span className="text-platinum">To Be Announced</span>.
            </p>
            <div className="rv-rise mt-8 flex flex-wrap items-center gap-5">
              <Button3D asChild variant="electric" size="lg">
                <Link to="/register" search={{ event: "hackathon" }}>
                  Register Your Interest
                </Link>
              </Button3D>
              <Link
                to="/events/$slug"
                params={{ slug: "hackathon" }}
                className="hud text-silver underline-offset-8 hover:text-platinum hover:underline"
              >
                Details
              </Link>
            </div>
          </div>
          <div className="grid content-start gap-x-12 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {HACKATHON_GROUPS.map((g, gi) => (
              <div key={g.label} className="rv-rise" style={{ "--i": gi } as CSSProperties}>
                <p className="hud text-electric-soft">{g.label}</p>
                <ul className="mt-3">
                  {g.items.map((it) => (
                    <li
                      key={it}
                      className="border-t border-electric-soft/20 py-3 text-platinum last:border-b"
                    >
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const STAGE_POS = [
  { x: "16.6%", y: "44%" },
  { x: "50%", y: "32%" },
  { x: "83.3%", y: "38%" },
];
/** A single silk strand threads all three rounds. */
const STRAND_PATH =
  "M-40,240 C60,240 140,222 199,220 C340,206 460,176 600,160 C740,150 880,176 1000,190 C1090,200 1170,196 1240,206";
/** Small web anchors where the strand meets each round. */
const ANCHORS = STAGE_POS.flatMap((p) => {
  const x = (parseFloat(p.x) / 100) * 1200;
  const y = (parseFloat(p.y) / 100) * 500;
  return Array.from({ length: 8 }, (_, k) => {
    const a = ((k * 360) / 8 + 22) * (Math.PI / 180);
    return `M${x.toFixed(1)},${y.toFixed(1)} L${(x + Math.cos(a) * 58).toFixed(1)},${(y + Math.sin(a) * 58).toFixed(1)}`;
  });
});

function Glyph({ i }: { i: number }) {
  // 01 blueprint cube · 02 assembling blocks · 03 stage spotlight
  if (i === 0)
    return (
      <svg
        viewBox="-30 -30 60 60"
        className="h-full w-full motion-safe:animate-[spin-slow_14s_linear_infinite]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <path d="M0-22 19-11v22L0 22-19 11v-22Z M0-22V0m0 0 19 11M0 0-19 11" />
        <circle r="27" strokeDasharray="2 5" />
      </svg>
    );
  if (i === 1)
    return (
      <svg
        viewBox="-30 -30 60 60"
        className="h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        {[-16, -4, 8].map((y, k) => (
          <rect
            key={y}
            x={-18 + k * 4}
            y={y}
            width={36 - k * 8}
            height="9"
            className="motion-safe:animate-pulse"
            style={{ animationDelay: `${k * 0.3}s` }}
            fill="currentColor"
            fillOpacity={0.12 + k * 0.1}
          />
        ))}
        <path d="M-24 22h48M-10-24l-6 6 6 6M10-24l6 6-6 6" />
      </svg>
    );
  return (
    <svg
      viewBox="-30 -30 60 60"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M0-28-20 20h40Z" fill="currentColor" fillOpacity="0.14" />
      <ellipse cy="20" rx="24" ry="5" />
      <path d="M0 8l3 6 6 1-4.5 4 1 6L0 22l-5.5 3 1-6L-9 15l6-1Z" fill="currentColor" />
    </svg>
  );
}

/** Three rounds joined by a silk web strand that draws itself as you scroll. Vertical on phones. */
export function Rounds() {
  const ref = useGsap<HTMLDivElement>(({ ScrollTrigger, reduced }, root) => {
    const stages = Array.from(root.querySelectorAll<HTMLElement>("[data-stage]"));
    const set = (p: number) => {
      root.style.setProperty("--p", p.toFixed(3));
      stages.forEach((s, i) => s.toggleAttribute("data-on", p >= [0.2, 0.5, 0.8][i]!));
    };
    if (reduced) return set(1);
    set(0);
    ScrollTrigger.create({
      trigger: root,
      start: "top 75%",
      end: "bottom 55%",
      scrub: 0.4,
      onUpdate: (s) => set(s.progress),
    });
  });
  return (
    <section className="relative overflow-hidden px-5 pb-24 sm:px-10 lg:pb-36">
      <Reveal className="mx-auto max-w-[1500px]">
        <p className="hud rv-rise text-electric-soft">Three rounds · one pathway</p>
        <h2 className="font-display mt-4 text-6xl sm:text-8xl">
          <Line>
            Ideate. Build. <span className="text-electric-soft">Pitch.</span>
          </Line>
        </h2>
      </Reveal>
      <div
        ref={ref}
        className="relative mx-auto mt-14 max-w-[1500px] md:h-[620px]"
        style={{ "--p": 0 } as CSSProperties}
      >
        {/* Desktop web strand: a thin silk line that wires the three rounds together */}
        <svg
          aria-hidden
          viewBox="0 0 1200 500"
          preserveAspectRatio="none"
          className="absolute inset-0 hidden h-full w-full overflow-visible md:block"
          fill="none"
        >
          {ANCHORS.map((d, i) => (
            <path key={`a${i}`} d={d} stroke="var(--silver)" strokeOpacity="0.16" strokeWidth="0.5" />
          ))}
          <path d={STRAND_PATH} stroke="var(--electric)" strokeOpacity="0.1" strokeWidth="6" />
          <path d={STRAND_PATH} stroke="var(--silver)" strokeOpacity="0.18" strokeWidth="1" />
          <path
            d={STRAND_PATH}
            pathLength={1}
            stroke="var(--electric-soft)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray="1"
            style={{
              strokeDashoffset: "calc(1 - var(--p))",
              filter: "drop-shadow(0 0 6px var(--electric))",
            }}
          />
          {/* A finer silk twist flutters along the strand as it draws */}
          <path
            d={STRAND_PATH}
            pathLength={1}
            stroke="var(--platinum)"
            strokeOpacity="0.5"
            strokeWidth="0.6"
            strokeLinecap="round"
            strokeDasharray="0.014 0.05"
            style={{
              strokeDashoffset: "calc(0.6 - var(--p) * 0.6)",
              filter: "drop-shadow(0 0 3px var(--electric))",
            }}
          />
        </svg>
        {/* Mobile pathway */}
        <span
          aria-hidden
          className="absolute top-0 bottom-0 left-[27px] w-px bg-silver/20 md:hidden"
        >
          <span
            className="block h-full w-full origin-top bg-electric-soft shadow-[0_0_10px_var(--electric)]"
            style={{ transform: "scaleY(var(--p))" }}
          />
        </span>
        <ol className="relative flex flex-col gap-14 md:absolute md:inset-0 md:block">
          {HACKATHON_ROUNDS.map((r, i) => (
            <li
              key={r.n}
              data-stage
              className="group relative flex gap-6 md:absolute md:top-(--y) md:left-(--x) md:w-0 md:flex-col md:items-center md:gap-0"
              style={{ "--x": STAGE_POS[i]?.x, "--y": STAGE_POS[i]?.y } as CSSProperties}
            >
              <span className="relative grid h-14 w-14 shrink-0 place-items-center md:-translate-y-1/2">
                <span className="absolute inset-0 rotate-45 border border-silver/40 bg-void transition-all duration-700 group-data-on:border-electric-soft group-data-on:bg-electric group-data-on:shadow-[0_0_40px_var(--electric)]" />
                <span className="hud relative text-platinum">{r.n}</span>
              </span>
              <div className="transition-all duration-700 md:absolute md:top-12 md:w-72 md:text-center md:opacity-30 md:blur-[2px] md:group-data-on:opacity-100 md:group-data-on:blur-none">
                <span className="mx-auto block h-20 w-20 text-silver/50 transition-colors duration-700 group-data-on:text-electric-soft max-md:mx-0 max-md:mb-3 max-md:h-14 max-md:w-14">
                  <Glyph i={i} />
                </span>
                <p className="hud mt-3 text-electric-soft">Round {r.n}</p>
                <h3 className="font-display mt-2 text-5xl text-platinum">{r.name}</h3>
                <p className="mt-3 text-sm text-silver">{r.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Scene 04 — AI Masterclass. */
export function AiMasterclass() {
  const topics = getEvent("ai-masterclass")?.facts ?? [];
  const ref = useGsap<HTMLElement>(({ gsap, reduced }, root) => {
    if (reduced) return;
    gsap.fromTo(
      root.querySelector("[data-reach]"),
      { xPercent: -60, yPercent: 30, rotation: -10 },
      {
        xPercent: 0,
        yPercent: 0,
        rotation: 6,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 80%", end: "center center", scrub: 0.6 },
      },
    );
  });
  return (
    <section
      ref={ref}
      id="ai"
      className="relative scroll-mt-24 overflow-hidden bg-linear-to-b from-void via-obsidian to-void px-5 py-24 sm:px-10 lg:py-32"
    >
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 h-[80vmin] w-[80vmin] -translate-1/2 rounded-full bg-electric/20 blur-[150px]"
      />
      <Dust tone="electric" />
      <div className="relative mx-auto max-w-[1500px]">
        <Reveal>
          <SceneTag n="04" label="Day 02 — AI Masterclass" tone="electric" />
          <h2 className="font-display mt-6 text-[16vw] sm:text-8xl xl:text-[10rem]">
            <Line>The intelligence</Line>
            <Line i={1} className="text-metal">
              revolution
            </Line>
          </h2>
        </Reveal>
        <div className="relative mt-6 grid items-center gap-8 lg:grid-cols-12">
          <Reveal className="order-2 lg:order-1 lg:col-span-4">
            <p className="hud rv-rise text-electric-soft">AI Masterclass · potential topics</p>
            <ul className="mt-5">
              {topics.map((t, i) => (
                <li
                  key={t}
                  className="rv-rise font-display border-b border-electric-soft/20 py-3 text-3xl text-platinum sm:text-4xl"
                  style={{ "--i": i } as CSSProperties}
                >
                  {t}
                </li>
              ))}
            </ul>
            <p className="rv-rise mt-6 border-l-2 border-electric pl-4 text-sm text-silver">
              Speaker details and timings: <span className="text-platinum">Announcing Soon</span>.
            </p>
            <div className="rv-rise mt-8 flex flex-wrap items-center gap-5">
              <Button3D asChild variant="electric" size="lg">
                <Link to="/register" search={{ event: "ai-masterclass" }}>
                  Register Your Interest
                </Link>
              </Button3D>
            </div>
          </Reveal>
          <div className="relative order-1 lg:order-2 lg:col-span-8">
            <NeuralCore className="h-[60svh] min-h-[380px] w-full" />
            <img
              data-reach
              src={MEDIA.swing}
              alt=""
              loading="lazy"
              decoding="async"
              className="pointer-events-none absolute bottom-0 -left-[6%] hidden w-[44%] drop-shadow-[0_0_40px_var(--electric)] lg:block"
            />
            <dl className="hud mt-4 flex flex-wrap justify-end gap-x-10 gap-y-3 text-silver">
              <div>
                <dt>Learning · proposed</dt>
                <dd className="font-display mt-1 text-3xl tracking-normal text-platinum italic">
                  Fireblaze
                </dd>
              </div>
              <div>
                <dt>Technology · proposed</dt>
                <dd className="font-display mt-1 text-3xl tracking-normal text-platinum italic">
                  AWS
                </dd>
              </div>
              <div className="self-end text-muted-foreground">Subject to approval</div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
