/**
 * Hall of Champions data.
 *
 * Edit this file after the event to publish results: add rows to the arrays
 * below, in rank order. While an array is empty the site shows
 * "The arena awaits its champions". Never add placeholder teams.
 */
export interface GamingRow {
  team: string;
  matches: number;
  eliminations: number;
  points: number;
}

export interface HackathonRow {
  team: string;
  project: string;
  /** Scores for Round 01, Round 02 and Round 03. */
  rounds: [number, number, number];
  total: number;
}

export const LEADERBOARD: {
  "free-fire": GamingRow[];
  bgmi: GamingRow[];
  hackathon: HackathonRow[];
} = {
  "free-fire": [],
  bgmi: [],
  hackathon: [],
};

export type LeaderboardCategory = keyof typeof LEADERBOARD;

export const LEADERBOARD_CATEGORIES: { id: LeaderboardCategory; label: string }[] = [
  { id: "free-fire", label: "Free Fire" },
  { id: "bgmi", label: "BGMI" },
  { id: "hackathon", label: "Hackathon" },
];
