import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ShieldEmblem } from "./Logo";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";

// Module flag: the intro plays once per page load, not again on in-app navigation.
let played = false;
export const introAlreadyPlayed = () => played;

/** Cinematic intro: an eight-stage shield-and-spider assembly. Skippable, and a cut for reduced motion. */
export function Loader({ onDone }: { onDone: () => void }) {
  const [gone, setGone] = useState(played);
  const [pct, setPct] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const done = useRef(false);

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
    const frame = q("[data-shield-frame]");
    const plates = q("[data-shield-plate]");
    const sheen = q(".logo-shield__sheen--live");
    const stage = q("[data-stage]");
    const legs = q("[data-leg]");
    const t = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.current = t;

    /* ---- Stage 1 — Darkness: everything waits off-frame. ---- */
    gsap.set(q("[data-emblem]"), {
      rotateY: -68,
      rotateX: 16,
      scale: 0.86,
      transformPerspective: 1000,
      transformOrigin: "50% 50%",
    });
    gsap.set(frame, { scale: 0.5, opacity: 0, svgOrigin: "60 76" });
    gsap.set(plates, { svgOrigin: "60 76", opacity: 0 });
    gsap.set(q("[data-shield-plate='l']"), { x: -120, rotation: -26 });
    gsap.set(q("[data-shield-plate='r']"), { x: 120, rotation: 26 });
    gsap.set(q("[data-web-ambient]"), { opacity: 0 });
    gsap.set(q("[data-strand]"), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(legs, {
      x: (i) => (i % 2 ? 1 : -1) * (48 + i * 10),
      y: (i) => (i < 4 ? -1 : 1) * (34 + i * 8),
      rotation: (i) => (i % 2 ? 90 : -90),
      scale: 0.28,
      opacity: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set(q("[data-body]"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(q("[data-pulse]"), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q("[data-letter]"), { yPercent: 110, opacity: 0 });
    gsap.set(q("[data-shot]"), { scale: 0.02, opacity: 0 });
    gsap.set(sheen, { opacity: 0, x: 0 });

    t
      // Stage 1 — Darkness gives way to a scanning laser.
      .fromTo(
        q("[data-laser]"),
        { scaleX: 0, opacity: 1 },
        { scaleX: 1, duration: 0.55, ease: "power4.inOut" },
      )
      .to(q("[data-laser]"), { opacity: 0, scaleY: 6, duration: 0.3 }, ">-0.05")
      // Stage 2 — Shield Formation: black metal frame lands, crimson plates fly together.
      .to(frame, { scale: 1, opacity: 1, duration: 0.62, ease: "power3.out" }, 0.34)
      .to(
        plates,
        { x: 0, rotation: 0, opacity: 1, duration: 0.72, stagger: 0.07, ease: "back.out(1.5)" },
        0.5,
      )
      .to(
        q("[data-emblem]"),
        { rotateY: 0, rotateX: 0, scale: 1, duration: 1.0, ease: "power3.inOut" },
        0.5,
      )
      // Stage 3 — Web Construction: strands draw themselves across the shield.
      .to(
        q("[data-web-ambient]"),
        { opacity: 1, duration: 0.6, ease: "power1.out" },
        0.9,
      )
      .to(
        q("[data-strand]"),
        { strokeDashoffset: 0, duration: 1.0, stagger: 0.02, ease: "power2.inOut" },
        1.0,
      )
      // Stage 4 — Spider Assembly: legs snap into place, then the body.
      .to(
        legs,
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.68,
          stagger: 0.05,
          ease: "back.out(1.6)",
        },
        1.4,
      )
      .to(q("[data-body]"), { scale: 1, opacity: 1, duration: 0.44, ease: "back.out(2)" }, 1.86)
      // Stage 5 — Energy Activation: pulses race the veins, a crimson flare blooms.
      .to(
        q("[data-pulse]"),
        { strokeDashoffset: 0, duration: 0.45, stagger: 0.03, ease: "power2.in" },
        2.06,
      )
      .fromTo(
        q("[data-flare]"),
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1.5, duration: 0.35, yoyo: true, repeat: 1 },
        2.24,
      )
      // Stage 6 — Metallic Reflection: a light sweep crosses the finish.
      .fromTo(sheen, { opacity: 1, x: 0 }, { x: 280, duration: 0.95, ease: "power2.inOut" }, 2.34)
      .to(sheen, { opacity: 0, duration: 0.25 }, 3.2)
      // Stage 7 — Brand Reveal: the lockup rises from the baseline.
      .to(q("[data-letter]"), { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.06 }, 2.5)
      // Wait here until the hero art has really loaded.
      .addPause("hold", () => {
        const wait = () => (assetsReady ? t.play() : window.setTimeout(wait, 80));
        wait();
      })
      // Stage 8 — Cinematic Transition: a web burst swallows the frame as it recedes.
      .to(q("[data-shot]"), { scale: 9, opacity: 1, duration: 0.9, ease: "power3.in" }, "hold+=0.2")
      .to(stage, { scale: 3.2, opacity: 0, duration: 0.8, ease: "power3.in" }, "hold+=0.32")
      .call(finish, undefined, "hold+=1.05");

    const tick = () => {
      const target = Math.min(loaded / urls.length, t.progress() / 0.78) * 100;
      progress.shown += (Math.min(100, target) - progress.shown) * 0.2;
      setPct(Math.round(assetsReady && t.progress() > 0.78 ? 100 : progress.shown));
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
      className="fixed inset-0 z-[100] overflow-hidden bg-void"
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
          data-laser
          className="absolute top-1/2 left-0 h-px w-full origin-left bg-crimson opacity-0 shadow-[0_0_24px_4px_var(--crimson)]"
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
        <div data-emblem className="relative">
          <ShieldEmblem
            live
            className="h-52 w-[10.4rem] drop-shadow-[0_30px_45px_var(--void)] sm:h-72 sm:w-[14.4rem]"
          />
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
