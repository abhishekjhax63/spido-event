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
        </Reveal>
      </div>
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
      <Reveal className="relative mx-auto grid max-w-[1320px] items-center gap-6 lg:grid-cols-2">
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
