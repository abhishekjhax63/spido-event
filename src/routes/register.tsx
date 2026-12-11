import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { RegisterWizard } from "@/components/spido/RegisterWizard";
import { PartnerLogoRow } from "@/components/spido/PartnerLogo";
import { Reveal, Line } from "@/components/spido/Reveal";
import { Web } from "@/components/spido/Web";
import { getEvent } from "@/data/events";
import { MEDIA } from "@/data/media";

export const Route = createFileRoute("/register")({
  validateSearch: z.object({ event: z.string().optional() }),
  component: Register,
});

function Register() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const ev = search.event ? getEvent(search.event) : undefined;
  const blue = ev?.universe === "innovation";
  return (
    <section className="relative min-h-screen overflow-hidden px-4 pt-32 pb-24 sm:px-10 sm:pt-44">
      <img
        src={blue ? MEDIA.lab : MEDIA.arena}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover opacity-30 transition-opacity duration-700"
      />
      <div className="absolute inset-0 bg-linear-to-b from-void/70 via-void/60 to-void" />
      <Web className="absolute top-0 left-0 h-[50vmin] w-[50vmin] opacity-25" />
      <div className="relative mx-auto grid max-w-[1320px] gap-10 lg:grid-cols-12">
        <Reveal className="lg:sticky lg:top-40 lg:col-span-5 lg:self-start">
          <p
            className={`hud rv-rise flex items-center gap-3 ${blue ? "text-electric-soft" : "text-crimson"}`}
          >
            <span className="h-px w-10 bg-current" /> Registration
          </p>
          <h1 className="font-display display-2 mt-5">
            <Line>Claim your</Line>
            <Line i={1} className={blue ? "text-electric-soft" : "text-crimson"}>
              place
            </Line>
          </h1>
          <p className="rv-rise mt-6 max-w-sm text-silver">
            Gaming squads register four players at ₹599 per team. Hackathon and AI Masterclass are
            collecting interest until fees and eligibility are confirmed.
          </p>
          {ev?.partner && (
            <div className="rv-rise mt-8 border-t border-silver/15 pt-6">
              <p className="hud text-silver">{ev.partner.role}</p>
              <div className="mt-3">
                <PartnerLogoRow
                  marks={ev.partner.marks}
                  tone={blue ? "electric" : "crimson"}
                  size="sm"
                />
              </div>
            </div>
          )}
        </Reveal>
        <div className="lg:col-span-7">
          <RegisterWizard
            key={ev?.kind ?? "none"}
            event={ev?.slug}
            onEventChange={(slug) =>
              void navigate({ to: ".", search: { event: slug }, replace: true, resetScroll: false })
            }
          />
        </div>
      </div>
    </section>
  );
}
