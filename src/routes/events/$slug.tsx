import type { CSSProperties } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button3D } from "@/components/spido/Button3D";
import { PageHero } from "@/components/spido/Misc";
import { Rounds } from "@/components/spido/Innovation";
import { Reveal } from "@/components/spido/Reveal";
import { EVENTS, getEvent } from "@/data/events";
import { EVENT_IMAGE } from "@/data/media";
import { formatInr } from "@/lib/registration";

function Missing() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <h1 className="font-display text-7xl text-platinum">Event not found</h1>
        <p className="mt-4 text-silver">That experience isn't part of this multiverse.</p>
        <Button3D asChild className="mt-8">
          <Link to="/events">See all events</Link>
        </Button3D>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/events/$slug")({
  loader: ({ params }) => {
    const event = getEvent(params.slug);
    if (!event) throw notFound();
    return { event };
  },
  notFoundComponent: Missing,
  errorComponent: Missing,
  component: EventPage,
});

function EventPage() {
  const { event: e } = Route.useLoaderData();
  const red = e.universe === "gaming";
  const words = e.name.split(" ");
  const split = Math.ceil(words.length / 2);
  return (
    <>
      <PageHero
        kicker={`Day 0${e.day} · ${red ? "Gaming Championship" : "Hackathon & AI"}`}
        title={words.length > 1 ? words.slice(0, split).join(" ") : e.name}
        {...(words.length > 1 ? { accent: words.slice(split).join(" ") } : {})}
        tone={red ? "crimson" : "electric"}
        image={EVENT_IMAGE[e.slug]}
      >
        <p className="font-display text-4xl text-platinum">{e.headline}</p>
        <p className="mt-2">{e.summary}</p>
      </PageHero>

      <section className="px-5 pb-20 sm:px-10">
        <Reveal className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className={`hud rv-rise ${red ? "text-crimson" : "text-electric-soft"}`}>
              {e.slug === "ai-masterclass" ? "Potential topics" : "What to expect"}
            </p>
            <ol className="mt-4">
              {e.facts.map((f, i) => (
                <li
                  key={f}
                  className="rv-rise flex items-baseline gap-5 border-b border-silver/15 py-4"
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className={`hud ${red ? "text-crimson" : "text-electric-soft"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-3xl text-platinum sm:text-4xl">{f}</span>
                </li>
              ))}
            </ol>
          </div>
          <aside className="glass notch rv-rise self-start p-7 sm:p-9 lg:sticky lg:top-32 lg:col-span-5">
            <p className="hud text-silver">{e.fee ? "Entry" : "Fee & eligibility"}</p>
            <p className="font-display text-metal mt-2 text-7xl">
              {e.fee ? formatInr(e.fee) : "To be announced"}
            </p>
            {e.fee && <p className="hud mt-1 text-silver">per team · {e.teamSize} players</p>}
            <dl className="mt-6 grid gap-3 border-t border-silver/15 pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Venue</dt>
                <dd className="text-platinum">Amity University Patna</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Date & time</dt>
                <dd className="text-platinum">Announcing Soon</dd>
              </div>
              {e.slug === "ai-masterclass" && (
                <div className="flex justify-between gap-4">
                  <dt className="text-silver">Speakers</dt>
                  <dd className="text-platinum">Announcing Soon</dd>
                </div>
              )}
              {e.partner && (
                <div className="flex flex-col gap-1 border-t border-silver/15 pt-4">
                  <dt className="text-silver">{e.partner.role}</dt>
                  <dd className="font-display text-3xl text-platinum italic">{e.partner.name}</dd>
                </div>
              )}
            </dl>
            <Button3D
              asChild
              variant={red ? "crimson" : "electric"}
              size="lg"
              className="mt-8 w-full"
            >
              <Link to="/register" search={{ event: e.slug }}>
                {e.cta}
              </Link>
            </Button3D>
          </aside>
        </Reveal>
      </section>

      {e.slug === "hackathon" && <Rounds />}

      <nav aria-label="Other events" className="border-t border-silver/15 px-5 py-14 sm:px-10">
        <div className="mx-auto flex max-w-[1500px] flex-wrap gap-x-10 gap-y-4">
          <span className="hud w-full text-silver">More experiences</span>
          {EVENTS.filter((o) => o.slug !== e.slug).map((o) => (
            <Link
              key={o.slug}
              to="/events/$slug"
              params={{ slug: o.slug }}
              className="font-display text-4xl text-silver transition-colors hover:text-platinum sm:text-5xl"
            >
              {o.shortName}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
