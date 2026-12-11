import type { EventSlug } from "./events";

/**
 * All artwork is served from /public/assets. The paths below are the single
 * place to swap the site's cinematic imagery.
 */
const IMG = "/assets/img";

export const MEDIA = {
  city: `${IMG}/city.jpg`,
  arena: `${IMG}/arena.jpg`,
  lab: `${IMG}/lab.jpg`,
  squadFire: `${IMG}/free-fire.jpg`,
  battleground: `${IMG}/bgmi.jpg`,
  commerce: `${IMG}/commerce.jpg`,
  /** Cut-out of the SPIDO figure, transparent, for the hero drop-in. */
  hero: `${IMG}/hero.webp`,
  /** Cut-out of the SPIDO figure mid-swing, transparent, for scene transitions. */
  swing: `${IMG}/swing.webp`,
  /**
   * Full-screen hero wallpaper for the cursor reveal. One source image drives both
   * layers so the monochrome base and the colourful reveal stay pixel-aligned: the
   * base is the same frame passed through a desaturating CSS filter, the reveal is
   * the original frame.
   */
  heroFull: `${IMG}/hero-full.jpg`,
};

export const EVENT_IMAGE: Record<EventSlug, string> = {
  "free-fire": MEDIA.squadFire,
  bgmi: MEDIA.battleground,
  hackathon: MEDIA.commerce,
  "ai-masterclass": MEDIA.lab,
};
