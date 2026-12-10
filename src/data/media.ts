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
   * Hero identity pair for the cursor face reveal: the masked figure is the base
   * layer, the unmasked face is revealed through the spotlight mask. Both are
   * cropped to identical framing so the two layers stay pixel-aligned.
   */
  revealMask: `${IMG}/reveal-mask.jpg`,
  revealFace: `${IMG}/reveal-face.jpg`,
};

export const EVENT_IMAGE: Record<EventSlug, string> = {
  "free-fire": MEDIA.squadFire,
  bgmi: MEDIA.battleground,
  hackathon: MEDIA.commerce,
  "ai-masterclass": MEDIA.lab,
};
