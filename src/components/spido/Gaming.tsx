import type { CSSProperties } from "react";
import { Reveal, Line } from "./Reveal";
import { Trophy3D } from "./three-scenes";
import { Dust } from "./Dust";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";
import { parallax, useGsap } from "@/lib/motion";

/** Scene 02 — a cinematic banner for Day 01. The tournament showcases live in the Events section. */
export function Gaming() {
  const ref = useGsap<HTMLElement>((env, root) => parallax(env, root));
  return (
    <section ref={ref} id="gaming" className="relative scroll-mt-24 overflow-hidden">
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
        <Reveal className="relative mx-auto w-full max-w-[1320px]">
          <p className="hud rv-rise flex flex-wrap items-center gap-x-3 gap-y-1 text-crimson">
            <span className="inline-block h-px w-8 shrink-0 bg-current" />
            <span className="whitespace-nowrap">Scene 02</span>
            <span className="text-silver">
              / Day 01<span className="max-sm:hidden"> — Gaming Championship</span>
            </span>
          </p>
          <h2 className="font-display display-1 mt-6">
            <Line>Gaming</Line>
            <Line i={1} className="text-crimson">
              Championship
            </Line>
          </h2>
          <p className="rv-rise mt-6 max-w-2xl text-lg text-silver sm:text-xl">
            Two tournaments. One stage. Free Fire and BGMI, played offline at Amity University
            Patna.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/** From campus to state: rotating trophy on the left, the proposed state-level prize pool on the right. */
export function StateChampionship() {
  const steps = ["SPIDO Championship", "Rank 01", "State-Level Championship"];
  return (
    <section className="relative overflow-hidden px-5 py-24 sm:px-10 lg:py-32">
      <div
        aria-hidden
        className="absolute top-1/3 left-1/2 h-[60vmin] w-[60vmin] max-w-[560px] -translate-x-1/2 rounded-full bg-crimson/15 blur-[140px]"
      />
      <Reveal className="relative mx-auto grid max-w-[1320px] items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left ~45% — the travelling trophy */}
        <div className="relative lg:col-span-5">
          <Trophy3D className="mx-auto h-[46svh] min-h-[320px] w-full max-w-[520px] sm:h-[54svh]" />
          <span
            aria-hidden
            className="absolute inset-x-[15%] bottom-4 h-10 rounded-[50%] bg-crimson/30 blur-2xl"
          />
        </div>
        {/* Right ~55% — the road ahead and the proposed prize pool */}
        <div className="lg:col-span-7">
          <p className="hud rv-rise text-crimson">The road ahead</p>
          <h2 className="font-display display-2 mt-5">
            <Line>From campus</Line>
            <Line i={1} className="text-metal">
              to state
            </Line>
          </h2>

          {/* Eligibility timeline — vertical so it never overflows a narrow column. */}
          <ol className="mt-8">
            {steps.map((s, i) => (
              <li
                key={s}
                className="rv-rise flex gap-4"
                style={{ "--i": i * 3 } as CSSProperties}
              >
                <span className="flex flex-col items-center">
                  <span
                    className={`grid h-9 w-9 shrink-0 rotate-45 place-items-center border ${
                      i === steps.length - 1
                        ? "border-crimson bg-crimson shadow-[0_0_20px_var(--crimson)]"
                        : "border-silver/60"
                    }`}
                  >
                    <span className="hud -rotate-45 text-platinum">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  {i < steps.length - 1 && (
                    <span
                      aria-hidden
                      className="my-1 w-px flex-1 bg-linear-to-b from-silver/50 to-crimson"
                    />
                  )}
                </span>
                <span className="hud pt-3 text-platinum">{s}</span>
              </li>
            ))}
          </ol>

          {/* Prize pool — fluid type, so the full figure always stays on one line. */}
          <div className="rv-rise mt-10 border-t border-silver/15 pt-8">
            <p className="hud text-silver">Proposed prize pool</p>
            <p className="font-display light-sweep mt-2 text-[clamp(2.75rem,8.5vw,6.5rem)] leading-none">
              ₹10,00,000
            </p>
            <p className="hud mt-4 text-platinum">State-Level Prize Pool</p>
          </div>

          <p className="rv-rise mt-6 max-w-md border-l-2 border-crimson pl-4 text-sm text-silver">
            This is the proposed prize pool of the state-level competition that SPIDO's Rank 01 team
            advances to — it is not SPIDO's own campus prize pool. Qualification is subject to
            official confirmation.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
