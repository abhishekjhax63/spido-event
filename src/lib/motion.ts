import { useEffect, useRef, useState, type DependencyList } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

export interface GsapEnv {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
  reduced: boolean;
  mobile: boolean;
}

/** Runs scroll/timeline setup inside a gsap context scoped to the returned ref, and cleans it up. */
export function useGsap<T extends HTMLElement>(
  setup: (env: GsapEnv, root: T) => void,
  deps: DependencyList = [],
) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const ctx = gsap.context(() => setup({ gsap, ScrollTrigger, reduced, mobile }, root), root);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

/** True while the element is on screen; used to pause canvases and WebGL off screen. */
export function useOnScreen<T extends Element>(margin = "100px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(Boolean(e?.isIntersecting)), {
      rootMargin: margin,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

/** Scroll-linked vertical drift for every [data-par] inside root. data-par holds the strength in percent. */
export function parallax({ gsap, reduced }: GsapEnv, root: HTMLElement) {
  if (reduced) return;
  root.querySelectorAll<HTMLElement>("[data-par]").forEach((el) => {
    const k = Number(el.dataset["par"] || 8);
    gsap.fromTo(
      el,
      { yPercent: -k },
      {
        yPercent: k,
        ease: "none",
        scrollTrigger: {
          trigger: el.parentElement ?? el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });
}
