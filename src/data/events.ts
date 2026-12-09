// Single source of truth for SPIDO events. Edit copy, fees and facts here.
export type EventSlug = "free-fire" | "bgmi" | "hackathon" | "ai-masterclass";
export type Universe = "gaming" | "innovation";

export interface SpidoEvent {
  slug: EventSlug;
  name: string;
  shortName: string;
  day: 1 | 2;
  universe: Universe;
  /** "team" events take a paid squad registration; "interest" events collect interest only. */
  kind: "team" | "interest";
  /** Fee in rupees per team, or null while it is not announced. */
  fee: number | null;
  teamSize: number | null;
  headline: string;
  summary: string;
  facts: string[];
  cta: string;
  partner?: { name: string; role: string };
}

const GAMING_FACTS = [
  "₹599 per team",
  "Four players per team",
  "Offline tournament",
  "Free Wi-Fi",
  "Lunch included",
  "Charging facilities",
  "Top three teams receive prizes, gifts and awards",
];

export const EVENTS: SpidoEvent[] = [
  {
    slug: "free-fire",
    name: "Free Fire",
    shortName: "Free Fire",
    day: 1,
    universe: "gaming",
    kind: "team",
    fee: 599,
    teamSize: 4,
    headline: "Drop in. Burn bright.",
    summary: "Squad battle royale, played offline on campus.",
    facts: GAMING_FACTS,
    cta: "Register Your Squad",
    partner: { name: "Fragnado eSports", role: "Proposed gaming partner · subject to approval" },
  },
  {
    slug: "bgmi",
    name: "Battlegrounds Mobile India",
    shortName: "BGMI",
    day: 1,
    universe: "gaming",
    kind: "team",
    fee: 599,
    teamSize: 4,
    headline: "Hold the zone.",
    summary: "Four-player tactical battleground, played offline on campus.",
    facts: GAMING_FACTS,
    cta: "Register Your Squad",
    partner: { name: "Fragnado eSports", role: "Proposed gaming partner · subject to approval" },
  },
  {
    slug: "hackathon",
    name: "E-Commerce Hackathon",
    shortName: "Hackathon",
    day: 2,
    universe: "innovation",
    kind: "interest",
    fee: null,
    teamSize: null,
    headline: "Build what doesn't exist yet.",
    summary: "Three rounds. One problem statement, revealed on the day.",
    facts: [
      "E-commerce domain",
      "Three competitive rounds",
      "Problem statement revealed on event day",
      "No pre-built projects allowed",
      "Offline development",
      "Exclusive merchandise for every attendee",
      "Free Wi-Fi",
      "Food and charging facilities",
      "Winner prizes and goodies",
      "Networking and marketing opportunities",
    ],
    cta: "Register Your Interest",
    partner: { name: "Buyhatke", role: "Proposed hackathon partner · subject to approval" },
  },
  {
    slug: "ai-masterclass",
    name: "AI Masterclass",
    shortName: "AI Masterclass",
    day: 2,
    universe: "innovation",
    kind: "interest",
    fee: null,
    teamSize: null,
    headline: "The intelligence revolution.",
    summary: "A hands-on session on where AI is heading. Speakers announcing soon.",
    facts: [
      "Generative AI",
      "Large language models",
      "AI-powered applications",
      "AI in e-commerce",
      "Practical AI tools",
      "Career and innovation opportunities",
    ],
    cta: "Register Your Interest",
    partner: {
      name: "Fireblaze · AWS",
      role: "Proposed learning and technology partners · subject to approval",
    },
  },
];

export const getEvent = (slug: string): SpidoEvent | undefined =>
  EVENTS.find((e) => e.slug === slug);

export const HACKATHON_ROUNDS = [
  {
    n: "01",
    name: "Ideate",
    body: "Problem statement reveal, brainstorming and solution planning.",
  },
  { n: "02", name: "Build", body: "Live development, prototype creation and innovation." },
  { n: "03", name: "Pitch", body: "Final presentation, demonstration and judging." },
] as const;

export const SCHEDULE = [
  {
    day: 1 as const,
    title: "Gaming Championship",
    items: [
      "Gaming Championship opens",
      "Free Fire tournament",
      "BGMI tournament",
      "Gaming awards",
    ],
  },
  {
    day: 2 as const,
    title: "Hackathon & AI",
    items: [
      "AI Masterclass",
      "E-Commerce Hackathon — Round 01 · Ideate",
      "Round 02 · Build",
      "Round 03 · Pitch",
      "Final presentations and awards",
    ],
  },
];

export const PARTNERS = [
  { name: "Buyhatke", focus: "Hackathon", universe: "innovation" as Universe },
  { name: "Fragnado eSports", focus: "Gaming", universe: "gaming" as Universe },
  { name: "AWS", focus: "Technology", universe: "innovation" as Universe },
  { name: "Fireblaze", focus: "AI & Learning", universe: "innovation" as Universe },
];

export const FAQ = [
  {
    q: "When is SPIDO happening?",
    a: "SPIDO is a two-day festival at Amity University Patna. Dates and timings are announcing soon.",
  },
  {
    q: "How much does a gaming squad pay?",
    a: "Free Fire and BGMI are ₹599 per team of four players. Lunch, Wi-Fi and charging are included.",
  },
  {
    q: "Is the ₹10,00,000 prize pool SPIDO's own?",
    a: "No. ₹10,00,000 is the proposed prize pool of the state-level championship that the SPIDO Rank 01 team advances to. SPIDO's top three teams receive prizes, gifts and awards on campus.",
  },
  {
    q: "What is the hackathon fee and team size?",
    a: "To be announced. For now you can register your interest and we will share details once they are confirmed.",
  },
  {
    q: "Can I bring a project I already built to the hackathon?",
    a: "No. The problem statement is revealed on event day and pre-built projects are not allowed.",
  },
  {
    q: "Are the tournaments online?",
    a: "No. Every SPIDO competition is played offline, on campus.",
  },
];
