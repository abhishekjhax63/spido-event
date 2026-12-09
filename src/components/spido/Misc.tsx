import { useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { z } from "zod";
import { Button3D } from "./Button3D";
import { Field } from "./Field";
import { Reveal, Line, SceneTag } from "./Reveal";
import { Web } from "./Web";
import { SpiderEmblem } from "./Logo";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { EVENTS, FAQ, PARTNERS, SCHEDULE } from "@/data/events";
import {
  LEADERBOARD,
  LEADERBOARD_CATEGORIES,
  type GamingRow,
  type HackathonRow,
  type LeaderboardCategory,
} from "@/data/leaderboard";
import { MEDIA } from "@/data/media";
import { fieldErrors } from "@/lib/registration";
import { useGsap } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* ---------------- Page header for inner pages ---------------- */
export function PageHero({
  kicker,
  title,
  accent,
  tone = "crimson",
  image,
  children,
}: {
  kicker: string;
  title: string;
  accent?: string;
  tone?: "crimson" | "electric";
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden px-5 pt-40 pb-16 sm:px-10 sm:pt-48">
      {image && (
        <img
          src={image}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-b from-void/60 via-void/40 to-void" />
      <Web className="absolute top-0 right-0 h-[40vmin] w-[40vmin] -scale-x-100 opacity-25" />
      <Reveal className="relative mx-auto max-w-[1500px]">
        <p
          className={cn(
            "hud rv-rise flex items-center gap-3",
            tone === "crimson" ? "text-crimson" : "text-electric-soft",
          )}
        >
          <span className="h-px w-10 bg-current" /> {kicker}
        </p>
        <h1 className="font-display mt-5 text-[18vw] sm:text-9xl xl:text-[11rem]">
          <Line>{title}</Line>
          {accent && (
            <Line i={1} className={tone === "crimson" ? "text-crimson" : "text-electric-soft"}>
              {accent}
            </Line>
          )}
        </h1>
        {children && <div className="rv-rise mt-8 max-w-xl text-silver">{children}</div>}
      </Reveal>
    </section>
  );
}

/* ---------------- Hall of Champions ---------------- */
const PODIUM = [
  {
    rank: 2,
    label: "Second",
    h: "h-32 sm:h-44",
    from: "from-platinum",
    to: "to-silver",
    glow: "bg-silver/30",
    text: "text-silver",
  },
  {
    rank: 1,
    label: "Champion",
    h: "h-48 sm:h-64",
    from: "from-gold",
    to: "to-bronze",
    glow: "bg-gold/40",
    text: "text-gold",
  },
  {
    rank: 3,
    label: "Third",
    h: "h-24 sm:h-32",
    from: "from-bronze",
    to: "to-blood",
    glow: "bg-bronze/30",
    text: "text-bronze",
  },
] as const;

function TrophyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 70" className={className} fill="currentColor" aria-hidden>
      <path d="M14 4h32v6h10c0 14-5 21-13 23-3 5-7 8-10 9v10h9l3 12H15l3-12h9V42c-3-1-7-4-10-9C9 31 4 24 4 10h10Zm0 11H9c1 7 3 11 7 13-1-4-2-8-2-13Zm32 0c0 5-1 9-2 13 4-2 6-6 7-13Z" />
    </svg>
  );
}

export function HallOfChampions({ heading = true }: { heading?: boolean }) {
  const [cat, setCat] = useState<LeaderboardCategory>("free-fire");
  const rows = LEADERBOARD[cat];
  const isHack = cat === "hackathon";
  const cols = isHack
    ? ["Rank", "Team", "Project", "Round Scores", "Total Score"]
    : ["Rank", "Team", "Matches", "Eliminations", "Total Points"];
  const ref = useGsap<HTMLElement>(({ gsap, reduced }, root) => {
    if (reduced) return;
    gsap.fromTo(
      root.querySelector("[data-descend]"),
      { yPercent: -70 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 85%", end: "top 15%", scrub: 0.6 },
      },
    );
  });

  return (
    <section
      ref={ref}
      id="champions"
      className="relative scroll-mt-24 overflow-hidden px-5 py-24 sm:px-10 lg:py-32"
    >
      <div
        aria-hidden
        className="absolute top-[30%] left-1/2 h-[50vmin] w-[70vmin] -translate-x-1/2 rounded-full bg-gold/10 blur-[130px]"
      />
      {/* Scene 05: the hero lowers in beside the podium */}
      <div
        data-descend
        aria-hidden
        className="pointer-events-none absolute top-0 right-[3%] hidden w-[17vw] max-w-[260px] xl:block"
      >
        <span className="mx-auto block h-[34vh] w-px bg-linear-to-b from-transparent to-platinum" />
        <img
          src={MEDIA.hero}
          alt=""
          loading="lazy"
          decoding="async"
          className="-mt-2 w-full drop-shadow-[0_30px_40px_var(--void)]"
        />
      </div>
      <div className="relative mx-auto max-w-[1300px]">
        {heading && (
          <Reveal>
            <SceneTag n="05" label="Hall of Champions" />
            <h2 className="font-display mt-6 text-[17vw] sm:text-9xl xl:text-[11rem]">
              <Line>Hall of</Line>
              <Line i={1} className="text-metal">
                Champions
              </Line>
            </h2>
          </Reveal>
        )}
        <div
          role="tablist"
          aria-label="Leaderboard category"
          className="mt-10 inline-flex flex-wrap gap-2 border border-silver/20 p-1.5"
        >
          {LEADERBOARD_CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={cat === c.id}
              onClick={() => setCat(c.id)}
              className={cn(
                "hud min-h-11 px-5 transition-colors",
                cat === c.id
                  ? c.id === "hackathon"
                    ? "bg-electric text-platinum"
                    : "bg-crimson text-platinum"
                  : "text-silver hover:text-platinum",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Podium */}
        <Reveal
          key={cat}
          className="mt-16 flex items-end justify-center gap-2 sm:gap-5 [perspective:1200px]"
        >
          {PODIUM.map((p, i) => {
            const row = rows[p.rank - 1];
            return (
              <div
                key={p.rank}
                className="rv-rise flex w-[31%] max-w-[300px] flex-col items-center"
                style={{ "--i": [2, 0, 4][i] } as CSSProperties}
              >
                <div className="relative mb-4 grid place-items-center">
                  <span className={cn("absolute h-24 w-24 rounded-full blur-2xl", p.glow)} />
                  {p.rank === 1 ? (
                    <TrophyMark className={cn("relative h-20 w-16 sm:h-28 sm:w-24", p.text)} />
                  ) : (
                    <span className={cn("font-display relative text-5xl sm:text-6xl", p.text)}>
                      0{p.rank}
                    </span>
                  )}
                </div>
                <p className="font-display min-h-[1.8em] text-center text-xl text-platinum sm:text-3xl">
                  {row ? row.team : "—"}
                </p>
                <p className={cn("hud mb-3 text-center", p.text)}>{row ? p.label : "Awaiting"}</p>
                {/* Top face */}
                <div
                  className={cn(
                    "h-5 w-full bg-linear-to-r opacity-95 [clip-path:polygon(7%_0,93%_0,100%_100%,0_100%)] sm:h-7",
                    p.from,
                    p.to,
                  )}
                />
                {/* Front face */}
                <div
                  className={cn(
                    "relative w-full overflow-hidden bg-linear-to-b",
                    p.h,
                    p.from,
                    p.to,
                  )}
                >
                  <span className="absolute inset-0 bg-linear-to-b from-transparent via-void/55 to-void" />
                  <span className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-platinum/25 to-transparent" />
                  <span
                    className={cn(
                      "font-display absolute inset-x-0 bottom-2 text-center text-7xl opacity-40 sm:text-9xl",
                      p.text,
                    )}
                  >
                    {p.rank}
                  </span>
                </div>
              </div>
            );
          })}
        </Reveal>
        <div
          aria-hidden
          className="mx-auto h-px max-w-[960px] bg-linear-to-r from-transparent via-silver/50 to-transparent"
        />

        {/* Table — hidden until the board has rows, so the standings never open on a clipped header. */}
        <div className="glass mt-14 rounded-[4px]">
          {rows.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <p className="font-display text-metal text-4xl sm:text-6xl">
                The arena awaits its champions
              </p>
              <p className="mt-3 text-silver">Results will be announced after the event.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-silver/20">
                    {cols.map((c) => (
                      <th
                        key={c}
                        scope="col"
                        className="hud px-5 py-4 font-normal whitespace-nowrap text-silver"
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {isHack
                    ? (rows as HackathonRow[]).map((r, i) => (
                        <tr key={r.team} className="border-b border-silver/10 last:border-0">
                          <td className="font-display px-5 py-4 text-2xl text-electric-soft">
                            {i + 1}
                          </td>
                          <td className="px-5 py-4 text-platinum">{r.team}</td>
                          <td className="px-5 py-4 text-silver">{r.project}</td>
                          <td className="px-5 py-4 text-silver tabular-nums">
                            {r.rounds.join(" · ")}
                          </td>
                          <td className="px-5 py-4 text-platinum tabular-nums">{r.total}</td>
                        </tr>
                      ))
                    : (rows as GamingRow[]).map((r, i) => (
                        <tr key={r.team} className="border-b border-silver/10 last:border-0">
                          <td className="font-display px-5 py-4 text-2xl text-crimson">{i + 1}</td>
                          <td className="px-5 py-4 text-platinum">{r.team}</td>
                          <td className="px-5 py-4 text-silver tabular-nums">{r.matches}</td>
                          <td className="px-5 py-4 text-silver tabular-nums">{r.eliminations}</td>
                          <td className="px-5 py-4 text-platinum tabular-nums">{r.points}</td>
                        </tr>
                      ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Schedule ---------------- */
export function Schedule({ heading = true }: { heading?: boolean }) {
  const [day, setDay] = useState<1 | 2>(1);
  const data = SCHEDULE.find((d) => d.day === day) ?? SCHEDULE[0]!;
  const red = day === 1;
  return (
    <section id="schedule" className="relative scroll-mt-24 px-5 py-24 sm:px-10 lg:py-32">
      <div className="mx-auto grid max-w-[1300px] gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          {heading && (
            <h2 className="font-display text-7xl sm:text-8xl xl:text-9xl">
              <Line>Two days.</Line>
              <Line i={1} className="text-metal">
                One timeline.
              </Line>
            </h2>
          )}
          <div role="tablist" aria-label="Festival day" className="mt-10 grid grid-cols-2 gap-3">
            {SCHEDULE.map((d) => (
              <button
                key={d.day}
                role="tab"
                type="button"
                aria-selected={day === d.day}
                onClick={() => setDay(d.day)}
                className={cn(
                  "notch-sm border p-5 text-left transition-all duration-300",
                  day === d.day
                    ? d.day === 1
                      ? "border-crimson bg-crimson/15"
                      : "border-electric-soft bg-electric/20"
                    : "border-silver/20 hover:border-silver/50",
                )}
              >
                <span className={cn("hud", d.day === 1 ? "text-crimson" : "text-electric-soft")}>
                  Day 0{d.day}
                </span>
                <span className="font-display mt-2 block text-2xl text-platinum sm:text-4xl">
                  {d.title}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-6 text-sm text-silver">
            Dates and timings: <span className="text-platinum">Announcing Soon</span>.
          </p>
        </Reveal>
        <Reveal key={day} className="relative lg:col-span-7">
          <span
            aria-hidden
            className={cn(
              "rv-wipe absolute top-2 bottom-2 left-[7px] w-px",
              red
                ? "bg-linear-to-b from-crimson via-crimson/40 to-transparent shadow-[0_0_12px_var(--crimson)]"
                : "bg-linear-to-b from-electric-soft via-electric/40 to-transparent shadow-[0_0_12px_var(--electric)]",
            )}
          />
          <ol>
            {data.items.map((it, i) => (
              <li
                key={it}
                className="rv-rise relative grid grid-cols-[auto_minmax(0,1fr)] gap-6 pb-10 last:pb-0"
                style={{ "--i": i * 2 } as CSSProperties}
              >
                <span
                  className={cn(
                    "mt-2 h-[15px] w-[15px] rotate-45 border bg-void",
                    red ? "border-crimson" : "border-electric-soft",
                  )}
                />
                <div className="border-b border-silver/15 pb-8">
                  <p className="hud text-silver">Time · Announcing Soon</p>
                  <p className="font-display mt-2 text-4xl text-platinum sm:text-5xl">{it}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- Partners ---------------- */
const inquirySchema = z.object({
  name: z.string().trim().min(2, "Your name is required").max(60),
  organisation: z.string().trim().min(2, "Organisation is required").max(100),
  email: z.string().trim().email("Enter a valid email address").max(120),
  message: z.string().trim().min(10, "Tell us a little more (10+ characters)").max(1000),
});

export function PartnerInquiry({ children }: { children: ReactNode }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const res = inquirySchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!res.success) return setErrors(fieldErrors(res.error));
    setErrors({});
    setChecked(true);
  };
  return (
    <Dialog
      onOpenChange={() => {
        setChecked(false);
        setErrors({});
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="glass max-h-[92svh] overflow-y-auto rounded-[5px] border-silver/25 p-6 sm:p-8">
        <DialogTitle className="font-display text-5xl text-platinum">Become a partner</DialogTitle>
        {checked ? (
          <div role="status" className="py-4">
            <p className="hud text-crimson">Inquiry not sent</p>
            <DialogDescription className="mt-3 text-base text-silver">
              Your details look good, but partner inquiries are not connected yet, so nothing was
              sent or stored. This form will go live once SPIDO's partner desk is set up.
            </DialogDescription>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-4">
            <DialogDescription className="text-silver">
              Tell us about your organisation and how you would like to be part of SPIDO.
            </DialogDescription>
            <Field label="Your name" name="name" autoComplete="name" error={errors["name"]} />
            <Field
              label="Organisation"
              name="organisation"
              autoComplete="organization"
              error={errors["organisation"]}
            />
            <Field
              label="Work email"
              name="email"
              type="email"
              autoComplete="email"
              error={errors["email"]}
            />
            <Field label="Message" name="message" multiline error={errors["message"]} />
            <Button3D type="submit" className="mt-2">
              Review inquiry
            </Button3D>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function Partners({ heading = true }: { heading?: boolean }) {
  return (
    <section
      id="partners"
      className="relative scroll-mt-24 overflow-hidden px-5 py-24 sm:px-10 lg:py-32"
    >
      <Reveal className="mx-auto max-w-[1500px]">
        {heading && (
          <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="font-display text-7xl sm:text-8xl xl:text-9xl">
              <Line>Powered by</Line>
              <Line i={1} className="text-metal">
                allies
              </Line>
            </h2>
            <p className="rv-rise max-w-sm text-sm text-muted-foreground">
              Proposed partners. Names are shown as text until each partnership and its official
              logo are approved.
            </p>
          </div>
        )}
        <div className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-12">
          {PARTNERS.map((p, i) => {
            const blue = p.universe === "innovation";
            const primary = i < 2;
            return (
              <div
                key={p.name}
                className={cn(
                  "rv-rise relative",
                  primary
                    ? "lg:col-span-6"
                    : i === 2
                      ? "lg:col-span-5 lg:col-start-2"
                      : "lg:col-span-5",
                )}
                style={{ "--i": i * 2 } as CSSProperties}
              >
                {/* Illuminated display: glass pane on a lit metal plinth */}
                <div
                  className={cn(
                    "glass relative grid place-items-center overflow-hidden rounded-[4px]",
                    primary ? "h-56 sm:h-72" : "h-44 sm:h-52",
                  )}
                >
                  <span
                    className={cn(
                      "absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t to-transparent",
                      blue ? "from-electric/45" : "from-crimson/40",
                    )}
                  />
                  <span className="absolute -top-1/2 -left-1/4 h-[200%] w-1/3 rotate-[20deg] bg-linear-to-r from-transparent via-platinum/10 to-transparent" />
                  <p
                    className={cn(
                      "font-display text-metal relative px-4 text-center italic",
                      primary ? "text-6xl sm:text-8xl" : "text-5xl sm:text-7xl",
                    )}
                  >
                    {p.name}
                  </p>
                </div>
                <div
                  className={cn(
                    "mx-auto h-3 w-[92%] bg-linear-to-b from-silver to-obsidian [clip-path:polygon(0_0,100%_0,97%_100%,3%_100%)]",
                  )}
                />
                <div
                  className={cn(
                    "mx-auto h-8 w-[70%] blur-xl",
                    blue ? "bg-electric/50" : "bg-crimson/50",
                  )}
                />
                <div className="hud -mt-2 flex justify-between gap-4 text-silver">
                  <span className={blue ? "text-electric-soft" : "text-crimson"}>{p.focus}</span>
                  <span className="text-right">Proposed · subject to approval</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="rv-rise mt-16 flex flex-col items-start gap-5 border-t border-silver/15 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-4xl text-platinum sm:text-5xl">
            Put your brand in the multiverse.
          </p>
          <PartnerInquiry>
            <Button3D variant="steel" size="lg">
              Become a Partner
            </Button3D>
          </PartnerInquiry>
        </div>
      </Reveal>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq() {
  return (
    <section id="faq" className="relative scroll-mt-24 px-5 py-24 sm:px-10">
      <Reveal className="mx-auto grid max-w-[1300px] gap-10 lg:grid-cols-12">
        <h2 className="font-display text-7xl sm:text-8xl lg:col-span-4">
          <Line>Know</Line>
          <Line i={1} className="text-crimson">
            before
          </Line>
          <Line i={2}>you drop.</Line>
        </h2>
        <Accordion type="single" collapsible className="rv-rise lg:col-span-8">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`q${i}`} className="border-silver/15">
              <AccordionTrigger className="font-display gap-6 py-6 text-left text-2xl text-platinum hover:text-crimson hover:no-underline sm:text-4xl">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="max-w-2xl pb-6 text-base text-silver">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </section>
  );
}

/* ---------------- Scene 06 — Final registration ---------------- */
export function FinalCta() {
  const ref = useGsap<HTMLElement>(({ gsap, reduced }, root) => {
    const strands = root.querySelectorAll("[data-strand]");
    if (reduced) return;
    gsap.fromTo(
      strands,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: "none",
        stagger: 0.02,
        scrollTrigger: { trigger: root, start: "top 85%", end: "center 55%", scrub: 0.5 },
      },
    );
    gsap.fromTo(
      root.querySelector("[data-emblem]"),
      { scale: 0.4, rotation: -90, autoAlpha: 0 },
      {
        scale: 1,
        rotation: 0,
        autoAlpha: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top 70%", end: "center 55%", scrub: 0.5 },
      },
    );
  });
  return (
    <section ref={ref} className="relative overflow-hidden px-5 py-28 sm:px-10 lg:py-40">
      <Web
        variant="full"
        seed={29}
        spokes={18}
        rings={10}
        className="absolute top-1/2 left-1/2 h-[150vmax] w-[150vmax] max-w-none -translate-1/2 opacity-30"
      />
      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 h-[60vmin] w-[60vmin] -translate-1/2 rounded-full bg-crimson/20 blur-[140px]"
      />
      <Reveal className="relative mx-auto max-w-[1300px] text-center">
        <div className="flex justify-center">
          <SceneTag n="06" label="Final Registration" />
        </div>
        <div data-emblem className="mx-auto mt-8 h-20 w-20">
          <SpiderEmblem className="h-full w-full" />
        </div>
        <h2 className="font-display mt-8 text-[17vw] sm:text-9xl xl:text-[12rem]">
          <Line>Four experiences.</Line>
          <Line i={1} className="text-crimson">
            One multiverse.
          </Line>
        </h2>
        <ul className="mt-12 grid gap-px border border-silver/15 bg-silver/15 text-left sm:grid-cols-2 lg:grid-cols-4">
          {EVENTS.map((e, i) => (
            <li key={e.slug} className="rv-rise" style={{ "--i": i } as CSSProperties}>
              <Link
                to="/register"
                search={{ event: e.slug }}
                className="group flex h-full flex-col gap-6 bg-void/90 p-6 backdrop-blur-sm transition-colors hover:bg-obsidian"
              >
                <span
                  className={cn(
                    "hud",
                    e.universe === "gaming" ? "text-crimson" : "text-electric-soft",
                  )}
                >
                  Day 0{e.day}
                </span>
                <span className="font-display text-4xl text-platinum">{e.shortName}</span>
                <span className="hud mt-auto text-silver transition-colors group-hover:text-platinum">
                  {e.kind === "team" ? "Register squad →" : "Register interest →"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <Button3D asChild size="lg" className="rv-rise mt-12">
          <Link to="/register">Register Now</Link>
        </Button3D>
      </Reveal>
    </section>
  );
}
