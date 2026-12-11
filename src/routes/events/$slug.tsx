import type { CSSProperties, ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button3D } from "@/components/spido/Button3D";
import { PartnerLogoRow } from "@/components/spido/PartnerLogo";
import { PageHero } from "@/components/spido/Misc";
import { Rounds } from "@/components/spido/Innovation";
import { Reveal } from "@/components/spido/Reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EVENTS, EVENT_DETAIL, FAQ, getEvent } from "@/data/events";
import { EVENT_IMAGE } from "@/data/media";
import { formatInr } from "@/lib/registration";
import { cn } from "@/lib/utils";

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

/** A titled block of detail; renders an "Announcing Soon" line when the data isn't confirmed. */
function Detail({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="rv-rise scroll-mt-28 border-t border-silver/15 py-8">
      <h3 className="hud text-silver">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

/** Compact on-page anchor navigation for the long detail layout. */
const ANCHORS = [
  { id: "overview", label: "Overview" },
  { id: "format", label: "Format" },
  { id: "rules", label: "Rules" },
  { id: "facilities", label: "Facilities" },
  { id: "rewards", label: "Rewards" },
  { id: "faq", label: "FAQs" },
];

function Bullets({ items, tone, pending }: { items: string[]; tone: string; pending?: string }) {
  if (!items.length) {
    return <p className="text-platinum/70">{pending ?? "Announcing Soon"}</p>;
  }
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2">
      {items.map((it) => (
        <li key={it} className="flex items-start gap-3 text-platinum">
          <span className={cn("mt-[0.55em] h-[2px] w-4 shrink-0 -skew-x-[30deg]", tone)} />
          {it}
        </li>
      ))}
    </ul>
  );
}

function EventPage() {
  const { event: e } = Route.useLoaderData();
  const red = e.universe === "gaming";
  const detail = EVENT_DETAIL[e.slug];
  const accentText = red ? "text-crimson" : "text-electric-soft";
  const accentBg = red ? "bg-crimson" : "bg-electric";
  const words = e.name.split(" ");
  const split = Math.ceil(words.length / 2);
  const price = e.fee ? formatInr(e.fee) : "To be announced";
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

      <nav
        aria-label="On this page"
        className="mx-auto flex max-w-[1320px] gap-2 overflow-x-auto px-5 pt-10 pb-1 sm:px-10 [scrollbar-width:none]"
      >
        {ANCHORS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="hud shrink-0 rounded-full border border-silver/20 px-4 py-2 text-silver transition-colors hover:border-silver/45 hover:text-platinum"
          >
            {s.label}
          </a>
        ))}
      </nav>

      <section className="px-5 pb-28 sm:px-10 lg:pb-20">
        <Reveal className="mx-auto grid max-w-[1320px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Detail id="overview" title={e.slug === "ai-masterclass" ? "Session overview" : "What to expect"}>
              <ol>
                {e.facts.map((f, i) => (
                  <li
                    key={f}
                    className="flex items-baseline gap-5 border-b border-silver/15 py-4 last:border-0"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <span className={cn("hud", accentText)}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-display text-3xl text-platinum sm:text-4xl">{f}</span>
                  </li>
                ))}
              </ol>
            </Detail>

            <Detail id="format" title="Format">
              <Bullets items={detail.format} tone={accentBg} />
            </Detail>

            <Detail id="rules" title="Rules">
              <Bullets
                items={detail.rules}
                tone={accentBg}
                pending="Rules will be shared with registered participants."
              />
            </Detail>

            <Detail id="facilities" title="Facilities">
              <Bullets
                items={detail.facilities}
                tone={accentBg}
                pending="Facilities: Announcing Soon."
              />
            </Detail>

            <Detail id="rewards" title="Prize & rewards">
              <p className="text-platinum">{detail.prize ?? "Announcing Soon."}</p>
            </Detail>

            <div id="faq" className="rv-rise scroll-mt-28 border-t border-silver/15 py-8">
              <h3 className="hud text-silver">Questions</h3>
              <Accordion type="single" collapsible className="mt-4">
                {FAQ.map((f, i) => (
                  <AccordionItem key={f.q} value={`q${i}`} className="border-silver/15">
                    <AccordionTrigger className="font-display gap-6 py-5 text-left text-xl text-platinum hover:text-platinum hover:no-underline sm:text-2xl">
                      {f.q}
                    </AccordionTrigger>
                    <AccordionContent className="max-w-2xl pb-5 text-base text-silver">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>

          <aside className="glass notch rv-rise self-start p-7 sm:p-9 lg:sticky lg:top-32 lg:col-span-5">
            <p className="hud text-silver">{e.fee ? "Entry" : "Fee & eligibility"}</p>
            <p className="font-display text-metal mt-2 text-7xl">{price}</p>
            {e.fee && (
              <p className="hud mt-1 text-silver">
                per team · {e.teamSize} players
              </p>
            )}
            <dl className="mt-6 grid gap-3 border-t border-silver/15 pt-6 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Team size</dt>
                <dd className="text-platinum">
                  {e.teamSize ? `${e.teamSize} players` : "Announcing Soon"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Eligibility</dt>
                <dd className="max-w-[60%] text-right text-platinum">{detail.eligibility}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Format</dt>
                <dd className="text-platinum">{e.kind === "team" ? "Offline squad" : "Offline"}</dd>
              </div>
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
            </dl>
            {e.partner && (
              <div className="mt-6 border-t border-silver/15 pt-6">
                <PartnerLogoRow
                  marks={e.partner.marks}
                  tone={red ? "crimson" : "electric"}
                  size="sm"
                />
                <p className="hud mt-3 text-silver">{e.partner.role}</p>
                <p className="font-display mt-1 text-3xl text-platinum italic">{e.partner.name}</p>
              </div>
            )}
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
        <div className="mx-auto flex max-w-[1320px] flex-wrap gap-x-10 gap-y-4">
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

      {/* Compact sticky registration bar for phones, kept clear of the page content. */}
      <div className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-silver/20 px-4 py-3 lg:hidden">
        <div className="min-w-0">
          <p className="hud truncate text-silver">{e.shortName}</p>
          <p className="font-display text-2xl leading-tight text-platinum">{price}</p>
        </div>
        <Button3D asChild size="md" variant={red ? "crimson" : "electric"}>
          <Link to="/register" search={{ event: e.slug }}>
            {e.cta}
          </Link>
        </Button3D>
      </div>
    </>
  );
}
