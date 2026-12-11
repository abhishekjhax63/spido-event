import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SpiderArmorEmblem } from "./Logo";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";

// Module flag: the intro plays once per page load, not again on in-app navigation.
let played = false;
export const introAlreadyPlayed = () => played;

/**
 * Cinematic intro. Six phases, roughly 2.5–3.5s before the asset hold:
 *
 *  01 The Awakening        darkness, an electric-blue light band, a partial reveal, a push-in
 *  02 Armor Assembly       rim → bezel → crimson face → mask → blades → lenses → web
 *  03 Spider Activation    lenses ignite, the web draws itself, blue pulse circles the rim
 *  04 Cinematic Impact     a controlled push-in, a circular ripple, strands reach the edges
 *  05 SPIDO EVENT Reveal   metallic lockup, refined tracking, a real light sweep
 *  06 Homepage Hand-off    the emblem travels to the navbar mark and the page is wiped in
 *
 * The assembly works on the emblem's real layers — it is never one flat image spun around.
 * Skippable at any point, and reduced motion cuts straight to the site.
 */
export function Loader({ onDone }: { onDone: () => void }) {
  const [gone, setGone] = useState(played);
  const [pct, setPct] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const done = useRef(false);

  /** Sheds the overlay without the cinematic hand-off. Used by Skip, Escape and Enter. */
  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    played = true;
    tl.current?.kill();
    document.body.style.overflow = "";
    onDone();
    const el = root.current;
    if (!el) return setGone(true);
    gsap.to(el, {
      autoAlpha: 0,
      duration: 0.45,
      ease: "power2.out",
      onComplete: () => setGone(true),
    });
  }, [onDone]);

  useEffect(() => {
    if (played) {
      onDone();
      return;
    }
    const el = root.current;
    if (!el) return;
    document.body.style.overflow = "hidden";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Real progress: the hero's above-the-fold art.
    const urls = [MEDIA.hero, MEDIA.city];
    let loaded = 0;
    let assetsReady = false;
    const progress = { shown: 0 };
    const bump = () => {
      loaded += 1;
      if (loaded >= urls.length) assetsReady = true;
    };
    urls.forEach((u) => {
      const img = new Image();
      img.onload = bump;
      img.onerror = bump;
      img.src = u;
    });
    const safety = window.setTimeout(() => (assetsReady = true), 7000);

    if (reduced) {
      const iv = window.setInterval(() => {
        setPct(Math.round((loaded / urls.length) * 100));
        if (assetsReady) {
          window.clearInterval(iv);
          finish();
        }
      }, 120);
      return () => {
        window.clearInterval(iv);
        window.clearTimeout(safety);
      };
    }

    const q = gsap.utils.selector(el);
    const stage = q("[data-stage]");
    const emblem = q("[data-emblem]");
    const mark = q("[data-mark]");
    const laser = q("[data-laser]");
    const glow = q("[data-glow]");
    const flare = q("[data-flare]");
    const ripple = q("[data-ripple]");
    const rim = q('[data-armor="rim"]');
    const bezel = q('[data-armor="bezel"]');
    const face = q('[data-armor="face"]');
    const plateWeb = q('[data-armor="web"]');
    const strands = q("[data-strand]");
    const legsR = q('[data-legs="r"] [data-leg]');
    const legsL = q('[data-legs="l"] [data-leg]');
    const mask = q('[data-armor="mask"]');
    const eyes = q('[data-armor="eyes"]');
    const lensGlow = q(".spido-emblem__eye-glow");
    const pulses = q("[data-pulse]");
    const sheen = q("[data-sheen]");
    const letters = q("[data-letter]");
    const shot = q("[data-shot]");
    const t = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.current = t;

    /* ---- Rest state: every layer parked away from its final position. ---- */
    gsap.set(stage, { scale: 1.07, transformPerspective: 1200, transformOrigin: "50% 50%" });
    gsap.set(emblem, {
      scale: 0.74,
      rotateX: 15,
      rotateY: -24,
      transformPerspective: 1100,
      transformOrigin: "50% 52%",
    });
    gsap.set(rim, { scale: 0.5, rotation: -30, opacity: 0, svgOrigin: "100 100" });
    gsap.set(bezel, { scale: 0.68, rotation: 22, opacity: 0, svgOrigin: "100 100" });
    gsap.set(face, { scale: 0.78, rotation: -16, opacity: 0, svgOrigin: "100 100" });
    gsap.set(plateWeb, { opacity: 0 });
    gsap.set(strands, { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(legsR, {
      x: 150,
      y: -46,
      rotation: 76,
      scale: 0.26,
      opacity: 0,
      svgOrigin: "100 100",
    });
    gsap.set(legsL, {
      x: -150,
      y: -46,
      rotation: -76,
      scale: 0.26,
      opacity: 0,
      svgOrigin: "100 100",
    });
    gsap.set(mask, { scale: 0, opacity: 0, svgOrigin: "100 100" });
    gsap.set(eyes, { opacity: 0 });
    gsap.set(lensGlow, { opacity: 0 });
    gsap.set(pulses, { opacity: 1, strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(sheen, { opacity: 0, x: 0 });
    gsap.set(glow, { opacity: 0, scale: 0.55 });
    gsap.set(flare, { opacity: 0, scale: 0.5 });
    gsap.set(ripple, { opacity: 0, scale: 0.25 });
    gsap.set(letters, { yPercent: 116, opacity: 0 });
    gsap.set(shot, { scale: 0.02, opacity: 0 });

    t
      /* -- 01 The Awakening ------------------------------------------- */
      .fromTo(laser, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.5, ease: "power4.inOut" }, 0)
      .to(laser, { opacity: 0, scaleY: 9, duration: 0.26, ease: "power2.in" }, 0.44)
      .to(glow, { opacity: 1, scale: 1, duration: 1.0, ease: "power2.out" }, 0.05)
      .to(stage, { scale: 1, duration: 1.7, ease: "power2.out" }, 0)
      .to(emblem, { opacity: 1, duration: 0.3 }, 0.18)

      /* -- 02 Armor Assembly — rim, bezel, face, mask, blades, lenses -- */
      .to(rim, { scale: 1, rotation: 0, opacity: 1, duration: 0.55, ease: "back.out(1.5)" }, 0.45)
      .to(bezel, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: "back.out(1.6)" }, 0.62)
      .to(face, { scale: 1, rotation: 0, opacity: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.78)
      .to(mask, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }, 0.96)
      .to(
        emblem,
        { scale: 1, rotateX: 0, rotateY: 0, duration: 1.05, ease: "power3.inOut" },
        0.5,
      )
      .to(
        legsR,
        { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.6, stagger: 0.05, ease: "back.out(1.6)" },
        1.12,
      )
      .to(
        legsL,
        { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.6, stagger: 0.05, ease: "back.out(1.6)" },
        1.2,
      )
      .to(eyes, { opacity: 1, duration: 0.3, ease: "power2.out" }, 1.58)
      .to(plateWeb, { opacity: 1, duration: 0.4 }, 1.5)
      .to(strands, { strokeDashoffset: 0, duration: 1.05, stagger: 0.014, ease: "power2.inOut" }, 1.55)

      /* -- 03 Spider Activation -------------------------------------- */
      .to(lensGlow, { opacity: 0.72, duration: 0.4, ease: "power2.out" }, 1.95)
      .to(pulses, { strokeDashoffset: 0, duration: 0.5, stagger: 0.018, ease: "power2.in" }, 2.0)
      .fromTo(
        flare,
        { opacity: 0, scale: 0.5 },
        { opacity: 0.85, scale: 1.55, duration: 0.38, yoyo: true, repeat: 1, ease: "power2.inOut" },
        2.12,
      )

      /* -- 04 Cinematic Impact --------------------------------------- */
      .fromTo(
        ripple,
        { opacity: 0.9, scale: 0.25 },
        { opacity: 0, scale: 3.6, duration: 0.95, ease: "power3.out" },
        2.24,
      )
      .to(shot, { scale: 1, opacity: 0.5, duration: 0.5, ease: "power2.out" }, 2.24)
      .to(shot, { opacity: 0, duration: 0.45 }, 2.74)

      /* -- 05 SPIDO EVENT Reveal ------------------------------------- */
      .to(letters, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06 }, 2.24)
      .fromTo(sheen, { opacity: 1, x: 0 }, { x: 300, duration: 0.95, ease: "power2.inOut" }, 2.5)
      .to(sheen, { opacity: 0, duration: 0.25 }, 3.35)

      /* Hold here until the hero art has actually loaded. */
      .addPause("hold", () => {
        const wait = () => (assetsReady ? t.play() : window.setTimeout(wait, 80));
        wait();
      })

      /* -- 06 Homepage Hand-off -------------------------------------- */
      .call(beginHandoff, undefined, "hold+=0.25");

    /**
     * The overlay bows out by merging its emblem into the navbar mark, then wiping the
     * page in through a circular web mask anchored on that same point. Runs on its own
     * timeline because the main one is retired here.
     */
    function beginHandoff() {
      if (done.current) return;
      done.current = true;
      played = true;
      document.body.style.overflow = "";
      onDone();

      const from = mark[0]?.getBoundingClientRect();
      const target = document.querySelector<HTMLElement>(".site-nav .spido-emblem");
      const to = target?.getBoundingClientRect();

      const out = gsap.timeline({ onComplete: () => setGone(true) });
      gsap.set(el, { clipPath: "circle(150% at 50% 50%)" });

      let cx = window.innerWidth / 2;
      let cy = 40;
      if (from && to && to.width > 0 && from.width > 0) {
        cx = to.left + to.width / 2;
        cy = to.top + to.height / 2;
        out.to(
          mark,
          {
            x: cx - (from.left + from.width / 2),
            y: cy - (from.top + from.height / 2),
            scale: to.width / from.width,
            duration: 0.62,
            ease: "power3.inOut",
          },
          0,
        );
      }
      out.to(
        el,
        { clipPath: `circle(0% at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`, duration: 0.8, ease: "power3.inOut" },
        0.3,
      );
    }

    const tick = () => {
      const target = Math.min(loaded / urls.length, t.progress() / 0.72) * 100;
      progress.shown += (Math.min(100, target) - progress.shown) * 0.2;
      setPct(Math.round(assetsReady && t.progress() > 0.72 ? 100 : progress.shown));
    };
    gsap.ticker.add(tick);
    const key = (e: KeyboardEvent) => (e.key === "Escape" || e.key === "Enter") && finish();
    window.addEventListener("keydown", key);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("keydown", key);
      window.clearTimeout(safety);
      t.kill();
      document.body.style.overflow = "";
    };
  }, [finish, onDone]);

  if (gone) return null;
  return (
    <div
      ref={root}
      className="spido-intro fixed inset-0 z-[100] overflow-hidden bg-void"
      role="status"
      aria-label="Loading SPIDO"
    >
      <div data-stage className="absolute inset-0 grid place-items-center">
        <div data-web-ambient className="absolute inset-0">
          <Web
            variant="full"
            seed={11}
            spokes={16}
            rings={9}
            className="h-full w-full opacity-30"
          />
        </div>
        <div
          data-glow
          className="absolute h-[74vmin] w-[74vmin] rounded-full bg-electric/25 opacity-0 blur-[90px]"
        />
        <div
          data-laser
          className="absolute top-1/2 left-0 h-px w-full origin-left bg-electric-soft opacity-0 shadow-[0_0_24px_4px_var(--electric)]"
        />
        <div className="font-display pointer-events-none absolute flex select-none flex-col items-center text-[34vw] leading-none text-platinum/10 sm:text-[26vw]">
          <span className="flex">
            {"SPIDO".split("").map((c, i) => (
              <span key={i} className="overflow-hidden">
                <span data-letter className="block">
                  {c}
                </span>
              </span>
            ))}
          </span>
          <span className="mt-[0.04em] overflow-hidden">
            <span
              data-letter
              className="block font-mono text-[0.1em] font-normal tracking-[0.6em] pl-[0.6em]"
            >
              EVENT
            </span>
          </span>
        </div>
        <div
          data-flare
          className="absolute h-72 w-72 rounded-full bg-crimson/40 opacity-0 blur-[70px]"
        />
        <div
          data-ripple
          className="absolute h-[52vmin] w-[52vmin] rounded-full border-2 border-electric-soft/70 opacity-0"
        />
        <div data-emblem className="relative">
          <div data-mark>
            <SpiderArmorEmblem className="h-52 w-[10.4rem] drop-shadow-[0_30px_45px_var(--void)] sm:h-72 sm:w-[14.4rem]" />
          </div>
        </div>
      </div>
      <div data-shot className="pointer-events-none absolute inset-0 opacity-0">
        <Web
          variant="full"
          seed={5}
          spokes={18}
          rings={10}
          className="h-full w-full text-platinum"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 sm:p-8">
        <div>
          <p className="hud text-silver">Entering the multiverse</p>
          <p className="font-display mt-1 text-5xl text-platinum tabular-nums sm:text-6xl">
            {String(pct).padStart(3, "0")}
            <span className="text-crimson">%</span>
          </p>
        </div>
        <button
          type="button"
          onClick={finish}
          className="hud min-h-11 border border-silver/30 px-4 text-silver transition-colors hover:border-platinum hover:text-platinum"
        >
          Skip intro
        </button>
      </div>
      <div
        className="absolute bottom-0 left-0 h-[2px] bg-crimson shadow-[0_0_14px_var(--crimson)]"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
