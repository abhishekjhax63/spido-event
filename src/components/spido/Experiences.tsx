import { useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { AnimatedWebPath, CinematicSectionTransition, InteractiveEventPoster } from "./Cinematic";
import { Button3D } from "./Button3D";
import { PartnerLogo, PartnerLogoRow } from "./PartnerLogo";
import { Reveal } from "./Reveal";
import {
  GAMING_FACILITIES,
  GAMING_REWARDS,
  EVENTS,
  PARTNER_MARKS,
  type EventSlug,
  type SpidoEvent,
} from "@/data/events";
import { EVENT_IMAGE } from "@/data/media";
import { formatInr } from "@/lib/registration";
import { cn } from "@/lib/utils";

const GAMING = EVENTS.filter((e) => e.universe === "gaming");

/** Category navigation for the events section. */
const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "gaming", label: "Gaming" },
  { id: "hackathon", label: "Hackathon" },
  { id: "ai-masterclass", label: "AI Masterclass" },
] as const;
type FilterId = (typeof CATEGORIES)[number]["id"];

type Tone = "crimson" | "electric";

/** Professional outline icons, drawn to a single 24px grid. */
function FacilityIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8 sm:h-9 sm:w-9"
    >
      {name === "wifi" && (
        <>
          <path d="M2 8.5a15 15 0 0 1 20 0" />
          <path d="M5.5 12.3a10 10 0 0 1 13 0" />
          <path d="M9 16a5 5 0 0 1 6 0" />
          <circle cx="12" cy="19.5" r="0.6" fill="currentColor" />
        </>
      )}
      {name === "lunch" && (
        <>
          <path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0Z" />
          <path d="M12 3v4.5" />
          <path d="M8.5 20h7" />
        </>
      )}
      {name === "charging" && <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13Z" />}
      {name === "arena" && (
        <>
          <rect x="2" y="7" width="20" height="11" rx="5.5" />
          <path d="M7 12.5h3M8.5 11v3" />
          <circle cx="16" cy="11.5" r="1" />
          <circle cx="17.8" cy="14" r="1" />
        </>
      )}
    </svg>
  );
}

function Chip({ children, tone }: { children: ReactNode; tone: Tone }) {
  return (
    <span
      className={cn(
        "notch-sm border px-3 py-1.5 text-xs tracking-[0.14em] whitespace-nowrap uppercase",
        tone === "crimson"
          ? "border-crimson/40 bg-crimson/10 text-platinum"
          : "border-electric-soft/40 bg-electric/10 text-platinum",
      )}
      style={{ fontFamily: "var(--font-mono)" }}
    >
      {children}
    </span>
  );
}

/** One event showcase: artwork led, with a clean glass info panel beneath. */
function Showcase({ event, tone, i }: { event: SpidoEvent; tone: Tone; i: number }) {
  const red = tone === "crimson";
  const facts: string[] = [];
  facts.push(event.fee ? `${formatInr(event.fee)} per team` : "Fee · Announcing Soon");
  if (event.kind === "team") {
    facts.push(`${event.teamSize} players per team`, "Offline on campus");
  } else {
    facts.push("Team size · Announcing Soon", `Offline · Day 0${event.day}`);
  }
  return (
    <Reveal className="h-full">
      <div className="rv-rise h-full" style={{ "--i": i } as CSSProperties}>
        <InteractiveEventPoster image={EVENT_IMAGE[event.slug]} alt="" tone={tone} className="h-full">
          <div className="flex flex-1 flex-col p-6 sm:p-8">
            <h4 className="font-display text-4xl text-platinum sm:text-5xl xl:text-6xl">
              {event.shortName}
            </h4>
            <p className="mt-3 text-sm text-silver">{event.summary}</p>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {facts.map((f) => (
                <li key={f}>
                  <Chip tone={tone}>{f}</Chip>
                </li>
              ))}
            </ul>
            {event.partner && (
              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
                <PartnerLogoRow
                  marks={event.partner.marks}
                  tone={red ? "crimson" : "electric"}
                  size="sm"
                />
                <p className="hud text-silver">
                  {red ? "Gaming partner · " : "Partner · "}
                  <span className="text-platinum">{event.partner.name}</span>
                </p>
              </div>
            )}
            <div className="mt-auto flex flex-wrap items-center gap-x-7 gap-y-4 pt-7">
              <Button3D asChild size="lg" variant={red ? "crimson" : "electric"}>
                <Link to="/register" search={{ event: event.slug }}>
                  {event.cta}
                </Link>
              </Button3D>
              <Link
                to="/events/$slug"
                params={{ slug: event.slug }}
                className="group/link hud inline-flex items-center gap-2 text-silver transition-colors hover:text-platinum"
              >
                View Details
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </InteractiveEventPoster>
      </div>
    </Reveal>
  );
}

/** Group header: the day label sits in its own row above the heading, never over it. */
function GroupHeader({ day, title, tone }: { day: string; title: string; tone: Tone }) {
  return (
    <Reveal className="mb-10 lg:mb-14">
      <p
        className={cn(
          "hud rv-rise flex flex-wrap items-center gap-x-3 gap-y-1",
          tone === "crimson" ? "text-crimson" : "text-electric-soft",
        )}
      >
        <span className="h-px w-10 bg-current" />
        <span className="whitespace-nowrap">{day}</span>
      </p>
      <h3 className="font-display display-3 rv-rise mt-3">{title}</h3>
    </Reveal>
  );
}

function GamingGroup() {
  return (
    <div id="gaming" className="scroll-mt-28">
      <GroupHeader day="Day 01 — Gaming Championship" title="Two tournaments, one stage" tone="crimson" />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
        {GAMING.map((e, i) => (
          <div key={e.slug} className="lg:col-span-6">
            <Showcase event={e} tone="crimson" i={i * 2} />
          </div>
        ))}
      </div>

      {/* Facilities + rewards, kept as two distinct ideas */}
      <Reveal className="glass notch relative mt-14 overflow-hidden rounded-[5px] p-6 sm:p-10">
        <AnimatedWebPath
          className="absolute -top-16 -right-16 h-[420px] w-[420px] opacity-[0.08]"
          spokes={8}
          rings={6}
          radius={92}
          sweep={140}
          seed={11}
        />
        <div className="relative grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="hud rv-rise text-crimson">Included for every squad</p>
            <h4 className="font-display rv-rise mt-3 text-4xl sm:text-5xl">Facilities &amp; Rewards</h4>
            <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
              {GAMING_FACILITIES.map((f, i) => (
                <li
                  key={f.label}
                  className="rv-rise flex flex-col gap-3 text-silver"
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className="text-crimson">
                    <FacilityIcon name={f.icon} />
                  </span>
                  <span className="text-sm leading-snug text-platinum">{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <p className="hud rv-rise text-crimson">Rewards</p>
            <ol className="mt-6">
              {GAMING_REWARDS.map((r, i) => (
                <li
                  key={r}
                  className="rv-rise flex items-baseline gap-5 border-t border-crimson/20 py-4"
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className="hud text-crimson">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-platinum">{r}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="rv-rise relative mt-10 flex flex-col gap-5 border-t border-silver/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="hud text-silver">Proposed gaming partner · subject to approval</p>
          <PartnerLogo mark={PARTNER_MARKS.fragnado} tone="crimson" size="md" className="w-fit" />
        </div>
        <p className="rv-rise relative mt-8 border-l-2 border-crimson pl-4 text-sm text-silver">
          Rank 01 squads are proposed to advance to the state-level championship — subject to
          confirmation. The ₹10,00,000 prize pool belongs to that state-level event, not the campus
          championship.
        </p>
      </Reveal>
    </div>
  );
}

/** Compact category filter. Functional, with an animated layout transition on change. */
function FilterBar({ value, onChange }: { value: FilterId; onChange: (id: FilterId) => void }) {
  return (
    <div
      role="tablist"
      aria-label="Filter events by category"
      className="glass inline-flex flex-wrap gap-1 rounded-full p-1"
    >
      {CATEGORIES.map((c) => {
        const active = value === c.id;
        return (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(c.id)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300",
              active
                ? "bg-crimson text-platinum shadow-[0_6px_18px_-8px_var(--crimson)]"
                : "text-silver hover:text-platinum",
            )}
          >
            {c.label}
          </button>
        );
      })}
    </div>
  );
}

/** A single filtered category: day header plus its matching cards. */
function FilteredGroup({
  ids,
  day,
  title,
  tone,
}: {
  ids: EventSlug[];
  day: string;
  title: string;
  tone: Tone;
}) {
  const list = EVENTS.filter((e) => ids.includes(e.slug));
  return (
    <div className="scroll-mt-28">
      <GroupHeader day={day} title={title} tone={tone} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-12">
        {list.map((e, i) => (
          <div
            key={e.slug}
            className={cn(list.length === 1 ? "lg:col-span-8 lg:col-start-3" : "lg:col-span-6")}
          >
            <Showcase event={e} tone={tone} i={i} />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Scene — the events overview: two days, four experiences, filterable by category. */
export function Experiences({ heading = true }: { heading?: boolean }) {
  const [filter, setFilter] = useState<FilterId>("all");
  return (
    <section id="experiences" className="relative scroll-mt-28 px-5 py-24 sm:px-10 lg:py-32">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-silver/25 to-transparent"
      />
      {heading && (
        <Reveal className="mx-auto max-w-[1320px]">
          <p className="hud rv-rise flex items-center gap-3 text-crimson">
            <span className="h-px w-10 bg-current" /> The Experiences
          </p>
          <h2 className="font-display display-2 mt-6">
            <span className="rv-line" style={{ "--i": 0 } as CSSProperties}>
              <span>Two Days.</span>
            </span>
            <span className="rv-line" style={{ "--i": 1 } as CSSProperties}>
              <span className="text-metal">Four Experiences.</span>
            </span>
          </h2>
        </Reveal>
      )}

      <div className="mx-auto mt-10 flex max-w-[1320px] items-center gap-4 lg:mt-14">
        <FilterBar value={filter} onChange={setFilter} />
      </div>

      <div
        key={filter}
        className="mx-auto mt-12 max-w-[1320px] animate-[step-in_0.5s_var(--ease-cine)_both] lg:mt-16"
      >
        {filter === "all" ? (
          <>
            <GamingGroup />
            <CinematicSectionTransition tone="electric" label="Day 02 · The hackathon" />
            <FilteredGroup
              ids={["hackathon"]}
              day="Day 02 — E-Commerce Hackathon"
              title="Build what doesn't exist yet"
              tone="electric"
            />
            <CinematicSectionTransition tone="crimson" label="AI Masterclass" />
            <FilteredGroup
              ids={["ai-masterclass"]}
              day="AI Masterclass"
              title="The intelligence revolution"
              tone="electric"
            />
          </>
        ) : filter === "gaming" ? (
          <GamingGroup />
        ) : filter === "hackathon" ? (
          <FilteredGroup
            ids={["hackathon"]}
            day="Day 02 — E-Commerce Hackathon"
            title="Build what doesn't exist yet"
            tone="electric"
          />
        ) : (
          <FilteredGroup
            ids={["ai-masterclass"]}
            day="AI Masterclass"
            title="The intelligence revolution"
            tone="electric"
          />
        )}
      </div>
    </section>
  );
}
