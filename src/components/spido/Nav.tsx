import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { SpidoLogo } from "./Logo";
import { Button3D } from "./Button3D";
import { Web } from "./Web";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/schedule", label: "Schedule" },
  { to: "/partners", label: "Partners" },
  { to: "/leaderboard", label: "Leaderboard" },
] as const;

/** Minimal web-strand scroll progress, drawn along the base of the navigation. */
function ScrollProgress() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
      el.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-x-2 bottom-0 h-[2px] overflow-hidden"
    >
      <span
        ref={ref}
        className="block h-full origin-left bg-linear-to-r from-crimson via-crimson to-electric shadow-[0_0_10px_var(--crimson)]"
        style={{ transform: "scaleX(0)" }}
      />
    </span>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <>
      <header className="site-nav fixed inset-x-0 top-0 z-50">
        <nav
          aria-label="Main"
          className="glass mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-4 rounded-[5px] pr-2 pl-3 sm:h-16 sm:pr-3 sm:pl-5"
        >
          <Link to="/" aria-label="SPIDO home" className="shrink-0">
            <SpidoLogo />
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  activeOptions={{ exact: l.to === "/" }}
                  className="group hud relative block px-4 py-3 text-silver transition-colors hover:text-platinum data-[status=active]:text-platinum"
                >
                  {l.label}
                  <span className="absolute inset-x-4 bottom-1 h-[2px] origin-left scale-x-0 bg-crimson shadow-[0_0_12px_var(--crimson)] transition-transform duration-500 ease-out group-hover:scale-x-50 group-data-[status=active]:scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <Button3D asChild size="sm">
              <Link to="/register">Register Now</Link>
            </Button3D>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="grid h-11 w-11 place-items-center rounded-[4px] border border-silver/25 text-platinum lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
          <ScrollProgress />
        </nav>
      </header>

      {/* Mobile menu: web strands draw in from both corners, links slide up behind them. */}
      <div
        className={cn(
          "rv fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto overscroll-contain bg-void/96 px-6 backdrop-blur-xl transition-[clip-path] duration-700 ease-out lg:hidden",
          open
            ? "is-in [clip-path:circle(150%_at_100%_0)]"
            : "pointer-events-none [clip-path:circle(0%_at_100%_0)]",
        )}
        style={{ paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))" }}
        aria-hidden={!open}
      >
        <Web draw className="absolute top-0 left-0 h-[70vw] w-[70vw] opacity-50" />
        <Web
          draw
          seed={21}
          className="absolute right-0 bottom-0 h-[90vw] w-[90vw] rotate-180 text-crimson opacity-40"
        />
        <div className="rv-line relative mb-6 flex items-center border-b border-silver/12 pb-5">
          <SpidoLogo size="sm" />
        </div>
        <ul className="relative space-y-1">
          {LINKS.map((l, i) => (
            <li key={l.to} className="rv-line" style={{ "--i": i + 2 } as React.CSSProperties}>
              <Link
                to={l.to}
                tabIndex={open ? 0 : -1}
                activeOptions={{ exact: l.to === "/" }}
                className="font-display flex items-baseline gap-4 py-2 text-[clamp(2.25rem,9vw,3.75rem)] text-platinum data-[status=active]:text-crimson"
              >
                <span className="hud text-silver">0{i + 1}</span>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <Button3D asChild size="lg" className="relative mt-8 w-full">
          <Link to="/register" tabIndex={open ? 0 : -1}>
            Register Now
          </Link>
        </Button3D>
      </div>
    </>
  );
}
