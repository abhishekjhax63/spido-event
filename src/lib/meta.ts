import { useEffect } from "react";
import { useLocation } from "@tanstack/react-router";
import { getEvent } from "@/data/events";

/**
 * SPA document metadata. Every route shares one index.html, so the title,
 * description, Open Graph tags and canonical URL are updated on navigation.
 */
const SITE = "SPIDO EVENT";
const ORIGIN = "https://spido-event.vercel.app";
const DEFAULT_TITLE = `${SITE} — Play. Build. Innovate.`;
const DEFAULT_DESC =
  "SPIDO EVENT at Amity University Patna — a two-day technology festival with a Free Fire and BGMI championship, an e-commerce hackathon and an AI masterclass.";

const PAGES: Record<string, { title: string; description: string }> = {
  "/": { title: DEFAULT_TITLE, description: DEFAULT_DESC },
  "/events": {
    title: `Events — ${SITE}`,
    description:
      "Four experiences across two days: Free Fire, BGMI, an e-commerce hackathon and an AI masterclass at Amity University Patna.",
  },
  "/schedule": {
    title: `Schedule — ${SITE}`,
    description:
      "Day 01 hosts the Gaming Championship; Day 02 hosts the AI Masterclass and the E-Commerce Hackathon.",
  },
  "/partners": {
    title: `Partners — ${SITE}`,
    description:
      "Partner brands joining the SPIDO EVENT multiverse. All partnerships are proposed and subject to approval.",
  },
  "/leaderboard": {
    title: `Leaderboard — ${SITE}`,
    description:
      "Free Fire, BGMI and Hackathon standings. Results will be announced after the event.",
  },
  "/register": {
    title: `Register — ${SITE}`,
    description:
      "Register a gaming squad for ₹599 per team, or join the hackathon and AI Masterclass interest lists.",
  },
  "/policies": {
    title: `Policies — ${SITE}`,
    description: "Participation terms, privacy policy and refund policy for SPIDO EVENT.",
  },
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function usePageMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const slug = pathname.startsWith("/events/") ? pathname.slice("/events/".length) : "";
    const event = slug ? getEvent(slug) : undefined;
    const page = event
      ? { title: `${event.name} — ${SITE}`, description: event.summary }
      : PAGES[pathname] ?? { title: DEFAULT_TITLE, description: DEFAULT_DESC };

    document.title = page.title;
    setMeta("name", "description", page.description);
    setMeta("property", "og:title", page.title);
    setMeta("property", "og:description", page.description);
    setMeta("property", "og:url", `${ORIGIN}${pathname}`);
    setMeta("name", "twitter:title", page.title);
    setMeta("name", "twitter:description", page.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${ORIGIN}${pathname === "/" ? "/" : pathname}`;
  }, [pathname]);
}
