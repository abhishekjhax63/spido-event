import { useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Button3D } from "./Button3D";
import { Reveal, Line } from "./Reveal";
import { Trophy3D } from "./three-scenes";
import { Dust } from "./Dust";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";
import { getEvent } from "@/data/events";
import { parallax, useGsap } from "@/lib/motion";
import { formatInr } from "@/lib/registration";
import { cn } from "@/lib/utils";

type GameSlug = "free-fire" | "bgmi";
type Accent = "crimson" | "electric";

interface GameConfig {
  slug: GameSlug;
  index: string;
  tab: string;
  title: [string, string];
  subtitle?: string;
  full: string;
  tagline: string;
  env: string;
  art: string;
  alt: string;
  accent: Accent;
}

/* Every accent class is written out in full so Tailwind keeps it in the build. */
const ACCENT: Record<Accent, { text: string; bg: string; soft: string; fill: string }> = {
  crimson: {
    text: "text-crimson",
    bg: "bg-crimson",
    soft: "border-crimson/60",
    fill: "bg-crimson/12",
  },
  electric: {
    text: "text-electric-soft",
    bg: "bg-electric",
    soft: "border-electric-soft/60",
    fill: "bg-electric/12",
  },
};

const GAMES: GameConfig[] = [
  {
    slug: "free-fire",
    index: "01",
    tab: "Free Fire",
    title: ["Free", "Fire"],
    full: "Free Fire",
    tagline: "Drop in. Burn bright.",
    env: "Bermuda · Ember Ridge",
    art: MEDIA.squadFire,
    alt: "Four squad fighters on a ridge as a ring of fire closes in on the island",
    accent: "crimson",
  },
  {
    slug: "bgmi",
    index: "02",
    tab: "BGMI",
    title: ["Battle", "Grounds"],
    subtitle: "Mobile India",
    full: "Battlegrounds Mobile India",
    tagline: "Hold the zone.",
    env: "Erangel · Cold Dawn",
    art: MEDIA.battleground,
    alt: "A cold dawn battlefield with a cargo plane, parachutes and a helmet on sandbags",
    accent: "electric",
  },
];

/** Tactical framing that stays clear of the left-aligned copy. */
function StageHud({ accent }: { accent: Accent }) {
  const a = ACCENT[accent];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <span className={cn("absolute inset-y-0 left-0 w-[3px]", a.bg)} />
      <span className="absolute top-0 right-0 h-10 w-10 border-t border-r border-platinum/50 sm:h-14 sm:w-14" />
      <span className="absolute right-0 bottom-0 h-10 w-10 border-r border-b border-platinum/50 sm:h-14 sm:w-14" />
      <span className="absolute top-1/2 right-8 hidden h-16 w-16 -translate-y-1/2 rounded-full border border-platinum/25 lg:block" />
      <span className="absolute top-1/2 right-8 hidden h-px w-24 -translate-y-1/2 bg-platinum/25 lg:block" />
      <span className="absolute top-1/2 right-8 hidden h-24 w-px -translate-y-1/2 bg-platinum/25 lg:block" />
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-px opacity-40 motion-safe:animate-[scan_6s_linear_infinite]",
          a.bg,
        )}
      />
    </div>
  );
}

/** One game's cinematic stage. Remounts on switch so every reveal replays. */
function GameStage({ game }: { game: GameConfig }) {
  const ev = getEvent(game.slug);
  const facts = ev?.facts.slice(1) ?? [];
  const a = ACCENT[game.accent];

  return (
    <div key={game.slug} className="relative z-10 max-w-[46rem]">
      <p className={cn("hud step-in", a.text)} style={{ animationDelay: "40ms" }}>
        Tournament {game.index} · {game.tab}
      </p>

      <h3 className="font-display mt-4 text-[19vw] leading-[0.84] sm:text-[13vw] lg:text-[7.5rem] xl:text-[8.5rem]">
        <span className="step-in block" style={{ animationDelay: "110ms" }}>
          {game.title[0]}
        </span>
        <span
          className={cn("step-in block italic", a.text)}
          style={{ animationDelay: "190ms" }}
        >
          {game.title[1]}
        </span>
      </h3>

      {game.subtitle && (
        <p
          className="hud step-in mt-3 text-platinum/80"
          style={{ animationDelay: "230ms" }}
        >
          {game.subtitle}
        </p>
      )}

      <p
        className="step-in mt-5 max-w-xl text-lg text-silver"
        style={{ animationDelay: "280ms" }}
      >
        {game.tagline}{" "}
        <span className="text-platinum/60">— {game.env}</span>
      </p>

      <div className="step-in mt-8" style={{ animationDelay: "340ms" }}>
        <div className="glass notch-sm inline-flex flex-wrap items-baseline gap-x-3 gap-y-1 px-5 py-3">
          <span className="font-display text-metal text-5xl sm:text-6xl md:text-7xl">
            {formatInr(ev?.fee ?? 599)}
          </span>
          <span className="hud whitespace-nowrap text-silver">
            per team<span className="hidden sm:inline"> · 4 players</span>
          </span>
        </div>
      </div>

      <ul
        className="step-in mt-8 grid gap-x-8 gap-y-3 text-sm text-silver sm:grid-cols-2"
        style={{ animationDelay: "400ms" }}
      >
        {facts.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <span className={cn("mt-[0.5em] h-[2px] w-4 shrink-0 -skew-x-[30deg]", a.bg)} />
            {f}
          </li>
        ))}
      </ul>

      <div
        className="step-in mt-10 flex flex-wrap items-center gap-5"
        style={{ animationDelay: "460ms" }}
      >
        <Button3D
          asChild
          size="lg"
          variant={game.accent === "electric" ? "electric" : "crimson"}
        >
          <Link to="/register" search={{ event: game.slug }}>
            Register Your Squad
          </Link>
        </Button3D>
        <Link
          to="/events/$slug"
          params={{ slug: game.slug }}
          className="hud text-silver underline-offset-8 hover:text-platinum hover:underline"
        >
          Full briefing
        </Link>
      </div>
    </div>
  );
}

/** Interactive tournament switcher: pick a game, the arena re-stages around it. */
function GameSwitcher() {
  const [active, setActive] = useState<GameSlug>("free-fire");
  const game = GAMES.find((g) => g.slug === active) ?? GAMES[0]!;
  const a = ACCENT[game.accent];

  return (
    <div className="relative">
      {/* Game selector */}
      <div className="mx-auto max-w-[1560px] px-5 pt-16 sm:px-10 lg:pt-24">
        <p className="hud text-silver">Select your arena</p>
        <div
          role="tablist"
          aria-label="Choose a tournament"
          className="mt-5 flex flex-wrap gap-3 sm:gap-4"
        >
          {GAMES.map((g) => {
            const on = g.slug === active;
            const ga = ACCENT[g.accent];
            return (
              <button
                key={g.slug}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="game-stage"
                onClick={() => setActive(g.slug)}
                className={cn(
                  "group notch-sm relative overflow-hidden border px-5 py-3 text-left transition-all duration-500 sm:px-7 sm:py-4",
                  on
                    ? cn("border-transparent bg-white/[0.03]", ga.text)
                    : "border-silver/20 text-silver hover:border-silver/50 hover:text-platinum",
                )}
              >
                <span className="hud block opacity-70">{g.index}</span>
                <span className="font-display block text-3xl leading-none sm:text-4xl">
                  {g.tab}
                </span>
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-[3px] origin-left transition-transform duration-500",
                    ga.bg,
                    on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50",
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage — full width, cinematic */}
      <div
        id="game-stage"
        role="tabpanel"
        aria-label={game.full}
        className="relative isolate mt-8 overflow-hidden sm:mt-12"
      >
        {/* Crossfading environments */}
        {GAMES.map((g) => (
          <img
            key={g.slug}
            src={g.art}
            alt={g.slug === active ? g.alt : ""}
            aria-hidden={g.slug !== active}
            loading="lazy"
            decoding="async"
            data-par="4"
            className={cn(
              "absolute -top-[8%] left-0 h-[116%] w-full object-cover transition-[opacity,transform] duration-[1100ms] ease-[var(--ease-cine)]",
              g.slug === active ? "scale-100 opacity-100" : "scale-[1.06] opacity-0",
            )}
          />
        ))}

        {/* Scrims keep the copy on deep, uncluttered ground */}
        <div className="absolute inset-0 bg-linear-to-t from-void via-void/75 to-void/35 lg:bg-linear-to-r lg:from-void lg:via-void/85 lg:to-void/10" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-void to-transparent" />
        <Dust tone="platinum" className="opacity-70" />
        <StageHud accent={game.accent} />

        <div className="relative flex min-h-[92svh] items-end px-5 pt-24 pb-14 sm:px-10 lg:min-h-[86svh] lg:items-center lg:pb-24">
          <div className="mx-auto w-full max-w-[1560px]">
            <GameStage game={game} />
          </div>
        </div>
      </div>

      <p className={cn("hud px-5 pt-6 sm:px-10", a.text)}>
        {game.full} · Offline on campus · {GAMES.length} tournaments
      </p>
    </div>
  );
}

/** Scene 02 — Day 01, the Gaming Championship. */
export function Gaming() {
  const ref = useGsap<HTMLElement>((env, root) => parallax(env, root));
  return (
    <section ref={ref} id="gaming" className="relative scroll-mt-24 overflow-hidden">
      {/* Arena opener */}
      <div className="relative flex min-h-[92svh] items-end overflow-hidden px-5 pt-40 pb-16 sm:px-10">
        <img
          data-par="10"
          src={MEDIA.arena}
          alt=""
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-[115%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-void via-void/35 to-void" />
        <div className="absolute inset-0 bg-linear-to-t from-void via-transparent to-void/70" />
        <Dust tone="crimson" />
        <Web className="absolute top-0 right-0 h-[46vmin] w-[46vmin] -scale-x-100 opacity-20" />
        <Reveal className="relative mx-auto w-full max-w-[1560px]">
          <p className="hud rv-rise flex flex-wrap items-center gap-x-3 gap-y-1 text-crimson">
            <span className="inline-block h-px w-8 shrink-0 bg-current" />
            <span className="whitespace-nowrap">Scene 02</span>
            <span className="text-silver">
              / Day 01<span className="max-sm:hidden"> — Gaming Championship</span>
            </span>
          </p>
          <h2 className="font-display mt-6 text-[13vw] sm:text-[11vw] lg:text-[9vw] xl:text-[11rem]">
            <Line>Gaming</Line>
            <Line i={1} className="text-crimson">
              Championship
            </Line>
          </h2>
          <p className="rv-rise mt-6 max-w-2xl text-lg text-silver sm:text-xl">
            Two tournaments. One stage. Free Fire and BGMI, played offline at Amity University
            Patna.
          </p>
          <div className="rv-rise mt-10 flex flex-col gap-3 border-t border-silver/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="hud text-silver">Proposed gaming partner · subject to approval</p>
            <p className="font-display text-metal text-4xl italic sm:text-5xl">Fragnado eSports</p>
          </div>
        </Reveal>
      </div>

      <GameSwitcher />
    </section>
  );
}

/** From campus to state: rotating trophy and the proposed state-level prize pool. */
export function StateChampionship() {
  const steps = ["SPIDO Championship", "Rank 01", "State-Level Championship"];
  return (
    <section className="relative overflow-hidden px-5 py-24 sm:px-10 lg:py-32">
      <div
        aria-hidden
        className="absolute top-1/3 left-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 rounded-full bg-crimson/15 blur-[140px]"
      />
      <Reveal className="relative mx-auto grid max-w-[1560px] items-center gap-6 lg:grid-cols-2">
        <div className="relative order-2 lg:order-1">
          <Trophy3D className="mx-auto h-[56svh] min-h-[380px] w-full max-w-[640px]" />
          <span
            aria-hidden
            className="absolute inset-x-[15%] bottom-4 h-10 rounded-[50%] bg-crimson/30 blur-2xl"
          />
        </div>
        <div className="order-1 lg:order-2">
          <p className="hud rv-rise text-crimson">The road ahead</p>
          <h2 className="font-display mt-5 text-7xl sm:text-8xl xl:text-9xl">
            <Line>From campus</Line>
            <Line i={1} className="text-metal">
              to state
            </Line>
          </h2>
          <ol className="mt-10 flex flex-col gap-0 sm:flex-row sm:items-center">
            {steps.map((s, i) => (
              <li
                key={s}
                className="rv-rise flex items-center gap-3 sm:flex-1"
                style={{ "--i": i * 3 } as CSSProperties}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 rotate-45 place-items-center border ${i === 2 ? "border-crimson bg-crimson shadow-[0_0_20px_var(--crimson)]" : "border-silver/60"}`}
                >
                  <span className="hud -rotate-45 text-platinum">{i + 1}</span>
                </span>
                <span className="hud py-4 text-platinum">{s}</span>
                {i < 2 && (
                  <span
                    aria-hidden
                    className="mx-2 hidden h-px flex-1 bg-linear-to-r from-silver/60 to-crimson sm:block"
                  />
                )}
              </li>
            ))}
          </ol>
          <p className="font-display light-sweep mt-10 text-[19vw] leading-[0.85] sm:text-8xl xl:text-[8.5rem] whitespace-nowrap">
            ₹10,00,000
          </p>
          <p className="hud mt-3 text-platinum">State-Level Prize Pool</p>
          <p className="rv-rise mt-5 max-w-md border-l-2 border-crimson pl-4 text-sm text-silver">
            This is the proposed prize pool of the state-level competition that SPIDO's Rank 01 team
            advances to. It is not SPIDO's own campus prize pool.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
