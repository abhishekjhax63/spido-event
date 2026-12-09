import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import gsap from "gsap";
import { Button3D } from "./Button3D";
import { Dust } from "./Dust";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";
import { useGsap } from "@/lib/motion";

const TYPE =
  "font-display absolute inset-x-0 top-[max(11svh,calc(34svh-12vw))] flex justify-center text-[33vw] leading-[0.8] sm:top-[max(9svh,calc(26svh-16vw))] lg:text-[30vw]";

/** SPIDO, with the small, letter-spaced EVENT sub-mark on the front layer so it reads over the figure. */
function Wordmark({ sub }: { sub?: boolean }) {
  return (
    <span className="flex flex-col items-center">
      <span className="flex">
        {"SPIDO".split("").map((c, i) => (
          <span key={i} className="overflow-hidden pb-[0.04em]">
            <span data-letter className="block">
              {c}
            </span>
          </span>
        ))}
      </span>
      {sub && (
        <span className="mt-[0.015em] overflow-hidden pb-[0.02em]">
          <span
            data-letter
            className="block font-mono text-[0.1em] font-normal tracking-[0.6em] pl-[0.6em] text-platinum"
            style={{ WebkitTextStrokeWidth: 0 }}
          >
            EVENT
          </span>
        </span>
      )}
    </span>
  );
}

/** Scene 01 — Arrival. The hero drops in on a strand, lands, then web-shoots out of frame as you scroll. */
export function Hero({ play }: { play: boolean }) {
  const ref = useGsap<HTMLElement>(({ gsap, reduced, mobile }, root) => {
    if (reduced) return;
    const q = gsap.utils.selector(root);
    gsap
      .timeline({
        scrollTrigger: { trigger: root, start: "top top", end: "+=120%", pin: true, scrub: 0.5 },
      })
      .to(q("[data-city]"), { scale: 1.28, ease: "none", duration: 1 }, 0)
      .to(q("[data-ui]"), { autoAlpha: 0, y: -40, duration: 0.2 }, 0.02)
      .fromTo(
        q("[data-shot] line"),
        { strokeDashoffset: 1 },
        { strokeDashoffset: 0, duration: 0.18, ease: "power2.in" },
        0.12,
      )
      .to(q("[data-type]"), { scale: 1.3, yPercent: -6, duration: 0.7, ease: "none" }, 0.1)
      .to(
        q("[data-fly]"),
        {
          x: mobile ? "70vw" : "52vw",
          y: "-95svh",
          rotation: 24,
          scale: 0.72,
          filter: "blur(4px)",
          duration: 0.42,
          ease: "power2.in",
        },
        0.3,
      )
      .to(q("[data-shot]"), { autoAlpha: 0, duration: 0.1 }, 0.7)
      .to(q("[data-type]"), { autoAlpha: 0, duration: 0.25 }, 0.72)
      .to(q("[data-redwash]"), { opacity: 1, duration: 0.4 }, 0.6);
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!play) {
      gsap.set(q("[data-drop]"), { yPercent: -150 });
      gsap.set(q("[data-letter]"), { yPercent: 108 });
      gsap.set(q("[data-in]"), { autoAlpha: 0 });
      return;
    }
    const tl = gsap
      .timeline()
      .fromTo(
        q("[data-letter]"),
        { yPercent: 108 },
        { yPercent: 0, duration: 1.1, stagger: 0.07, ease: "power4.out" },
        0,
      )
      .fromTo(
        q("[data-drop]"),
        { yPercent: -150 },
        { yPercent: 0, duration: 1.1, ease: "power2.in" },
        0.15,
      )
      .fromTo(
        q("[data-turn]"),
        { rotateY: 55, transformPerspective: 900 },
        { rotateY: 0, duration: 1, ease: "power3.out" },
        1.2,
      )
      .to(
        q("[data-turn]"),
        { scaleY: 0.955, duration: 0.12, yoyo: true, repeat: 1, transformOrigin: "50% 100%" },
        1.25,
      )
      .fromTo(
        q("[data-impact]"),
        { scaleX: 0.1, opacity: 0.9 },
        { scaleX: 1, opacity: 0, duration: 0.9, ease: "power2.out" },
        1.25,
      )
      .fromTo(
        q("[data-rope]"),
        { scaleY: 1 },
        { scaleY: 0, duration: 0.45, ease: "power2.in" },
        1.4,
      )
      .fromTo(
        q("[data-in]"),
        { autoAlpha: 0, y: 26 },
        { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09, ease: "power3.out" },
        1.35,
      );
    return () => {
      tl.kill();
    };
  }, [play, ref]);

  return (
    <section
      ref={ref}
      className="relative h-[100svh] min-h-[620px] overflow-hidden bg-void"
      aria-label="SPIDO — Enter the Multiverse"
    >
      {/* Environment */}
      <img
        data-city
        src={MEDIA.city}
        alt=""
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 h-full w-full origin-[50%_60%] object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-void/70 via-transparent to-void" />
      <div
        aria-hidden
        className="absolute -inset-x-[10%] bottom-[8%] h-[45%] bg-[radial-gradient(60%_60%_at_50%_60%,color-mix(in_oklab,var(--silver)_22%,transparent),transparent)] blur-3xl motion-safe:animate-[fog-drift_18s_ease-in-out_infinite_alternate]"
      />
      <div
        data-redwash
        aria-hidden
        className="absolute inset-0 bg-linear-to-tr from-void via-blood/50 to-crimson/30 opacity-0 mix-blend-screen"
      />

      {/* Type behind the character */}
      <h1 data-type className={`${TYPE} text-platinum`}>
        <Wordmark />
      </h1>

      {/* Character */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[14svh] flex justify-center sm:bottom-0">
        <div data-fly className="origin-[70%_20%]">
          <div data-drop className="relative">
            <span
              data-rope
              aria-hidden
              className="absolute bottom-[92%] left-[47%] h-[140svh] w-px origin-top bg-linear-to-b from-transparent via-silver to-platinum"
            />
            <img
              data-turn
              src={MEDIA.hero}
              alt="The SPIDO hero: an armoured figure in a black and crimson suit with glowing white eyes, crouched after landing"
              width={1024}
              height={1536}
              fetchPriority="high"
              className="h-[52svh] w-auto max-w-none drop-shadow-[0_30px_50px_var(--void)] sm:h-[74svh]"
            />
            <span
              data-impact
              aria-hidden
              className="absolute -inset-x-1/4 bottom-[2%] h-6 rounded-[50%] bg-silver/50 opacity-0 blur-xl"
            />
          </div>
        </div>
      </div>

      {/* The same type again, outlined, in front: letters cross over the character. */}
      <div data-type aria-hidden className={`${TYPE} text-outline pointer-events-none`}>
        <Wordmark sub />
      </div>

      {/* Foreground */}
      <Web className="absolute top-0 left-0 h-[46vmin] w-[46vmin] origin-top-left opacity-40 motion-safe:animate-[sway_7s_ease-in-out_infinite_alternate]" />
      <Web
        seed={19}
        className="absolute top-0 right-0 h-[30vmin] w-[30vmin] -scale-x-100 opacity-25"
      />
      <svg
        data-shot
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line
          x1="54"
          y1="52"
          x2="100"
          y2="-2"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1}
          stroke="var(--platinum)"
          strokeWidth="0.16"
        />
      </svg>
      <Dust />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[46%] bg-linear-to-t from-void via-void/80 to-transparent"
      />

      {/* Copy */}
      <div
        data-ui
        className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1500px] flex-col gap-6 px-5 pb-8 sm:px-10 sm:pb-12 lg:flex-row lg:items-end lg:justify-between"
      >
        <div>
          <p data-in className="hud flex items-center gap-3 text-crimson">
            <span className="h-px w-10 bg-crimson" /> Enter the Multiverse
          </p>
          <p
            data-in
            className="font-display mt-3 text-[13vw] text-platinum sm:text-6xl lg:text-7xl"
          >
            Play. Build. <span className="text-crimson">Innovate.</span>
          </p>
          <div data-in className="mt-6 flex flex-wrap gap-4">
            <Button3D asChild size="lg">
              <Link to="/register">Register Now</Link>
            </Button3D>
            <Button3D asChild variant="steel" size="lg">
              <Link to="/" hash="universe">
                Explore Events
              </Link>
            </Button3D>
          </div>
        </div>
        <dl
          data-in
          className="hud grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-silver lg:pb-2 lg:text-right"
        >
          <dt className="text-crimson lg:order-2">01</dt>
          <dd className="text-platinum lg:order-1">Two Days. Four Experiences.</dd>
          <dt className="text-crimson lg:order-4">02</dt>
          <dd className="lg:order-3">Amity University Patna</dd>
          <dt className="text-crimson lg:order-6">03</dt>
          <dd className="lg:order-5">Dates Announcing Soon</dd>
        </dl>
      </div>

      <div
        data-ui
        aria-hidden
        className="absolute bottom-0 left-1/2 hidden h-20 w-px -translate-x-1/2 overflow-hidden lg:block"
      >
        <span className="block h-full w-full origin-top bg-linear-to-b from-platinum to-crimson motion-safe:animate-[strand-drop_2.2s_ease-in-out_infinite]" />
      </div>
    </section>
  );
}
