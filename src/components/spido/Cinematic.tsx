import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Reveal } from "./Reveal";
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
  /** The single source frame. The dark base is derived from it with a CSS filter. */
  src: string;
  alt: string;
  /** Resting reveal radius in px (desktop). */
  radius?: number;
  /** Radius while the pointer is actively engaged. */
  activeRadius?: number;
  /** Depth parallax travel of the whole stage, in px. */
  depth?: number;
  className?: string;
  imgClassName?: string;
  /** Ken-burns / camera zoom applied to both layers equally. */
  zoom?: boolean;
  children?: ReactNode;
}

/** Feathered spotlight. Same mask on the reveal layer and its illumination. */
const SPOTLIGHT_MASK =
  "radial-gradient(circle var(--r) at var(--mx) var(--my), #000 0%, #000 68%, rgba(0,0,0,0.45) 84%, transparent 100%)";
/** Controlled crimson + cyan illumination that rises with the spotlight. */
const SPOTLIGHT_LIGHT =
  "radial-gradient(circle var(--r) at var(--mx,50%) var(--my,40%), color-mix(in oklab, var(--crimson) 48%, transparent) 0%, color-mix(in oklab, var(--electric) 26%, transparent) 46%, transparent 76%)";

export function CursorRevealHero({
  src,
  alt,
  radius = 168,
  activeRadius = 236,
  depth = 14,
  className,
  imgClassName,
  zoom = true,
  children,
}: CursorRevealHeroProps) {
  const stage = useRef<HTMLDivElement>(null);
  const revealLayer = useRef<HTMLDivElement>(null);
  const lightLayer = useRef<HTMLDivElement>(null);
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

    const paint = () => {
      const layer = revealLayer.current;
      const light = lightLayer.current;
      el.style.setProperty("--mx", `${st.x.toFixed(1)}px`);
      el.style.setProperty("--my", `${st.y.toFixed(1)}px`);
      if (layer) layer.style.setProperty("--r", `${st.r.toFixed(1)}px`);
      if (light) light.style.setProperty("--r", `${(st.r * 1.35).toFixed(1)}px`);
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

    const local = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      st.tx = e.clientX - r.left;
      st.ty = e.clientY - r.top;
      st.parallax = (e.clientX - r.left) / r.width - 0.5;
    };

    const enter = (e: PointerEvent) => {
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
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        // A touch drag only reveals while the finger is down; page scroll stays free.
        if (!st.active) return;
      } else if (!st.active) {
        st.x = st.tx;
        st.y = st.ty;
      }
      st.preview = 0;
      local(e);
      st.active = true;
      st.tr = activeRadius;
      start();
    };
    const leave = () => {
      st.active = false;
      st.tr = 0;
      start();
    };
    const down = (e: PointerEvent) => {
      // Touch: a tap or a drag places the spotlight under the finger.
      if (e.pointerType === "mouse") return;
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

    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", leave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", leave);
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
      {/* Layer 01 — the dark, desaturated base. Derived from the *same* frame as the
          reveal so the two layers can never drift out of alignment. */}
      <img
        src={src}
        alt={alt}
        width={820}
        height={1400}
        draggable={false}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_16%] select-none",
          "[filter:brightness(0.30)_saturate(0.14)_contrast(1.08)]",
          zoom && "motion-safe:animate-[cine-zoom_26s_ease-in-out_infinite_alternate]",
          imgClassName,
        )}
      />
      {/* Layer 02 — the original full-colour frame, revealed through the feathered
          spotlight that follows the pointer. */}
      <div
        ref={revealLayer}
        aria-hidden
        className="pointer-events-none absolute inset-0 [--mx:50%] [--my:40%] [--r:0px]"
        style={{ maskImage: SPOTLIGHT_MASK, WebkitMaskImage: SPOTLIGHT_MASK }}
      >
        <img
          src={src}
          alt=""
          width={820}
          height={1400}
          draggable={false}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_16%] select-none",
            "[filter:saturate(1.42)_contrast(1.1)_brightness(1.34)]",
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
      {/* Cinematic falloff so the stage melts into the black frame */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_95%_at_50%_38%,transparent_52%,color-mix(in_oklab,var(--void)_82%,transparent)_88%)]"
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

/** The hero character: the reveal stage, framed and vignetted so it sits in black. */
export function CinematicCharacter({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return (
    <CursorRevealHero
      src={src}
      alt={alt}
      className={cn("drop-shadow-[0_40px_60px_var(--void)]", className)}
    />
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
    if (reduced) return;
    gsap.fromTo(
      root.querySelector("[data-band]"),
      { scaleX: 0.2, opacity: 0.25 },
      {
        scaleX: 1,
        opacity: 1,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.7 },
      },
    );
  });
  return (
    <div
      ref={ref}
      aria-hidden
      className={cn("relative h-40 overflow-hidden sm:h-56", className)}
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
        className={cn(
          "absolute top-1/2 left-1/2 h-[26vmin] w-[70vmin] -translate-1/2 rounded-[50%] blur-[90px]",
          tone === "crimson" ? "bg-blood/40" : "bg-electric/30",
        )}
      />
      {label && (
        <span className="hud absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-silver/60">
          {label}
        </span>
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
