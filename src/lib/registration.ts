import { z } from "zod";
import { getEvent, type EventSlug } from "@/data/events";

// Registration rules. Backend and payment are not wired yet: these pure
// functions are the contract a future submit handler should reuse.
export const PLAYERS_PER_TEAM = 4;

const mobile = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number");

export const teamSchema = z.object({
  teamName: z
    .string()
    .trim()
    .min(2, "Team name is required")
    .max(40, "Keep it under 40 characters"),
  captainName: z.string().trim().min(2, "Captain name is required").max(60),
  email: z.string().trim().email("Enter a valid email address").max(120),
  mobile,
  institution: z.string().trim().min(2, "Institution is required").max(120),
});

export const playerSchema = z.object({
  name: z.string().trim().min(2, "Player name is required").max(60),
  ign: z.string().trim().min(2, "In-game name is required").max(40),
  uid: z
    .string()
    .trim()
    .regex(/^\d{5,14}$/, "Game UID should be 5 to 14 digits"),
});

export const playersSchema = z
  .array(playerSchema)
  .length(PLAYERS_PER_TEAM, `Exactly ${PLAYERS_PER_TEAM} players are required`);

export const interestSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(60),
  email: z.string().trim().email("Enter a valid email address").max(120),
  mobile,
  institution: z.string().trim().min(2, "Institution is required").max(120),
});

export type TeamDetails = z.infer<typeof teamSchema>;
export type PlayerDetails = z.infer<typeof playerSchema>;
export type InterestDetails = z.infer<typeof interestSchema>;

export type RegistrationFlow = "team" | "interest";

export const flowFor = (slug: EventSlug): RegistrationFlow => getEvent(slug)?.kind ?? "interest";

/** Steps shown for an event. Paid squads end at the payment preview; interest forms end at review. */
export const stepsFor = (slug: EventSlug): string[] =>
  flowFor(slug) === "team"
    ? ["Select Event", "Team Details", "Player Details", "Review", "Payment"]
    : ["Select Event", "Your Details", "Review"];

/** Amount due in rupees, or null when the event has no confirmed fee. */
export const amountDue = (slug: EventSlug): number | null => getEvent(slug)?.fee ?? null;

export const formatInr = (n: number): string => `₹${n.toLocaleString("en-IN")}`;

/** Flattens zod issues into { "path.to.field": message }. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
