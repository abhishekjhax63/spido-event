import { useRef } from "react";
import { MEDIA } from "@/data/media";
import { useGsap } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface Props {
  word: string;
  scene: string;
  tone: "crimson" | "electric";
  /** Flip the travel direction so consecutive swings alternate. */
  reverse?: boolean;
}

/**
 * Scroll-driven pendulum: the character hangs from a strand anchored above the frame and swings
 * across as you scroll. Position, rotation and motion blur all come from the pendulum angle.
 */
export function SwingTransition({ word, scene, tone, reverse }: Props) {
  const sprite = useRef<HTMLDivElement>(null);
  const line = useRef<SVGLineElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);

  const ref = useGsap<HTMLDivElement>(({ ScrollTrigger, reduced }, root) => {
    let last = 0.5;
    const apply = (p: number) => {
      const img = sprite.current;
      const ln = line.current;
      if (!img || !ln) return;
      const W = root.clientWidth;
      const H = root.clientHeight;
      const eased = 0.5 - Math.cos(Math.PI * p) / 2;
      const dir = reverse ? -1 : 1;
      const theta = ((-64 + 128 * eased) * Math.PI) / 180;
      const ax = W / 2;
      const ay = -H * 0.2;
      const L = H * 0.82;
      const fx = ax + Math.sin(theta) * L * dir;
      const fy = ay + Math.cos(theta) * L;
      const sw = img.offsetWidth;
      const sh = img.offsetHeight;
      const blur = Math.min(7, Math.abs(p - last) * 420);
      last = p;
      // The sprite's raised fist sits at 96% / 6% of the image; pin that point to the strand end.
      img.style.transform = `translate3d(${fx - (reverse ? 0.04 : 0.96) * sw}px, ${fy - 0.06 * sh}px, 0) rotate(${theta * -34 * dir}deg)`;
      img.style.filter = `blur(${blur.toFixed(1)}px) drop-shadow(0 30px 30px var(--void))`;
      ln.setAttribute("x1", String(ax));
      ln.setAttribute("y1", String(ay));
      ln.setAttribute("x2", String(fx));
      ln.setAttribute("y2", String(fy));
      if (wordRef.current)
        wordRef.current.style.transform = `translate3d(${(0.5 - p) * 30}%, 0, 0)`;
    };
    apply(0.5);
    if (reduced) return;
    ScrollTrigger.create({
      trigger: root,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (s) => apply(s.progress),
      onRefresh: (s) => apply(s.progress),
    });
  });

  return (
    <div
      ref={ref}
      aria-hidden
      className={cn(
        "relative h-[78vh] overflow-hidden bg-linear-to-b from-void to-void sm:h-[105vh]",
        tone === "crimson" ? "via-blood/35" : "via-electric/25",
      )}
    >
      <p
        ref={wordRef}
        className="font-display text-outline absolute top-1/2 left-0 w-full -translate-y-1/2 text-center text-[38vw] whitespace-nowrap opacity-25 will-change-transform"
      >
        {word}
      </p>
      <p
        className={cn(
          "hud absolute bottom-8 left-5 sm:left-10",
          tone === "crimson" ? "text-crimson" : "text-electric-soft",
        )}
      >
        {scene}
      </p>
      <svg className="absolute inset-0 h-full w-full overflow-visible">
        <line ref={line} stroke="var(--platinum)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div
        ref={sprite}
        className={cn(
          "absolute top-0 left-0 w-[62vw] max-w-[560px] will-change-transform",
          reverse ? "origin-[4%_6%]" : "origin-[96%_6%]",
        )}
      >
        <img
          src={MEDIA.swing}
          alt=""
          loading="lazy"
          decoding="async"
          width={1508}
          height={1024}
          className={cn("h-auto w-full", reverse && "-scale-x-100")}
        />
      </div>
    </div>
  );
}
