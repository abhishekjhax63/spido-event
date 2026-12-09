import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Floating dust motes. Density adapts to the screen; pauses off screen and for reduced motion. */
export function Dust({
  className,
  tone = "platinum",
}: {
  className?: string;
  tone?: "platinum" | "crimson" | "electric";
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color = getComputedStyle(canvas).getPropertyValue(`--${tone}`).trim() || "white";
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const n = w < 768 ? 26 : 64;
    const motes = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.4 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -0.05 - Math.random() * 0.22,
      a: 0.15 + Math.random() * 0.5,
    }));
    let raf = 0;
    let visible = true;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = color;
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -4) m.y = h + 4;
        if (m.x < -4) m.x = w + 4;
        if (m.x > w + 4) m.x = -4;
        ctx.globalAlpha = m.a;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible && !reduced) raf = requestAnimationFrame(draw);
    };
    draw();
    const io = new IntersectionObserver(([e]) => {
      const now = Boolean(e?.isIntersecting);
      if (now && !visible && !reduced) {
        visible = true;
        raf = requestAnimationFrame(draw);
      }
      visible = now;
    });
    io.observe(canvas);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [tone]);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}
