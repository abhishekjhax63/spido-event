import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { Button3D } from "./Button3D";
import { CursorRevealHero } from "./Cinematic";
import { Dust } from "./Dust";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";
import { useGsap } from "@/lib/motion";

/** Supporting facts for the compact bottom-left composition. */
const FACTS = [
  "Two days. Four experiences.",
  "Amity University Patna",
  "Gaming • Hackathon • AI Masterclass",
] as const;

/** Oversized SPIDO lockup: large, condensed, clamp-sized and never clipped by the nav. */
function Wordmark() {
  return (
    <div data-type className="pointer-events-none absolute inset-x-0 top-[55%] -translate-y-1/2 text-center">
      <h1 className="font-display text-[clamp(3.75rem,min(35vw,50vh),28rem)] leading-[0.78] tracking-[-0.015em] text-platinum/95 [text-shadow:0_2px_34px_color-mix(in_oklab,var(--void)_75%,transparent)]">
        <span className="block overflow-hidden pb-[0.04em]">
          <span data-letter className="block">
            SPIDO
          </span>
        </span>
      </h1>
      <p className="mt-1 font-mono text-[clamp(0.7rem,1.5vw,1.1rem)] tracking-[0.62em] pl-[0.62em] text-platinum/80">
        <span data-letter className="block">
          EVENT
        </span>
      </p>
    </div>
  );
}

/** Scene 01 — Arrival. A single full-screen frame: monochrome until the cursor reveals colour. */
export function Hero({ play }: { play: boolean }) {
  const ref = useGsap<HTMLElement>(({ gsap, reduced, mobile }, root) => {
    if (reduced) return;
    const q = gsap.utils.selector(root);
    // Cinematic scene change as the hero leaves: the image drifts deeper, the type
    // rises and a strand draws toward the banner below. Native scroll is never hijacked.
    gsap
      .timeline({
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
      })
      .to(q("[data-stage]"), { scale: 1.14, yPercent: mobile ? 3 : 5, ease: "none" }, 0)
      .to(q("[data-type]"), { yPercent: -38, autoAlpha: 0.15, ease: "none" }, 0)
      .to(q("[data-ui]"), { yPercent: 26, autoAlpha: 0, ease: "none" }, 0)
      .fromTo(
        q("[data-strand] line"),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, ease: "none" },
        0,
      );
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!play) {
      gsap.set(q("[data-letter]"), { yPercent: 110 });
      gsap.set(q("[data-stage]"), { autoAlpha: 0 });
      gsap.set(q("[data-ui]"), { autoAlpha: 0 });
      return;
    }
    const tl = gsap
      .timeline()
      .fromTo(q("[data-stage]"), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.4, ease: "power3.out" }, 0)
      .fromTo(
        q("[data-letter]"),
        { yPercent: 110 },
        { yPercent: 0, duration: 1.1, stagger: 0.07, ease: "power4.out" },
        0.25,
      )
      .fromTo(
        q("[data-ui]"),
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
        1,
      );
    return () => {
      tl.kill();
    };
  }, [play, ref]);

  return (
    <section
      ref={ref}
      className="relative flex h-[100svh] min-h-[620px] flex-col overflow-hidden bg-void"
      aria-label="SPIDO Event — Play. Build. Innovate."
    >
      {/* Layers 0 + 1 — full-screen monochrome base with the pointer-revealed colour frame. */}
      <div data-stage className="absolute inset-0 origin-[50%_60%]">
        <CursorRevealHero
          src={MEDIA.heroFull}
          alt="Spider-Man across the multiverse — monochrome until your cursor reveals the colour"
          radius={196}
          activeRadius={232}
          depth={10}
          pos="50% 42%"
          className="absolute inset-0"
          imgClassName="scale-[1.06]"
        />
      </div>

      {/* Layer 2 — readability gradients. Light enough that they never hide the reveal. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-void/85 via-void/25 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_100%_at_50%_20%,transparent_62%,color-mix(in_oklab,var(--void)_62%,transparent)_100%)]"
      />

      {/* Layer 3 — decorative web strands and dust. */}
      <Web className="pointer-events-none absolute top-0 left-0 h-[44vmin] w-[44vmin] origin-top-left opacity-35 motion-safe:animate-[sway_7s_ease-in-out_infinite_alternate]" />
      <Web
        seed={19}
        className="pointer-events-none absolute top-0 right-0 h-[30vmin] w-[30vmin] -scale-x-100 opacity-20"
      />
      <Dust />

      {/* Layer 4 — the SPIDO EVENT lockup. */}
      <Wordmark />

      {/* A single strand that draws itself toward the section below as you scroll. */}
      <svg
        data-strand
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line
          x1="50"
          y1="72"
          x2="50"
          y2="100"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          stroke="var(--silver)"
          strokeWidth="0.08"
        />
      </svg>

      {/* Layer 5 — event information and CTAs, compact, bottom-left, clear of the face. */}
      <div
        data-ui
        className="relative z-10 mx-auto mt-auto flex w-full max-w-[1320px] flex-col gap-5 px-5 pb-8 sm:px-10 sm:pb-12"
      >
        <p className="font-display text-[11vw] leading-[0.9] text-platinum [text-shadow:0_2px_22px_color-mix(in_oklab,var(--void)_85%,transparent)] sm:text-5xl lg:text-6xl">
          Play. Build. <span className="text-crimson">Innovate.</span>
        </p>
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-silver [text-shadow:0_1px_10px_color-mix(in_oklab,var(--void)_85%,transparent)]">
          {FACTS.map((f, i) => (
            <li key={f} className="flex items-center gap-4">
              {i > 0 && <span aria-hidden className="h-1 w-1 rounded-full bg-crimson/70" />}
              {f}
            </li>
          ))}
          <li className="flex items-center gap-4">
            <span aria-hidden className="h-1 w-1 rounded-full bg-crimson/70" />
            <span className="text-crimson">Dates announcing soon.</span>
          </li>
        </ul>
        <div className="flex flex-wrap gap-3">
          <Button3D asChild>
            <Link to="/register">Register Now</Link>
          </Button3D>
          <Button3D asChild variant="steel">
            <Link to="/" hash="experiences">
              Explore Events
            </Link>
          </Button3D>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        data-ui
        aria-hidden
        className="absolute bottom-0 left-1/2 hidden h-16 w-px -translate-x-1/2 overflow-hidden lg:block"
      >
        <span className="block h-full w-full origin-top bg-linear-to-b from-platinum to-crimson motion-safe:animate-[strand-drop_2.2s_ease-in-out_infinite]" />
      </div>
    </section>
  );
}
