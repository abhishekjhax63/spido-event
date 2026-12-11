// Single source of truth for SPIDO events. Edit copy, fees and facts here.
export type EventSlug = "free-fire" | "bgmi" | "hackathon" | "ai-masterclass";
export type Universe = "gaming" | "innovation";

/**
 * An official partner brand mark. The artwork is supplied as-is; all presentation
 * (glass base, metallic sweep, hover lift) lives in the PartnerLogo component, so
 * nothing ever re-colours or distorts the official logo.
 */
export interface PartnerMark {
  key: string;
  name: string;
  /** Path under /public. */
  src: string;
  /** Intrinsic pixel size — reserves space so the mark never causes layout shift. */
  w: number;
  h: number;
  /** Full-bleed square marks are clipped to a rounded app-icon tile. */
  tile?: boolean;
  /** Dark-on-light marks sit on a neutral light plate so they stay legible on dark surfaces. */
  lightPlate?: boolean;
}

/** The four supplied partner logos, centralised in public/assets/partners. */
export const PARTNER_MARKS = {
  fragnado: {
    key: "fragnado",
    name: "Fragnado eSports",
    src: "/assets/partners/fragnado.png",
    w: 512,
    h: 512,
    tile: true,
  } satisfies PartnerMark,
  buyhatke: {
    key: "buyhatke",
    name: "Buyhatke",
    src: "/assets/partners/buyhatke.png",
    w: 512,
    h: 512,
    tile: true,
  } satisfies PartnerMark,
  aws: {
    key: "aws",
    name: "AWS",
    src: "/assets/partners/aws.jpg",
    w: 1200,
    h: 700,
    lightPlate: true,
  } satisfies PartnerMark,
  fireblaze: {
    key: "fireblaze",
    name: "Fireblaze",
    src: "/assets/partners/fireblaze.svg",
    w: 100,
    h: 100,
    tile: true,
  } satisfies PartnerMark,
} as const;

/** Official brand marks. Names are never replaced with an invented sponsorship claim. */
export interface PartnerEntry {
  name: string;
  focus: string;
  universe: Universe;
  mark: PartnerMark;
}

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
  partner?: { name: string; role: string; marks: PartnerMark[] };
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
    cta: "Register Squad",
    partner: {
      name: "Fragnado eSports",
      role: "Proposed gaming partner · subject to approval",
      marks: [PARTNER_MARKS.fragnado],
    },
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
    cta: "Register Squad",
    partner: {
      name: "Fragnado eSports",
      role: "Proposed gaming partner · subject to approval",
      marks: [PARTNER_MARKS.fragnado],
    },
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
    cta: "Register Now",
    partner: {
      name: "Buyhatke",
      role: "Proposed hackathon partner · subject to approval",
      marks: [PARTNER_MARKS.buyhatke],
    },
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
    cta: "Join Masterclass",
    partner: {
      name: "Fireblaze · AWS",
      role: "Proposed learning and technology partners · subject to approval",
      marks: [PARTNER_MARKS.fireblaze, PARTNER_MARKS.aws],
    },
  },
];

export const getEvent = (slug: string): SpidoEvent | undefined =>
  EVENTS.find((e) => e.slug === slug);

/** Shared gaming facilities, shown once across both tournaments. */
export const GAMING_FACILITIES = [
  { icon: "wifi", label: "Free Wi-Fi" },
  { icon: "lunch", label: "Lunch included" },
  { icon: "charging", label: "Charging points" },
  { icon: "arena", label: "Competitive gaming experience" },
] as const;

/** Rewards, kept separate from the facilities so each idea stays legible. */
export const GAMING_REWARDS = [
  "Winner prizes for each game",
  "Gifts and awards",
  "Top three teams recognised in Free Fire and BGMI",
] as const;

/** Hackathon information grouped the way it is briefed. */
export const HACKATHON_GROUPS = [
  { label: "Event Domain", items: ["E-commerce"] },
  {
    label: "Competition Format",
    items: ["Round 01 — Ideate", "Round 02 — Build", "Round 03 — Pitch"],
  },
  {
    label: "Important Rules",
    items: [
      "The problem statement is revealed on event day",
      "No pre-built projects allowed",
      "Development must happen during the event",
    ],
  },
  {
    label: "Participant Benefits",
    items: [
      "Free Wi-Fi",
      "Food and charging facilities",
      "Exclusive merchandise for every attendee",
      "Networking opportunities",
      "Marketing exposure",
    ],
  },
  { label: "Winner Rewards", items: ["Winner prizes and goodies"] },
] as const;

export interface EventDetail {
  eligibility: string;
  format: string[];
  rules: string[];
  facilities: string[];
  /** Prize line, or null while it is not announced. */
  prize: string | null;
}

const GAMING_FORMAT = ["Squad battle royale, played offline", "Held on campus at Amity University Patna"];
const GAMING_RULES = ["Four players per team", "Offline participation only", "₹599 registration per team"];
const GAMING_PRIZE = "Prizes, gifts and awards for the top three teams in each game.";

/** Extra detail used on the individual event pages. Unknown facts stay unannounced. */
export const EVENT_DETAIL: Record<EventSlug, EventDetail> = {
  "free-fire": {
    eligibility: "Open to students. Teams of four players.",
    format: GAMING_FORMAT,
    rules: GAMING_RULES,
    facilities: GAMING_FACILITIES.map((f) => f.label),
    prize: GAMING_PRIZE,
  },
  bgmi: {
    eligibility: "Open to students. Teams of four players.",
    format: GAMING_FORMAT,
    rules: GAMING_RULES,
    facilities: GAMING_FACILITIES.map((f) => f.label),
    prize: GAMING_PRIZE,
  },
  hackathon: {
    eligibility: "Team size and eligibility: announcing soon.",
    format: ["Three rounds — Ideate, Build, Pitch", "Offline development during the event"],
    rules: [
      "Problem statement revealed on event day",
      "No pre-built projects allowed",
      "Development must happen during the event",
    ],
    facilities: ["Free Wi-Fi", "Food and charging facilities", "Exclusive merchandise"],
    prize: "Winner prizes and goodies — announcing soon.",
  },
  "ai-masterclass": {
    eligibility: "Open to all attendees. Details announcing soon.",
    format: ["Hands-on masterclass session"],
    rules: [],
    facilities: [],
    prize: null,
  },
};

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

/** Partner roster. Fragnado → Gaming, Buyhatke → E-Commerce Hackathon, AWS & Fireblaze → Technology & Learning. */
export const PARTNERS: PartnerEntry[] = [
  { name: "Fragnado eSports", focus: "Gaming Championship", universe: "gaming", mark: PARTNER_MARKS.fragnado },
  { name: "Buyhatke", focus: "E-Commerce Hackathon", universe: "innovation", mark: PARTNER_MARKS.buyhatke },
  { name: "AWS", focus: "Technology & Cloud", universe: "innovation", mark: PARTNER_MARKS.aws },
  { name: "Fireblaze", focus: "AI & Learning", universe: "innovation", mark: PARTNER_MARKS.fireblaze },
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
