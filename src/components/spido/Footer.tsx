import { Link } from "@tanstack/react-router";
import { SpiderArmorEmblem, Wordmark } from "./Logo";
import { Button3D } from "./Button3D";
import { PartnerLogo } from "./PartnerLogo";
import { Reveal, Line } from "./Reveal";
import { Web } from "./Web";
import { EVENTS, PARTNERS } from "@/data/events";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-silver/10 bg-void">
      <Reveal className="relative mx-auto flex max-w-[1320px] flex-col items-center px-6 pt-28 pb-16 text-center">
        <Web
          variant="full"
          draw
          seed={3}
          className="absolute top-10 left-1/2 h-[720px] w-[720px] max-w-none -translate-x-1/2 opacity-30"
        />
        <div className="pointer-events-none absolute top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-crimson/20 blur-[110px]" />
        <SpiderArmorEmblem
          interactive
          title="SPIDO EVENT"
          className="rv-rise relative h-44 w-44 drop-shadow-[0_20px_40px_var(--void)] sm:h-56 sm:w-56"
        />
        <h2 className="font-display display-3 relative mt-10">
          <Line>Your next move</Line>
          <Line i={1} className="text-metal">
            changes everything.
          </Line>
        </h2>
        <Button3D asChild size="lg" className="rv-rise relative mt-10">
          <Link to="/register">Enter the Multiverse</Link>
        </Button3D>
      </Reveal>

      <div className="relative mx-auto grid max-w-[1320px] gap-10 border-t border-silver/10 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Wordmark className="text-4xl" />
          <p className="mt-4 max-w-[26ch] text-sm text-muted-foreground">
            The Multiverse of Innovation. Two days, four experiences, at Amity University Patna.
          </p>
        </div>
        <FooterCol title="Events">
          {EVENTS.map((e) => (
            <Link
              key={e.slug}
              to="/events/$slug"
              params={{ slug: e.slug }}
              className="hover:text-platinum"
            >
              {e.shortName}
            </Link>
          ))}
        </FooterCol>
        <FooterCol title="Festival">
          <Link to="/schedule" className="hover:text-platinum">
            Schedule
          </Link>
          <Link to="/leaderboard" className="hover:text-platinum">
            Hall of Champions
          </Link>
          <Link to="/partners" className="hover:text-platinum">
            Partners
          </Link>
          <Link to="/register" className="hover:text-platinum">
            Register
          </Link>
        </FooterCol>
        <FooterCol title="Proposed partners">
          <ul className="flex flex-wrap gap-3">
            {PARTNERS.map((p, i) => (
              <li key={p.name}>
                <PartnerLogo
                  mark={p.mark}
                  tone={p.universe === "innovation" ? "electric" : "crimson"}
                  size="sm"
                  delay={i}
                />
              </li>
            ))}
          </ul>
          <span className="text-xs text-muted-foreground/70">
            All partnerships subject to approval.
          </span>
        </FooterCol>
      </div>
      <div className="relative mx-auto flex max-w-[1320px] flex-col gap-3 border-t border-silver/10 px-6 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>SPIDO · Amity University Patna · Dates announcing soon</span>
        <span className="flex gap-5">
          <Link to="/policies" hash="terms" className="hover:text-platinum">
            Terms
          </Link>
          <Link to="/policies" hash="privacy" className="hover:text-platinum">
            Privacy
          </Link>
          <Link to="/policies" hash="refunds" className="hover:text-platinum">
            Refunds
          </Link>
        </span>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="hud text-crimson">{title}</p>
      <div className="mt-4 flex flex-col gap-2 text-sm text-silver">{children}</div>
    </div>
  );
}
