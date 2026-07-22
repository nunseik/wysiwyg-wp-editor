// Decoration preset generators for BCG title banners.
//
// Decorations sit around/behind the subject illustration (the illustration lives
// on the right half of the canvas, roughly centred at x≈760, y≈256). Each
// generator returns a full-canvas (1024x512) SVG overlay string, or "" for none.
// The template paints this on a layer *behind* the illustration.

import { SPARKLE_PATH } from "./backgrounds.js";

const W = 1024;
const H = 512;

function layer(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>`;
}

function sparkle(x, y, size, color, opacity) {
  return `<g transform="translate(${x} ${y}) scale(${size / 24})" fill="${color}" opacity="${opacity}"><path d="${SPARKLE_PATH}"/></g>`;
}

/**
 * @param {object|null} dec semantic decoration descriptor ({type, color, ...}) or null
 * @returns {string} SVG overlay ("" when no decoration)
 */
export function buildDecoration(dec) {
  if (!dec || !dec.type || dec.type === "none") return "";
  const type = dec.type;
  const color = dec.color || "#FFFFFF";

  switch (type) {
    case "scatter-stars": {
      // Punchy sparkles of varied size scattered around the illustration.
      const pts = [
        [612, 96, 26, 0.95], [928, 150, 30, 0.95], [690, 300, 16, 0.8],
        [980, 330, 18, 0.85], [600, 400, 20, 0.9], [860, 430, 14, 0.7],
        [940, 250, 10, 0.6],
      ];
      const dots = [
        [660, 180, 3.2, 0.7], [900, 100, 2.6, 0.6], [720, 420, 2.6, 0.6],
        [1000, 420, 3, 0.6], [640, 260, 2.2, 0.5], [860, 200, 2.2, 0.5],
      ];
      const inner =
        pts.map(([x, y, s, o]) => sparkle(x, y, s, color, o)).join("") +
        dots.map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/>`).join("");
      return layer(inner);
    }

    case "halo-ring": {
      // Concentric rings behind the top of the illustration (Sociology target).
      const cx = dec.cx ?? 762;
      const cy = dec.cy ?? 150;
      const inner = `
        <circle cx="${cx}" cy="${cy}" r="96" fill="none" stroke="${color}" stroke-width="26" opacity="0.5"/>
        <circle cx="${cx}" cy="${cy}" r="140" fill="none" stroke="${color}" stroke-width="16" opacity="0.28"/>`;
      return layer(inner);
    }

    case "dots": {
      const pts = [
        [620, 120, 6], [960, 140, 8], [680, 380, 7], [980, 380, 6],
        [600, 260, 5], [900, 90, 5], [1000, 280, 6], [720, 460, 5],
      ];
      const inner = pts
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${dec.opacity ?? 0.5}"/>`)
        .join("");
      return layer(inner);
    }

    case "accent-shapes": {
      // Soft floating arcs framing the subject (top-right + bottom-left).
      const o = dec.opacity ?? 0.9;
      const inner = `
        <path d="M900 60c60 20 96 70 92 140" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="round" opacity="${o}"/>
        <path d="M604 470c-56-14-92-64-88-132" fill="none" stroke="${color}" stroke-width="20" stroke-linecap="round" opacity="${o}"/>
        <circle cx="980" cy="360" r="10" fill="${color}" opacity="${o}"/>
        <circle cx="600" cy="120" r="8" fill="${color}" opacity="${o}"/>`;
      return layer(inner);
    }

    case "accent-blob": {
      const cx = dec.cx ?? 762;
      const cy = dec.cy ?? 256;
      const inner = `<g transform="translate(${cx} ${cy})"><path fill="${color}" opacity="${dec.opacity ?? 0.35}"
          transform="translate(-190 -190)"
          d="M190 20c70 8 130 44 150 120s-12 170-80 210-180 44-250-16-84-180-30-260 140-62 210-54Z"/></g>`;
      return layer(inner);
    }

    case "brackets": {
      // Corner framing brackets around the illustration box.
      const x0 = dec.x0 ?? 590, y0 = dec.y0 ?? 96, x1 = dec.x1 ?? 986, y1 = dec.y1 ?? 416;
      const L = 46, sw = dec.width ?? 10, o = dec.opacity ?? 0.9;
      const s = `stroke="${color}" stroke-width="${sw}" fill="none" stroke-linecap="round" opacity="${o}"`;
      const inner = `
        <path d="M${x0} ${y0 + L} V${y0} H${x0 + L}" ${s}/>
        <path d="M${x1 - L} ${y0} H${x1} V${y0 + L}" ${s}/>
        <path d="M${x1} ${y1 - L} V${y1} H${x1 - L}" ${s}/>
        <path d="M${x0 + L} ${y1} H${x0} V${y1 - L}" ${s}/>`;
      return layer(inner);
    }

    default:
      return "";
  }
}

export const DECORATION_TYPES = [
  "none",
  "scatter-stars",
  "halo-ring",
  "dots",
  "accent-shapes",
  "accent-blob",
  "brackets",
];
