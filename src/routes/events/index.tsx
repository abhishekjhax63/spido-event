import type { CSSProperties } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/spido/Misc";
import { Portals } from "@/components/spido/Portals";
import { Reveal } from "@/components/spido/Reveal";
import { EVENTS, type Universe } from "@/data/events";
import { EVENT_IMAGE } from "@/data/media";
import { formatInr } from "@/lib/registration";

export const Route = createFileRoute("/events/")({
  component: Events,
});

function Group({ id, universe, title }: { id: string; universe: Universe; title: string }) {
  const red = universe === "gaming";
  return (
    <section id={id} className="scroll-mt-28 px-5 py-16 sm:px-10">
      <Reveal className="mx-auto max-w-[1500px]">
        <p className={`hud rv-rise ${red ? "text-crimson" : "text-electric-soft"}`}>
          {red ? "Day 01" : "Day 02"}
        </p>
        <h2 className="font-display rv-rise mt-3 text-7xl sm:text-8xl">{title}</h2>
        <ul className="mt-10 grid gap-8 lg:grid-cols-2">
          {EVENTS.filter((e) => e.universe === universe).map((e, i) => (
            <li key={e.slug} className="rv-wipe" style={{ "--i": i * 2 } as CSSProperties}>
              <Link
                to="/events/$slug"
                params={{ slug: e.slug }}
                className="group relative block aspect-[4/3] overflow-hidden [clip-path:polygon(0_0,calc(100%-40px)_0,100%_40px,100%_100%,40px_100%,0_calc(100%-40px))]"
              >
                <img
                  src={EVENT_IMAGE[e.slug]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                />
                <span className="absolute inset-0 bg-linear-to-t from-void via-void/40 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 p-7 sm:p-10">
                  <span className="min-w-0">
                    <span className="font-display block text-4xl text-platinum sm:text-5xl xl:text-6xl">
                      {e.shortName}
                    </span>
                    <span className="mt-2 block text-sm text-silver">{e.summary}</span>
                  </span>
                  <span className={`hud shrink-0 ${red ? "text-crimson" : "text-electric-soft"}`}>
                    {e.fee ? `${formatInr(e.fee)} / team` : "Fee TBA"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function Events() {
  return (
    <>
      <PageHero kicker="Two days · four experiences" title="Choose your" accent="Universe" />
      <Portals heading={false} />
      <Group id="gaming" universe="gaming" title="Gaming Championship" />
      <Group id="innovation" universe="innovation" title="Hackathon & AI" />
    </>
  );
}
