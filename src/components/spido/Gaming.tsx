import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Button3D } from "./Button3D";
import { Reveal, Line, SceneTag } from "./Reveal";
import { Trophy3D } from "./three-scenes";
import { Dust } from "./Dust";
import { MEDIA } from "@/data/media";
import { getEvent } from "@/data/events";
import { parallax, useGsap } from "@/lib/motion";
import { formatInr } from "@/lib/registration";

function Facts({
  slug,
  tone = "crimson",
}: {
  slug: "free-fire" | "bgmi";
  tone?: "crimson" | "silver";
}) {
  const facts = getEvent(slug)?.facts.slice(1) ?? [];
  return (
    <ul className="grid gap-x-8 gap-y-3 text-sm text-silver sm:grid-cols-2">
      {facts.map((f, i) => (
        <li
          key={f}
          className="rv-rise flex items-start gap-3"
          style={{ "--i": i } as CSSProperties}
        >
          <span
            className={
              tone === "crimson"
                ? "mt-[0.55em] h-[2px] w-4 shrink-0 -skew-x-[30deg] bg-crimson"
                : "mt-[0.35em] h-2 w-2 shrink-0 rotate-45 border border-silver"
            }
          />
          {f}
        </li>
      ))}
    </ul>
  );
}

function Fee() {
  return (
    <p className="rv-rise flex items-baseline gap-3">
      <span className="font-display text-metal text-7xl sm:text-8xl">{formatInr(599)}</span>
      <span className="hud text-silver">per team</span>
    </p>
  );
}

/** Scene 02 — Gaming. */
export function Gaming() {
  const ref = useGsap<HTMLElement>((env, root) => parallax(env, root));
  return (
    <section ref={ref} id="gaming" className="relative scroll-mt-24 overflow-hidden">
      {/* Arena opener */}
      <div className="relative flex min-h-[90svh] items-end overflow-hidden px-5 pt-40 pb-16 sm:px-10">
        <img
          data-par="10"
          src={MEDIA.arena}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-[115%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-b from-void via-void/20 to-void" />
        <Dust tone="crimson" />
        <Reveal className="relative mx-auto w-full max-w-[1500px]">
          <SceneTag n="02" label="Day 01 — Gaming Championship" />
          <h2 className="font-display mt-6 text-[21vw] sm:text-[17vw] xl:text-[15rem]">
            <Line>The battle</Line>
            <Line i={1} className="text-crimson">
              begins
            </Line>
          </h2>
          <div className="rv-rise mt-10 flex flex-col gap-3 border-t border-silver/20 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="hud text-silver">Proposed gaming partner · subject to approval</p>
            <p className="font-display text-metal text-4xl italic sm:text-5xl">Fragnado eSports</p>
          </div>
        </Reveal>
      </div>

      {/* FREE FIRE — diagonal slash, ember heat */}
      <Reveal className="relative mx-auto grid max-w-[1500px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 py-20 sm:px-10 lg:grid-cols-12 lg:py-28">
        <div className="rv-wipe relative aspect-[4/3] overflow-hidden lg:col-span-7 lg:[clip-path:polygon(0_0,100%_0,84%_100%,0_100%)]">
          <img
            data-par="7"
            src={MEDIA.squadFire}
            alt="Four squad fighters on a ridge watching a ring of fire close in on an island"
            loading="lazy"
            decoding="async"
            className="absolute -top-[8%] left-0 h-[116%] w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-tr from-void/80 via-transparent to-transparent" />
          <p className="hud absolute bottom-5 left-5 text-platinum">
            Squad · Battle Royale · Offline
          </p>
          <span className="absolute inset-y-0 right-[8%] w-[3px] rotate-[11deg] bg-crimson shadow-[0_0_24px_4px_var(--crimson)] max-lg:hidden" />
        </div>
        <div className="lg:col-span-5 lg:-ml-10">
          <p className="hud rv-rise text-crimson">Tournament 01</p>
          <h3 className="font-display mt-4 text-8xl sm:text-9xl">
            <Line>Free</Line>
            <Line i={1} className="text-crimson italic">
              Fire
            </Line>
          </h3>
          <div className="mt-8">
            <Fee />
          </div>
          <div className="mt-8">
            <Facts slug="free-fire" />
          </div>
          <div className="rv-rise mt-10 flex flex-wrap items-center gap-5">
            <Button3D asChild size="lg">
              <Link to="/register" search={{ event: "free-fire" }}>
                Register Your Squad
              </Link>
            </Button3D>
            <Link
              to="/events/$slug"
              params={{ slug: "free-fire" }}
              className="hud text-silver underline-offset-8 hover:text-platinum hover:underline"
            >
              Details
            </Link>
          </div>
        </div>
      </Reveal>

      {/* BGMI — letterboxed battlefield with a tactical HUD */}
      <Reveal className="relative py-20 lg:py-28">
        <div className="rv-wipe relative mx-auto aspect-[4/5] max-w-[1700px] overflow-hidden sm:aspect-[21/9]">
          <img
            data-par="9"
            src={MEDIA.battleground}
            alt="A cold dawn battlefield with a cargo plane, parachutes and a helmet resting on sandbags"
            loading="lazy"
            decoding="async"
            className="absolute -top-[10%] left-0 h-[120%] w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-void via-transparent to-void/60" />
          {/* HUD */}
          <div aria-hidden className="absolute inset-5 sm:inset-10">
            {[
              "top-0 left-0 border-t border-l",
              "top-0 right-0 border-t border-r",
              "bottom-0 left-0 border-b border-l",
              "bottom-0 right-0 border-b border-r",
            ].map((c) => (
              <span key={c} className={`absolute h-8 w-8 border-platinum/70 ${c}`} />
            ))}
            <span className="absolute top-1/2 left-1/2 h-16 w-16 -translate-1/2 rounded-full border border-platinum/40" />
            <span className="absolute top-1/2 left-1/2 h-px w-28 -translate-1/2 bg-platinum/40" />
            <span className="absolute top-1/2 left-1/2 h-28 w-px -translate-1/2 bg-platinum/40" />
            <span className="hud absolute top-2 left-12 text-platinum/70">Zone 04 · Closing</span>
            <span className="hud absolute right-12 bottom-2 text-platinum/70">4 / 4 Alive</span>
            <span className="absolute inset-x-0 top-0 h-px bg-crimson/70 motion-safe:animate-[scan_5s_linear_infinite]" />
          </div>
          <h3 className="font-display absolute inset-x-5 bottom-6 text-[15vw] leading-[0.82] sm:inset-x-10 sm:bottom-10 sm:text-[9vw]">
            <Line className="text-outline">Battlegrounds</Line>
            <Line i={1}>Mobile India</Line>
          </h3>
        </div>
        <div className="relative mx-auto mt-10 grid max-w-[1500px] grid-cols-[minmax(0,1fr)] gap-10 px-5 sm:px-10 lg:-mt-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="hud rv-rise text-silver">Tournament 02 · BGMI</p>
            <div className="mt-5">
              <Fee />
            </div>
          </div>
          <div className="glass notch p-6 sm:p-8 lg:col-span-8 lg:-mt-24">
            <Facts slug="bgmi" tone="silver" />
            <div className="rv-rise mt-8 flex flex-wrap items-center gap-5">
              <Button3D asChild size="lg">
                <Link to="/register" search={{ event: "bgmi" }}>
                  Register Your Squad
                </Link>
              </Button3D>
              <Link
                to="/events/$slug"
                params={{ slug: "bgmi" }}
                className="hud text-silver underline-offset-8 hover:text-platinum hover:underline"
              >
                Details
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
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
      <Reveal className="relative mx-auto grid max-w-[1500px] items-center gap-6 lg:grid-cols-2">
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
