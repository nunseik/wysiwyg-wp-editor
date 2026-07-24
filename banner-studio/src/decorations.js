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

    case "confetti": {
      // Multi-colour mini shapes (triangles, squares, dots) + faint sparkles
      // scattered across the right two-thirds — ambient "marketing" motion.
      const colors = dec.colors || ["#6FE7C8", "#FFB72F", "#7FA8F5", "#B9D4FF", "#FBE3B4", "#FFFFFF"];
      const c = (i) => colors[i % colors.length];
      // [x, y, kind, size, rot, opacity, colorIndex]
      // Kept right of / below the title box (x>~610 unless y>420) so the
      // headline stays clean.
      const items = [
        [980, 120, "tri", 12, 20, 0.6, 3], [1000, 250, "sq", 9, -14, 0.55, 1],
        [960, 300, "tri", 8, -10, 0.5, 0], [1010, 180, "sq", 7, 15, 0.45, 4],
        [900, 430, "dot", 5, 0, 0.55, 3], [1005, 360, "dot", 3.5, 0, 0.5, 0],
        [640, 140, "dot", 3.5, 0, 0.5, 5], [970, 470, "dot", 3, 0, 0.45, 2],
        [612, 440, "dot", 4, 0, 0.5, 2], [700, 476, "sq", 8, 24, 0.45, 3],
      ];
      const sparks = [
        [1000, 190, 10, 0.6], [880, 470, 11, 0.65], [744, 452, 9, 0.55],
        [636, 336, 10, 0.6], [960, 140, 8, 0.5],
      ];
      const shape = (x, y, kind, s, rot, o, ci) => {
        const fill = c(ci), t = `transform="rotate(${rot} ${x} ${y})"`;
        if (kind === "tri") return `<path d="M${x} ${y - s} ${x + s} ${y + s} ${x - s} ${y + s} Z" fill="${fill}" opacity="${o}" ${t}/>`;
        if (kind === "sq") return `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="2" fill="${fill}" opacity="${o}" ${t}/>`;
        return `<circle cx="${x}" cy="${y}" r="${s}" fill="${fill}" opacity="${o}"/>`;
      };
      const inner =
        items.map((a) => shape(...a)).join("") +
        sparks.map(([x, y, s, o]) => sparkle(x, y, s, dec.spark || "#FFFFFF", o)).join("");
      return layer(inner);
    }

    case "markers": {
      // Tidy accent marks around the subject: a dot grid, plus-signs, and ring
      // outlines (Nutrition reference). Single colour; positions overridable.
      const sw = dec.width ?? 3;
      const gx = dec.gridX ?? 556, gy = dec.gridY ?? 104, gap = dec.gap ?? 22, r = dec.dot ?? 3.4;
      let grid = "";
      for (let i = 0; i < (dec.rows ?? 3); i++)
        for (let j = 0; j < (dec.cols ?? 3); j++)
          grid += `<circle cx="${gx + j * gap}" cy="${gy + i * gap}" r="${r}" fill="${color}"/>`;
      const plus = (dec.plus || [[792, 96, 9], [986, 118, 8], [946, 250, 7], [890, 430, 8]])
        .map(([x, y, s]) => `<path d="M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/>`)
        .join("");
      const rings = (dec.rings || [[770, 250, 9], [1000, 330, 8], [560, 372, 10], [630, 430, 7]])
        .map(([x, y, rr]) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${color}" stroke-width="${sw}"/>`)
        .join("");
      return layer(grid + plus + rings);
    }

    case "landmark": {
      // A big, faint disc behind the subject holding a tinted landmark
      // silhouette (Mandarin-style: Great Wall / Parthenon roundel). The art
      // (`dec.art`, inner SVG markup with fills already stripped) is inlined by
      // resolve.js from assets/landmarks/. Clipped to the disc so it never
      // spills. Sits behind the hero illustration on the decoration layer.
      const cx = dec.cx ?? 545, cy = dec.cy ?? 250, r = dec.r ?? 214;
      const disc = dec.disc || "#EFE7D7";              // faint roundel fill
      const artColor = dec.artColor || color;          // silhouette tint
      const vb = dec.viewBox || [0, 0, 1200, 1200];
      const [vx, vy, vw, vh] = vb;
      const size = dec.size ?? 372;                    // rendered art box (px)
      const s = size / Math.max(vw, vh);
      const ax = dec.artX ?? cx, ay = dec.artY ?? cy;  // where the art centres
      const tx = ax - s * (vx + vw / 2), ty = ay - s * (vy + vh / 2);
      const cid = "dec-landmark-clip";
      // Optional stroke thickens the silhouette's line-work (the source art is
      // fill-based line-art, so we outline it in the same colour). strokeWidth is
      // in art-viewBox units, so it scales with `size`.
      const sw = dec.strokeWidth ?? 0;
      const strokeAttrs =
        sw > 0 ? ` stroke="${artColor}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"` : "";
      const inner = `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${disc}" opacity="${dec.discOpacity ?? 1}"/>
        <clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
        <g clip-path="url(#${cid})"><g transform="translate(${tx} ${ty}) scale(${s})"
           fill="${artColor}"${strokeAttrs} opacity="${dec.artOpacity ?? 1}">${dec.art || ""}</g></g>`;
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
  "confetti",
  "markers",
  "landmark",
  "brackets",
];
