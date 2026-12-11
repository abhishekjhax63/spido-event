import { AlertTriangle } from "lucide-react";
import { useGsap } from "@/lib/motion";

/** The repeating marquee phrase, exactly as briefed. */
const PHRASE = ["COMING SOON", "SPIDO EVENT", "COMING SOON", "SPIDO EVENT"] as const;

/** One full copy of the phrase. The track renders two so the loop is seamless. */
function Row({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {PHRASE.map((word, i) => (
        <span key={i} className="flex shrink-0 items-center">
          <AlertTriangle aria-hidden strokeWidth={2.6} className="mr-3 h-[0.82em] w-[0.82em] shrink-0" />
          <span className="font-display text-[clamp(0.95rem,3.4vw,1.4rem)] leading-none font-bold tracking-[0.02em] uppercase">
            {word}
          </span>
          <span aria-hidden className="mx-4 text-[0.9em] leading-none opacity-45">
            ///
          </span>
        </span>
      ))}
    </div>
  );
}

/**
 * Full-width yellow-and-black industrial caution banner that opens the run after the
 * hero. A seamless infinite marquee of bold black condensed type sits between two
 * hazard-stripe edges, over a faint industrial texture. Reduced-motion users get the
 * same banner held static.
 */
export function CautionBanner() {
  const ref = useGsap<HTMLElement>(({ gsap, reduced }, root) => {
    if (reduced) return;
    // Clean masked reveal: the tape opens outward from the centre as it enters.
    gsap.fromTo(
      root,
      { clipPath: "inset(0% 46% 0% 46%)" },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "top 32%", scrub: 0.5 },
      },
    );
  });

  return (
    <section
      ref={ref}
      aria-label="Coming soon — SPIDO Event"
      className="relative isolate w-full overflow-hidden bg-[#ffd600] text-[#080808]"
    >
      <div aria-hidden className="caution-stripes h-[6px] w-full sm:h-[7px]" />
      <div className="relative flex h-10 items-center overflow-hidden sm:h-12">
        {/* Subtle industrial texture — vertical hairlines, barely there. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(90deg,#000_0_1px,transparent_1px_7px)]"
        />
        <div className="marquee-track">
          <Row />
          <Row hidden />
        </div>
      </div>
      <div aria-hidden className="caution-stripes h-[6px] w-full sm:h-[7px]" />
    </section>
  );
}
