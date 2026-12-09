import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Lock } from "lucide-react";
import { Button3D } from "./Button3D";
import { Field } from "./Field";
import { EVENTS, getEvent, type EventSlug } from "@/data/events";
import {
  PLAYERS_PER_TEAM,
  amountDue,
  fieldErrors,
  flowFor,
  formatInr,
  interestSchema,
  playersSchema,
  stepsFor,
  teamSchema,
  type InterestDetails,
  type PlayerDetails,
  type TeamDetails,
} from "@/lib/registration";
import { cn } from "@/lib/utils";

const emptyTeam: TeamDetails = {
  teamName: "",
  captainName: "",
  email: "",
  mobile: "",
  institution: "",
};
const emptyInterest: InterestDetails = { name: "", email: "", mobile: "", institution: "" };
const emptyPlayers = (): PlayerDetails[] =>
  Array.from({ length: PLAYERS_PER_TEAM }, () => ({ name: "", ign: "", uid: "" }));

interface Props {
  event: EventSlug | undefined;
  onEventChange: (slug: EventSlug) => void;
}

/**
 * Registration flow (frontend only). Integration points for later:
 * - submit the validated `team` + `players` (or `interest`) payload from the Review step
 * - create the payment order on the Payment step and open checkout
 */
export function RegisterWizard({ event, onEventChange }: Props) {
  const [step, setStep] = useState(event ? 1 : 0);
  const [team, setTeam] = useState(emptyTeam);
  const [players, setPlayers] = useState(emptyPlayers);
  const [interest, setInterest] = useState(emptyInterest);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const heading = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);

  const ev = event ? getEvent(event) : undefined;
  const flow = event ? flowFor(event) : "team";
  const steps = event ? stepsFor(event) : stepsFor("free-fire");
  const blue = ev?.universe === "innovation";
  const tone = blue ? "electric" : "crimson";
  const current = steps[step] ?? steps[0];

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [step]);

  const go = (n: number) => {
    setErrors({});
    setStep(Math.max(0, Math.min(steps.length - 1, n)));
  };

  const next = () => {
    if (step === 0) {
      if (!event) return setErrors({ event: "Choose an event to continue" });
      return go(1);
    }
    if (flow === "interest") {
      const res = interestSchema.safeParse(interest);
      if (!res.success) return setErrors(fieldErrors(res.error));
      return go(step + 1);
    }
    if (step === 1) {
      const res = teamSchema.safeParse(team);
      if (!res.success) return setErrors(fieldErrors(res.error));
    }
    if (step === 2) {
      const res = playersSchema.safeParse(players);
      if (!res.success) return setErrors(fieldErrors(res.error));
    }
    go(step + 1);
  };

  const pick = (slug: EventSlug) => {
    setErrors({});
    onEventChange(slug);
  };
  const setPlayer = (i: number, key: keyof PlayerDetails, value: string) =>
    setPlayers((ps) => ps.map((p, k) => (k === i ? { ...p, [key]: value } : p)));

  const fee = event ? amountDue(event) : null;
  const isLast = step === steps.length - 1;

  return (
    <div className="glass rounded-[5px] p-5 sm:p-9">
      {/* Progress */}
      <ol aria-label="Registration steps" className="mb-8 flex items-center gap-2">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className="flex min-w-0 flex-1 items-center gap-2 last:flex-none"
          >
            <span
              className={cn(
                "grid h-8 w-8 shrink-0 rotate-45 place-items-center border transition-all duration-500",
                i < step &&
                  (blue ? "border-electric-soft bg-electric" : "border-crimson bg-crimson"),
                i === step &&
                  (blue
                    ? "border-electric-soft shadow-[0_0_18px_var(--electric)]"
                    : "border-crimson shadow-[0_0_18px_var(--crimson)]"),
                i > step && "border-silver/30",
              )}
            >
              <span className="hud -rotate-45 tracking-normal text-platinum">
                {i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}
              </span>
            </span>
            <span
              className={cn(
                "hud hidden truncate xl:block",
                i === step ? "text-platinum" : "text-silver/60",
              )}
            >
              {s}
            </span>
            {i < steps.length - 1 && (
              <span className="h-px min-w-3 flex-1 bg-silver/20">
                <span
                  className={cn(
                    "block h-full origin-left transition-transform duration-700",
                    blue ? "bg-electric-soft" : "bg-crimson",
                    i < step ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="hud text-silver">
        Step {step + 1} of {steps.length}
      </p>

      <div key={`${step}-${flow}`} className="step-in">
        <h2
          ref={heading}
          tabIndex={-1}
          className="font-display mt-2 text-5xl text-platinum focus:outline-hidden sm:text-6xl"
        >
          {current}
        </h2>

        {step === 0 && (
          <div className="mt-8">
            <div role="radiogroup" aria-label="Event" className="grid gap-3 sm:grid-cols-2">
              {EVENTS.map((e) => {
                const on = e.slug === event;
                const b = e.universe === "innovation";
                return (
                  <button
                    key={e.slug}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => pick(e.slug)}
                    className={cn(
                      "notch-sm flex min-h-32 flex-col border p-5 text-left transition-all duration-300",
                      on
                        ? b
                          ? "border-electric-soft bg-electric/25"
                          : "border-crimson bg-crimson/20"
                        : "border-silver/20 hover:border-silver/50",
                    )}
                  >
                    <span className={cn("hud", b ? "text-electric-soft" : "text-crimson")}>
                      Day 0{e.day}
                    </span>
                    <span className="font-display mt-2 text-4xl text-platinum">{e.shortName}</span>
                    <span className="mt-auto pt-3 text-sm text-silver">
                      {e.fee
                        ? `${formatInr(e.fee)} per team of ${e.teamSize}`
                        : "Register your interest · fee to be announced"}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors["event"] && (
              <p role="alert" className="mt-3 text-sm text-destructive">
                {errors["event"]}
              </p>
            )}
          </div>
        )}

        {step === 1 && flow === "team" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <Field
              className="sm:col-span-2"
              label="Team name"
              value={team.teamName}
              onChange={(e) => setTeam({ ...team, teamName: e.target.value })}
              error={errors["teamName"]}
            />
            <Field
              label="Captain name"
              autoComplete="name"
              value={team.captainName}
              onChange={(e) => setTeam({ ...team, captainName: e.target.value })}
              error={errors["captainName"]}
            />
            <Field
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={team.mobile}
              onChange={(e) => setTeam({ ...team, mobile: e.target.value })}
              error={errors["mobile"]}
            />
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              value={team.email}
              onChange={(e) => setTeam({ ...team, email: e.target.value })}
              error={errors["email"]}
            />
            <Field
              label="Institution"
              autoComplete="organization"
              value={team.institution}
              onChange={(e) => setTeam({ ...team, institution: e.target.value })}
              error={errors["institution"]}
            />
          </div>
        )}

        {step === 1 && flow === "interest" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <p className="text-sm text-silver sm:col-span-2">
              Fees and eligibility for {ev?.name} are not confirmed yet. This form only records your
              interest.
            </p>
            <Field
              tone="electric"
              label="Full name"
              autoComplete="name"
              value={interest.name}
              onChange={(e) => setInterest({ ...interest, name: e.target.value })}
              error={errors["name"]}
            />
            <Field
              tone="electric"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={interest.mobile}
              onChange={(e) => setInterest({ ...interest, mobile: e.target.value })}
              error={errors["mobile"]}
            />
            <Field
              tone="electric"
              label="Email"
              type="email"
              autoComplete="email"
              value={interest.email}
              onChange={(e) => setInterest({ ...interest, email: e.target.value })}
              error={errors["email"]}
            />
            <Field
              tone="electric"
              label="Institution"
              autoComplete="organization"
              value={interest.institution}
              onChange={(e) => setInterest({ ...interest, institution: e.target.value })}
              error={errors["institution"]}
            />
          </div>
        )}

        {step === 2 && flow === "team" && (
          <div className="mt-8 grid gap-6">
            {players.map((p, i) => (
              <fieldset key={i} className="border-t border-silver/15 pt-5">
                <legend className="hud pr-3 text-crimson">
                  Player 0{i + 1}
                  {i === 0 ? " · Captain" : ""}
                </legend>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field
                    label="Player name"
                    value={p.name}
                    onChange={(e) => setPlayer(i, "name", e.target.value)}
                    error={errors[`${i}.name`]}
                  />
                  <Field
                    label="In-game name"
                    value={p.ign}
                    onChange={(e) => setPlayer(i, "ign", e.target.value)}
                    error={errors[`${i}.ign`]}
                  />
                  <Field
                    label="Game UID"
                    inputMode="numeric"
                    value={p.uid}
                    onChange={(e) => setPlayer(i, "uid", e.target.value)}
                    error={errors[`${i}.uid`]}
                  />
                </div>
              </fieldset>
            ))}
          </div>
        )}

        {current === "Review" && ev && (
          <div className="mt-8 grid gap-6">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row k="Event" v={ev.name} />
              {flow === "team" ? (
                <>
                  <Row k="Team" v={team.teamName} />
                  <Row k="Captain" v={team.captainName} />
                  <Row k="Mobile" v={team.mobile} />
                  <Row k="Email" v={team.email} />
                  <Row k="Institution" v={team.institution} />
                </>
              ) : (
                <>
                  <Row k="Name" v={interest.name} />
                  <Row k="Mobile" v={interest.mobile} />
                  <Row k="Email" v={interest.email} />
                  <Row k="Institution" v={interest.institution} />
                </>
              )}
            </dl>
            {flow === "team" && (
              <>
                <ol className="grid gap-2 border-t border-silver/15 pt-5">
                  {players.map((p, i) => (
                    <li
                      key={i}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-4 text-sm"
                    >
                      <span className="hud text-crimson">P{i + 1}</span>
                      <span className="truncate text-platinum">
                        {p.name} <span className="text-silver">· {p.ign}</span>
                      </span>
                      <span className="text-silver tabular-nums">{p.uid}</span>
                    </li>
                  ))}
                </ol>
                <div className="flex items-end justify-between border-t border-silver/15 pt-5">
                  <div>
                    <p className="hud text-silver">Price summary</p>
                    <p className="mt-1 text-sm text-silver">
                      1 team × {fee ? formatInr(fee) : "—"}
                    </p>
                  </div>
                  <p className="font-display text-metal text-6xl">{fee ? formatInr(fee) : "—"}</p>
                </div>
              </>
            )}
            {flow === "interest" && (
              <div role="status" className="border-l-2 border-electric bg-electric/10 p-5">
                <p className="hud text-electric-soft">Not submitted yet</p>
                <p className="mt-2 text-sm text-silver">
                  Interest registration for {ev.name} opens once fees and eligibility are confirmed.
                  Your details have not been sent or stored.
                </p>
              </div>
            )}
          </div>
        )}

        {current === "Payment" && ev && (
          <div className="mt-8 grid gap-6">
            <div className="metal-edge rounded-[4px] p-6">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p className="hud text-silver">Order</p>
                  <p className="font-display mt-2 text-4xl text-platinum">
                    {ev.shortName} · {team.teamName}
                  </p>
                  <p className="mt-1 text-sm text-silver">
                    Squad of {PLAYERS_PER_TEAM} · offline tournament
                  </p>
                </div>
                <p className="font-display text-metal text-6xl">{fee ? formatInr(fee) : "—"}</p>
              </div>
              <div
                role="status"
                className="mt-6 flex items-start gap-3 border-t border-silver/15 pt-5"
              >
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
                <div>
                  <p className="hud text-crimson">Payment integration pending</p>
                  <p className="mt-2 text-sm text-silver">
                    Online checkout is not connected yet. No payment has been taken and your squad
                    is not registered. Payments will open here soon.
                  </p>
                </div>
              </div>
            </div>
            <Button3D disabled aria-disabled className="w-full" size="lg">
              Pay {fee ? formatInr(fee) : ""} · Unavailable
            </Button3D>
          </div>
        )}
      </div>

      <div className="mt-10 flex items-center justify-between gap-4">
        <Button3D variant="steel" onClick={() => go(step - 1)} disabled={step === 0}>
          Back
        </Button3D>
        {!isLast && (
          <Button3D variant={tone} onClick={next}>
            {steps[step + 1] === "Payment" ? "Continue to payment" : "Continue"}
          </Button3D>
        )}
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0" style={{} as CSSProperties}>
      <dt className="hud text-silver">{k}</dt>
      <dd className="mt-1 truncate text-lg text-platinum">{v || "—"}</dd>
    </div>
  );
}
