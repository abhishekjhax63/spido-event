import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { writeFileSync, mkdirSync } from "node:fs";
import { SpiderArmorEmblem } from "./src/components/spido/Logo";
import * as E from "./src/lib/emblem";

const OUT = "/tmp/brandout";
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ *
 * 1. The full emblem, straight from the shipped React component.
 * ------------------------------------------------------------------ */
const mark = renderToStaticMarkup(<SpiderArmorEmblem title="SPIDO EVENT emblem" />);
const inner = mark
  .replace(/^<svg[^>]*>/, "")
  .replace(/<\/svg>$/, "")
  .replace('class="spido-emblem overflow-visible"', 'class="spido-emblem"');

const clean = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${E.VIEW_BOX}" role="img" aria-label="SPIDO EVENT emblem">${inner}</svg>`;
writeFileSync(`${OUT}/emblem.svg`, `${clean}\n`);

/* Chroma-backed twin used only to recover a transparent raster. */
writeFileSync(
  `${OUT}/emblem-chroma.svg`,
  `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="${E.VIEW_BOX}"><rect x="-18" y="-18" width="236" height="236" fill="#ff00ff"/>${inner}</svg>\n`,
);

/* ------------------------------------------------------------------ *
 * 2. Favicon: the same identity with the detail the eye loses below
 *    ~48px removed, and fewer, blunter blades so the silhouette holds.
 * ------------------------------------------------------------------ */
const leg = (i: number) => E.LEGS[i] ?? "";
const FLAT_LEGS = [leg(0), leg(2), leg(4), leg(6)];

const favicon = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="-17 -17 234 234" role="img" aria-label="SPIDO">
  <defs>
    <linearGradient id="fr" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cdf1ff"/><stop offset="0.24" stop-color="#3aa9f5"/>
      <stop offset="0.55" stop-color="#0b2f6e"/><stop offset="0.8" stop-color="#7fd8ff"/>
      <stop offset="1" stop-color="#12468f"/>
    </linearGradient>
    <linearGradient id="fm" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#ff4a66"/><stop offset="1" stop-color="#9a0723"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="97" fill="#05070d"/>
  <circle cx="100" cy="100" r="91" fill="url(#fr)"/>
  <circle cx="100" cy="100" r="82" fill="#0a0e16"/>
  <circle cx="100" cy="100" r="77" fill="#c4082a"/>
  <g fill="#eef3fa" stroke="#04060c" stroke-width="3" stroke-linejoin="round">
    ${FLAT_LEGS.map((d) => `<path d="${d}"/>`).join("\n    ")}
  </g>
  <path d="${E.MASK_PATH}" fill="url(#fm)" stroke="#1b0209" stroke-width="4"/>
  <path d="${E.LENS_LEFT}" fill="#f4f8ff" stroke="#17040a" stroke-width="3"/>
  <path d="${E.LENS_LEFT}" transform="${E.MASK_MIRROR}" fill="#f4f8ff" stroke="#17040a" stroke-width="3"/>
</svg>
`;
writeFileSync(`${OUT}/favicon.svg`, favicon);

/* ------------------------------------------------------------------ *
 * 3. Social card: the emblem on the festival's void, with the lockup.
 * ------------------------------------------------------------------ */
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="ogGlow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#e50932" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#e50932" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ogGlowB" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#2b9dff" stop-opacity="0.4"/>
      <stop offset="1" stop-color="#2b9dff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#05060a"/>
  <ellipse cx="880" cy="120" rx="520" ry="360" fill="url(#ogGlowB)"/>
  <ellipse cx="300" cy="560" rx="480" ry="320" fill="url(#ogGlow)"/>
  <g transform="translate(268 152) scale(1.62) translate(-100 -100)">${inner}</g>
  <g font-family="'Arial Narrow', Helvetica, Arial, sans-serif">
    <text x="648" y="248" font-size="112" font-style="italic" font-weight="700" letter-spacing="8" fill="#eef2f8">SPIDO</text>
    <text x="652" y="304" font-size="40" letter-spacing="19" fill="#9aa6ba" font-family="Menlo, monospace">EVENT</text>
    <text x="652" y="382" font-size="26" letter-spacing="1" fill="#c6cedb">Two days. Four experiences. One multiverse.</text>
    <text x="652" y="418" font-size="26" letter-spacing="1" fill="#8b95a7">Amity University Patna</text>
  </g>
  <rect x="652" y="450" width="132" height="4" fill="#e50932"/>
</svg>
`;
writeFileSync(`${OUT}/og.svg`, og);

console.log("wrote emblem.svg, emblem-chroma.svg, favicon.svg, og.svg");
