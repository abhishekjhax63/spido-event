import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "./Reveal";
import { Web } from "./Web";
import { SpiderArmorEmblem } from "./Logo";
import { useGsap } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * CursorRevealImage — the flagship interaction.
 *
 * Two perfectly aligned image layers share one stage. Layer 01 (base) is the
 * public identity; layer 02 (reveal) is the hidden identity underneath. A soft,
 * feathered circular spotlight mask tracks the pointer with spring-based,
 * slightly delayed motion, expands while the pointer is engaged and restores
 * smoothly when it leaves. Works with a mouse, a finger (touch drag) and an
 * automatic preview the first time the stage scrolls into view. Reduced-motion
 * users get the static base frame.
 * ------------------------------------------------------------------------- */
interface CursorRevealHeroProps {
  /** The single source frame. The monochrome base is derived from it with a CSS filter. */
  src: string;
  alt: string;
  /** Resting reveal radius in px (desktop). */
  radius?: number;
  /** Radius while the pointer is actively engaged. */
  activeRadius?: number;
  /** Depth parallax travel of the whole stage, in px. Pair with an over-scaled image. */
  depth?: number;
  /** object-position applied to both layers so the subject stays framed. */
  pos?: string;
  className?: string;
  imgClassName?: string;
  /** Ken-burns drift applied to both layers equally. */
  zoom?: boolean;
  children?: ReactNode;
}

/** Feathered spotlight. Same mask on the reveal layer and its illumination. */
const SPOTLIGHT_MASK =
  "radial-gradient(circle var(--r) at var(--mx) var(--my), #000 0%, #000 62%, rgba(0,0,0,0.5) 82%, transparent 100%)";
/** A whisper of crimson + cyan bloom so the reveal reads as light rather than a flat disc. */
const SPOTLIGHT_LIGHT =
  "radial-gradient(circle var(--r) at var(--mx,50%) var(--my,42%), color-mix(in oklab, var(--crimson) 20%, transparent) 0%, color-mix(in oklab, var(--electric) 12%, transparent) 50%, transparent 78%)";
/** Monochrome base: black-and-white, darkened but clearly readable. */
const BASE_FILTER = "grayscale(1) contrast(1.08) brightness(0.46)";
/** Original frame for the reveal, lifted so the red suit and cyan light pop. */
const REVEAL_FILTER = "saturate(1.4) contrast(1.08) brightness(1.2)";

export function CursorRevealHero({
  src,
  alt,
  radius = 200,
  activeRadius = 264,
  depth = 10,
  pos = "50% 42%",
  className,
  imgClassName,
  zoom = false,
  children,
}: CursorRevealHeroProps) {
  const stage = useRef<HTMLDivElement>(null);
  const revealLayer = useRef<HTMLDivElement>(null);
  const lightLayer = useRef<HTMLDivElement>(null);
  const webLayer = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const el = stage.current;
    if (!el || !revealLayer.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReduced(true);
      return;
    }

    const st = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      r: 0,
      tr: 0,
      tx: 0,
      ty: 0,
      active: false,
      preview: 0,
      parallax: 0,
    };
    let raf = 0;
    let running = false;
    let touchDown = false;

    const paint = () => {
      const layer = revealLayer.current;
      const light = lightLayer.current;
      const mx = `${st.x.toFixed(1)}px`;
      const my = `${st.y.toFixed(1)}px`;
      el.style.setProperty("--mx", mx);
      el.style.setProperty("--my", my);
      // The reveal layer ships its own --mx/--my defaults, and an element's own
      // custom-property declaration beats the value inherited from the stage — so
      // the pointer coordinates must be written directly onto it, otherwise the
      // spotlight mask stays pinned to the layer centre.
      if (layer) {
        layer.style.setProperty("--mx", mx);
        layer.style.setProperty("--my", my);
        layer.style.setProperty("--r", `${st.r.toFixed(1)}px`);
      }
      if (light) {
        light.style.setProperty("--mx", mx);
        light.style.setProperty("--my", my);
        light.style.setProperty("--r", `${(st.r * 1.35).toFixed(1)}px`);
      }
      // Web strands bloom inside the same spotlight, so the reveal reads as a
      // distortion of the web rather than a plain cut-out.
      const web = webLayer.current;
      if (web) {
        web.style.setProperty("--mx", mx);
        web.style.setProperty("--my", my);
        web.style.setProperty("--r", `${(st.r * 0.92).toFixed(1)}px`);
        web.style.opacity = `${Math.min(1, st.r / (activeRadius * 0.5)).toFixed(2)}`;
      }
      el.style.setProperty("--px", `${(-st.parallax * depth).toFixed(2)}px`);
      el.style.setProperty("--py", `${(-st.parallax * depth * 0.6).toFixed(2)}px`);
    };

    const tick = () => {
      // Critically-damped spring: fast catch-up, a touch of overshoot, no wobble.
      const k = 0.16;
      const damp = 0.74;
      st.vx = (st.vx + (st.tx - st.x) * k) * damp;
      st.vy = (st.vy + (st.ty - st.y) * k) * damp;
      st.x += st.vx;
      st.y += st.vy;
      st.r += (st.tr - st.r) * 0.14;
      paint();
      const settled =
        Math.abs(st.tr - st.r) < 0.35 &&
        Math.abs(st.tx - st.x) < 0.35 &&
        Math.abs(st.ty - st.y) < 0.35;
      if (settled && st.tr === 0) {
        st.r = 0;
        paint();
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const pointIn = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      );
    };

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      st.tx = e.clientX - r.left;
      st.ty = e.clientY - r.top;
      st.parallax = (e.clientX - r.left) / r.width - 0.5;
    };

    const leave = () => {
      if (!st.active && st.tr === 0) return;
      st.active = false;
      st.tr = 0;
      start();
    };

    // Listeners live on the window so the spotlight keeps tracking over the floating
    // navigation and the CTA block, which sit outside the hero in the DOM. The hero
    // rectangle gate keeps the effect inside the hero; buttons and links keep their
    // own handlers and native scrolling is untouched.
    const move = (e: PointerEvent) => {
      if (!pointIn(e)) {
        leave();
        return;
      }
      // A touch drag only reveals while the finger is down; page scroll stays free.
      if (e.pointerType === "touch" && !touchDown) return;
      st.preview = 0;
      local(e);
      if (!st.active && st.r === 0) {
        // Entering cold: start the follow from the pointer so it doesn't streak in.
        st.x = st.tx;
        st.y = st.ty;
      }
      st.active = true;
      st.tr = activeRadius;
      start();
    };
    const down = (e: PointerEvent) => {
      // Touch: a tap or a drag places the spotlight under the finger.
      if (e.pointerType === "mouse" || !pointIn(e)) return;
      touchDown = true;
      st.preview = 0;
      local(e);
      st.x = st.tx;
      st.y = st.ty;
      st.active = true;
      st.tr = activeRadius;
      setHint(false);
      start();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      touchDown = false;
      leave();
    };

    // First-time preview: a gentle sweep so the hidden identity announces itself.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        st.x = st.tx = el.clientWidth / 2;
        st.y = st.ty = el.clientHeight * 0.36;
        st.tr = radius;
        st.preview = 1;
        setHint(true);
        start();
        window.setTimeout(() => {
          if (st.preview) {
            st.active = false;
            st.tr = 0;
            start();
          }
          window.setTimeout(() => setHint(false), 900);
        }, 1500);
      },
      { threshold: 0.45 },
    );
    io.observe(el);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [radius, activeRadius, depth]);

  return (
    <div
      ref={stage}
      className={cn(
        "relative isolate overflow-hidden [transform:translate3d(var(--px,0),var(--py,0),0)] [transition:transform_0.6s_cubic-bezier(0.16,1,0.3,1)]",
        className,
      )}
      data-cursor-reveal
    >
      {/* Layer 0 — the monochrome base. Derived from the *same* frame as the reveal
          so the two layers can never drift out of alignment. */}
      <img
        src={src}
        alt={alt}
        draggable={false}
        style={{ objectPosition: pos, filter: BASE_FILTER }}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover select-none",
          zoom && "motion-safe:animate-[cine-zoom_26s_ease-in-out_infinite_alternate]",
          imgClassName,
        )}
      />
      {/* Layer 1 — the original full-colour frame, revealed through the feathered
          spotlight that follows the pointer. */}
      <div
        ref={revealLayer}
        aria-hidden
        className="pointer-events-none absolute inset-0 [--mx:50%] [--my:42%] [--r:0px]"
        style={{ maskImage: SPOTLIGHT_MASK, WebkitMaskImage: SPOTLIGHT_MASK }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          style={{ objectPosition: pos, filter: REVEAL_FILTER }}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover select-none",
            zoom && "motion-safe:animate-[cine-zoom_26s_ease-in-out_infinite_alternate]",
            imgClassName,
          )}
        />
      </div>
      {/* Realistic illumination that blooms with the spotlight */}
      <div
        ref={lightLayer}
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-screen [--r:0px]"
        style={{ background: SPOTLIGHT_LIGHT }}
      />
      {/* Web distortion — procedural strands surface only inside the revealed disc */}
      <div
        ref={webLayer}
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen [--mx:50%] [--my:42%] [--r:0px]"
        style={{ maskImage: SPOTLIGHT_MASK, WebkitMaskImage: SPOTLIGHT_MASK }}
      >
        <Web
          variant="full"
          seed={9}
          spokes={16}
          rings={9}
          className="h-full w-full text-electric-soft/70"
        />
      </div>
      {/* Cinematic falloff, kept light so it never swallows the reveal at the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(125%_100%_at_50%_38%,transparent_62%,color-mix(in_oklab,var(--void)_58%,transparent)_100%)]"
      />
      {!reduced && (
        <span
          aria-hidden
          className={cn(
            "hud pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-silver/70 transition-opacity duration-700",
            hint ? "opacity-100" : "opacity-0",
          )}
        >
          Move to reveal
        </span>
      )}
      {children}
    </div>
  );
}

/** Image with scroll-linked vertical drift (depth separation). */
export function ParallaxImage({
  src,
  alt = "",
  strength = 10,
  className,
  imgClassName,
}: {
  src: string;
  alt?: string;
  strength?: number;
  className?: string;
  imgClassName?: string;
}) {
  const ref = useGsap<HTMLDivElement>(({ gsap, reduced }, root) => {
    if (reduced) return;
    const img = root.querySelector("img");
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -strength },
      {
        yPercent: strength,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });
  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn("absolute -top-[10%] left-0 h-[120%] w-full object-cover", imgClassName)}
      />
    </div>
  );
}

/** Clip-path wipe that opens as the image scrolls into view. */
export function MaskedImageReveal({
  src,
  alt = "",
  className,
  imgClassName,
  shape,
}: {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  shape?: string;
}) {
  return (
    <Reveal
      className={cn(
        "rv-wipe relative overflow-hidden",
        shape ??
          "[clip-path:polygon(8%_0,100%_0,100%_88%,92%_100%,0_100%,0_12%)]",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn("h-full w-full object-cover", imgClassName)}
      />
    </Reveal>
  );
}

/** A spider-web strand that draws itself progressively as the section scrolls. */
export function AnimatedWebPath({
  className,
  spokes = 9,
  rings = 7,
  radius = 96,
  start = 0,
  sweep = 360,
  seed = 5,
}: {
  className?: string;
  spokes?: number;
  rings?: number;
  radius?: number;
  start?: number;
  sweep?: number;
  seed?: number;
}) {
  const ref = useGsap<HTMLDivElement>(({ gsap, reduced }, root) => {
    const paths = root.querySelectorAll("[data-strand]");
    if (!paths.length) return;
    if (reduced) {
      gsap.set(paths, { strokeDashoffset: 0 });
      return;
    }
    gsap.fromTo(
      paths,
      { strokeDasharray: 1, strokeDashoffset: 1 },
      {
        strokeDashoffset: 0,
        ease: "none",
        stagger: 0.015,
        scrollTrigger: { trigger: root, start: "top 88%", end: "center 45%", scrub: 0.6 },
      },
    );
  });

  // Deterministic radial web so hydration never disagrees.
  const rand = (n: number) => {
    const s = Math.sin((n + seed) * 12.9898) * 43758.5453;
    return s - Math.floor(s);
  };
  const polar = (r: number, a: number) =>
    `${(50 + Math.cos(a) * r).toFixed(3)},${(50 + Math.sin(a) * r).toFixed(3)}`;
  const spokesEl = Array.from({ length: spokes }, (_, i) => {
    const a = ((start + (sweep / spokes) * i) * Math.PI) / 180;
    return `M50,50 L${polar(radius, a)}`;
  });
  const ringsEl = Array.from({ length: rings }, (_, i) => {
    const r = (radius / rings) * (i + 1);
    const pts = Array.from({ length: spokes }, (_, k) => {
      const a = ((start + (sweep / spokes) * k + rand(i * 7 + k) * 4 - 2) * Math.PI) / 180;
      return polar(r, a);
    });
    return `M${pts.join(" L")}`;
  });

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none", className)}>
      <svg viewBox="0 0 100 100" className="h-full w-full text-silver" fill="none" stroke="currentColor">
        {spokesEl.map((d, i) => (
          <path
            key={`s${i}`}
            d={d}
            pathLength={1}
            strokeWidth="0.16"
            data-strand
            style={{ "--i": i } as CSSProperties}
          />
        ))}
        {ringsEl.map((d, i) => (
          <path
            key={`r${i}`}
            d={d}
            pathLength={1}
            strokeWidth="0.11"
            opacity={0.75}
            data-strand
            style={{ "--i": i + spokes } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}

/** Black-to-red band that carries the eye between two major sections. */
export function CinematicSectionTransition({
  tone = "crimson",
  label,
  className,
}: {
  tone?: "crimson" | "electric";
  label?: string;
  className?: string;
}) {
  const ref = useGsap<HTMLDivElement>(({ gsap, reduced }, root) => {
    const mark = root.querySelector("[data-emblem]");
    const legsR = root.querySelector('[data-legs="r"]');
    const legsL = root.querySelector('[data-legs="l"]');
    const band = root.querySelector("[data-band]");
    const weave = root.querySelector("[data-weave]");
    const glow = root.querySelector("[data-glow]");

    if (reduced) {
      gsap.set(mark, { opacity: 0.9 });
      root.classList.add("is-live");
      return;
    }

    // Parked: the mark is small and folded, the blades tucked against the plate.
    gsap.set(mark, { opacity: 0, scale: 0.52, yPercent: 14, transformOrigin: "50% 50%" });
    gsap.set(legsR, { x: -30, rotation: -9, svgOrigin: "100 100" });
    gsap.set(legsL, { x: 30, rotation: 9, svgOrigin: "100 100" });
    gsap.set(weave, { opacity: 0, scale: 0.52, rotate: -22 });

    // One scrubbed timeline across the band's whole travel: the mark arrives, the blades
    // unfold, strands reach for the screen edges, then everything hands over and clears.
    gsap
      .timeline({
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.7,
          onToggle: (self) => root.classList.toggle("is-live", self.isActive),
        },
      })
      .fromTo(
        band,
        { scaleX: 0.18, opacity: 0.2 },
        { scaleX: 1, opacity: 1, ease: "power1.out", duration: 0.3 },
        0,
      )
      .fromTo(
        glow,
        { opacity: 0, scale: 0.6 },
        { opacity: 1, scale: 1.15, ease: "power1.out", duration: 0.42 },
        0.04,
      )
      .to(mark, { opacity: 1, scale: 1, yPercent: 0, ease: "power2.out", duration: 0.26 }, 0.08)
      .to([legsR, legsL], { x: 0, rotation: 0, ease: "power3.out", duration: 0.3 }, 0.2)
      .fromTo(
        weave,
        { opacity: 0, scale: 0.52, rotate: -22 },
        { opacity: 1, scale: 1.1, rotate: 0, ease: "power1.out", duration: 0.38 },
        0.24,
      )
      // Hand-off: the mark pushes toward the viewer and dissolves into the incoming web.
      .to(mark, { scale: 1.16, ease: "power1.inOut", duration: 0.28 }, 0.52)
      .to(mark, { opacity: 0, scale: 1.34, ease: "power2.in", duration: 0.26 }, 0.68)
      .to(weave, { opacity: 0.24, scale: 1.28, ease: "power1.in", duration: 0.3 }, 0.7)
      .to(band, { opacity: 0.22, duration: 0.2 }, 0.8);
  });
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative h-[40vh] min-h-[290px] overflow-hidden sm:h-[48vh]", className)}
    >
      <div
        data-band
        className={cn(
          "absolute inset-x-0 top-1/2 h-px origin-center",
          tone === "crimson"
            ? "bg-linear-to-r from-transparent via-crimson to-transparent shadow-[0_0_24px_var(--crimson)]"
            : "bg-linear-to-r from-transparent via-electric to-transparent shadow-[0_0_24px_var(--electric)]",
        )}
      />
      <div
        data-glow
        className={cn(
          "absolute top-1/2 left-1/2 h-[30vmin] w-[86vmin] -translate-1/2 rounded-[50%] blur-[100px]",
          tone === "crimson" ? "bg-blood/45" : "bg-electric/35",
        )}
      />
      {/* Strands reach well past the frame so the web reads as anchoring to the screen edges. */}
      <div
        data-weave
        className="absolute top-1/2 left-1/2 h-[150%] w-[152vmin] max-w-none -translate-1/2 opacity-0 will-change-transform"
      >
        <Web
          variant="full"
          seed={tone === "crimson" ? 17 : 21}
          spokes={16}
          rings={9}
          flow={5}
          flowTone={tone}
          className={cn(
            "h-full w-full",
            tone === "crimson" ? "text-crimson/30" : "text-electric/30",
          )}
        />
      </div>
      {/* The brand mark itself — the same component the navbar and loader use. */}
      <div
        data-emblem
        className="absolute top-1/2 left-1/2 h-[30vmin] max-h-[272px] w-[30vmin] max-w-[272px] -translate-x-1/2 -translate-y-1/2 will-change-transform"
      >
        <SpiderArmorEmblem className="h-full w-full drop-shadow-[0_18px_38px_var(--void)]" />
      </div>
      {label && (
        <span className="hud absolute inset-x-0 bottom-6 text-center text-silver/60">{label}</span>
      )}
    </div>
  );
}

/**
 * Interactive event poster: expands its artwork on hover, runs a controlled
 * lighting sweep, lights the frame and gives the CTA a physical press feel.
 */
export function InteractiveEventPoster({
  image,
  alt,
  tone = "crimson",
  className,
  children,
}: {
  image: string;
  alt: string;
  tone?: "crimson" | "electric";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article
      className={cn(
        "group/poster relative flex h-full flex-col overflow-hidden rounded-[5px] border border-silver/15 bg-obsidian",
        "transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-cine)]",
        "hover:-translate-y-1",
        tone === "crimson"
          ? "hover:border-crimson/70 hover:shadow-[0_30px_70px_-30px_var(--crimson)]"
          : "hover:border-electric-soft/70 hover:shadow-[0_30px_70px_-30px_var(--electric)]",
        className,
      )}
    >
      <div className="relative aspect-[16/10] shrink-0 overflow-hidden">
        <img
          src={image}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[var(--ease-cine)] group-hover/poster:scale-[1.07]"
        />
        <span className="absolute inset-0 bg-linear-to-t from-void via-void/35 to-transparent" />
        {/* Controlled lighting sweep */}
        <span className="pointer-events-none absolute inset-0 -translate-x-[160%] skew-x-[-16deg] bg-linear-to-r from-transparent via-platinum/30 to-transparent transition-transform duration-[900ms] ease-out group-hover/poster:translate-x-[160%]" />
        <span
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-0 mix-blend-screen transition-opacity duration-500 group-hover/poster:opacity-100",
            tone === "crimson" ? "bg-crimson/20" : "bg-electric/25",
          )}
        />
      </div>
      {children}
    </article>
  );
}
