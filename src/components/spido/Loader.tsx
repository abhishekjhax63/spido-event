import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SpiderEmblem } from "./Logo";
import { Web } from "./Web";
import { MEDIA } from "@/data/media";

// Module flag: the intro plays once per page load, not again on in-app navigation.
let played = false;
export const introAlreadyPlayed = () => played;

/** Cinematic intro. Tracks real asset loading, is skippable, and collapses to a cut for reduced motion. */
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
    const legs = q("[data-leg]");
    const t = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.current = t;
    gsap.set(q("[data-emblem]"), {
      rotateY: -75,
      rotateX: 18,
      scale: 0.8,
      transformPerspective: 900,
    });
    gsap.set(legs, {
      x: (i) => (i % 2 ? 1 : -1) * (40 + i * 9),
      y: (i) => (i < 4 ? -1 : 1) * (30 + i * 7),
      rotation: (i) => (i % 2 ? 90 : -90),
      scale: 0.3,
      opacity: 0,
      transformOrigin: "50% 50%",
    });
    gsap.set(q("[data-body]"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(q("[data-pulse]"), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q("[data-web] [data-strand]"), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set(q("[data-letter]"), { yPercent: 110, opacity: 0 });
    gsap.set(q("[data-shot]"), { scale: 0.02, opacity: 0 });

    t.fromTo(
      q("[data-laser]"),
      { scaleX: 0, opacity: 1 },
      { scaleX: 1, duration: 0.7, ease: "power4.inOut" },
    )
      .to(q("[data-laser]"), { opacity: 0, scaleY: 6, duration: 0.35 }, ">-0.05")
      .to(
        q("[data-web] [data-strand]"),
        { strokeDashoffset: 0, duration: 1.1, stagger: 0.025, ease: "power2.inOut" },
        0.45,
      )
      .to(
        legs,
        {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          stagger: 0.06,
          ease: "back.out(1.6)",
        },
        0.9,
      )
      .to(q("[data-body]"), { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" }, 1.5)
      .to(
        q("[data-emblem]"),
        { rotateY: 0, rotateX: 0, scale: 1, duration: 1.1, ease: "power3.inOut" },
        1.45,
      )
      .to(
        q("[data-pulse]"),
        { strokeDashoffset: 0, duration: 0.5, stagger: 0.03, ease: "power2.in" },
        2.3,
      )
      .fromTo(
        q("[data-flare]"),
        { opacity: 0, scale: 0.4 },
        { opacity: 1, scale: 1.4, duration: 0.35, yoyo: true, repeat: 1 },
        2.55,
      )
      .to(q("[data-letter]"), { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.07 }, 2.5)
      .addPause("hold", () => {
        // Wait here until the hero art has really loaded.
        const wait = () => (assetsReady ? t.play() : window.setTimeout(wait, 80));
        wait();
      })
      .to(
        q("[data-shot]"),
        { scale: 9, opacity: 1, duration: 0.9, ease: "power3.in" },
        "hold+=0.25",
      )
      .to(
        q("[data-stage]"),
        { scale: 3.2, opacity: 0, duration: 0.8, ease: "power3.in" },
        "hold+=0.35",
      )
      .call(finish, undefined, "hold+=1.1");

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
      className="fixed inset-0 z-[100] overflow-hidden bg-void"
      role="status"
      aria-label="Loading SPIDO"
    >
      <div data-stage className="absolute inset-0 grid place-items-center">
        <div data-web className="absolute inset-0">
          <Web
            variant="full"
            seed={11}
            spokes={16}
            rings={9}
            className="h-full w-full opacity-35"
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
          <SpiderEmblem className="h-40 w-40 drop-shadow-[0_30px_40px_var(--void)] sm:h-56 sm:w-56" />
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
