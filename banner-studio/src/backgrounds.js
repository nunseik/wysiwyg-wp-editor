// Background preset generators for BCG title banners.
//
// Every background is raster-free (CSS + SVG only), so it scales cleanly and
// needs no asset files. Each generator returns:
//   { css, svg }
//   - css: a CSS `background` value applied to the base layer (.bg)
//   - svg: an absolutely-positioned full-canvas SVG overlay string ("" if none)
//
// The canvas is 1024x512. Pattern/filter ids are namespaced with `bg-` so they
// don't collide with decoration or illustration ids on the same page.

const W = 1024;
const H = 512;

const DENSITY = { low: 46, med: 34, high: 24 };
const tile = (d) => DENSITY[d] || DENSITY.med;

/** Lighten (amt>0, toward white) or darken (amt<0, toward black) a hex colour. */
function shade(hex, amt) {
  let h = String(hex).replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const mix = (c) => Math.round(c + (t - c) * p);
  const r = mix((n >> 16) & 255), g = mix((n >> 8) & 255), b = mix(n & 255);
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

function layer(inner, attrs = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" ${attrs}>${inner}</svg>`;
}

/** A 24x24 four-point sparkle centred at (0,0)-(24,24). */
export const SPARKLE_PATH =
  "M12 0c1 7 4 11 12 12-8 1-11 5-12 12-1-7-4-11-12-12 8-1 11-5 12-12Z";

/**
 * @param {object} bg semantic background descriptor from a theme/config
 * @param {string} bg.type solid|linear-gradient|radial-gradient|dots|stars|stripes|grid|blob|paper
 * @returns {{css:string, svg:string}}
 */
export function buildBackground(bg = {}) {
  const type = bg.type || "solid";
  const colors = bg.colors && bg.colors.length ? bg.colors : ["#FFFFFF"];
  const c0 = colors[0];
  const c1 = colors[1] || colors[0];

  switch (type) {
    case "solid":
      return { css: c0, svg: "" };

    case "linear-gradient": {
      const angle = bg.angle ?? 165;
      return { css: `linear-gradient(${angle}deg, ${c0}, ${c1})`, svg: "" };
    }

    case "radial-gradient": {
      const at = bg.at || "70% 35%";
      return { css: `radial-gradient(120% 120% at ${at}, ${c0}, ${c1})`, svg: "" };
    }

    case "dots": {
      const t = tile(bg.density);
      const dot = bg.dot || "rgba(0,0,0,0.08)";
      const r = bg.r || 2.4;
      const inner = `<defs><pattern id="bg-dots" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
          <circle cx="${t / 2}" cy="${t / 2}" r="${r}" fill="${dot}"/>
        </pattern></defs><rect width="${W}" height="${H}" fill="url(#bg-dots)"/>`;
      return { css: c0, svg: layer(inner) };
    }

    case "stars": {
      // Sparse, subtle star field across the whole canvas (the punchy accent
      // sparkles near the illustration are a decoration, not this).
      const star = bg.star || "#FFFFFF";
      const t = tile(bg.density) + 24;
      const s = 8; // sparkle draw size
      const inner = `<defs><pattern id="bg-stars" width="${t}" height="${t}" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
          <g transform="translate(${t * 0.28} ${t * 0.22}) scale(${s / 24})" fill="${star}" opacity="0.55"><path d="${SPARKLE_PATH}"/></g>
          <circle cx="${t * 0.75}" cy="${t * 0.7}" r="1.6" fill="${star}" opacity="0.35"/>
          <circle cx="${t * 0.15}" cy="${t * 0.82}" r="1.1" fill="${star}" opacity="0.25"/>
        </pattern></defs><rect width="${W}" height="${H}" fill="url(#bg-stars)"/>`;
      return { css: c0, svg: layer(inner) };
    }

    case "stripes": {
      const t = bg.width || 28;
      const line = bg.line || "rgba(0,0,0,0.05)";
      const inner = `<defs><pattern id="bg-stripes" width="${t}" height="${t}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="${t / 2}" height="${t}" fill="${line}"/>
        </pattern></defs><rect width="${W}" height="${H}" fill="url(#bg-stripes)"/>`;
      return { css: c0, svg: layer(inner) };
    }

    case "grid": {
      const t = bg.gridSize || 40;
      const line = bg.line || "rgba(255,255,255,0.12)";
      const inner = `<defs><pattern id="bg-grid" width="${t}" height="${t}" patternUnits="userSpaceOnUse">
          <path d="M ${t} 0 L 0 0 0 ${t}" fill="none" stroke="${line}" stroke-width="1"/>
        </pattern></defs><rect width="${W}" height="${H}" fill="url(#bg-grid)"/>`;
      return { css: c0, svg: layer(inner) };
    }

    case "blob": {
      // Large soft organic shape anchored to the right, behind the illustration.
      const color = bg.color || c1;
      const inner = `<g transform="translate(560 -40)"><path fill="${color}" opacity="${bg.opacity ?? 1}"
          d="M300 40c90 20 170 60 180 160s-40 210-140 250-250 40-320-40-70-220 0-320 190-90 280-50Z"/></g>`;
      return { css: c0, svg: layer(inner) };
    }

    case "clouds": {
      // Big, bold cumulus banks over a navy radial glow (Digital Marketing
      // reference). Two distinct layers — a darker BACK layer and a lighter
      // FRONT layer — so overlaps read as depth. Each cloud is a union of
      // overlapping circles drawn as ONE group, so group-opacity flattens the
      // overlaps (no muddy alpha build-up). Edges are only lightly feathered,
      // not heavily blurred, so the clouds stay crisp. Fills are lighter *navy*
      // (same hue as the base), never a blue-white tint.
      // Colours: `colors[0]` is the dark sky at the corners; the front cloud
      // colour is the one thing you usually recolour (studio's 2nd picker →
      // `bg.cloud`). The back layer and the base glow derive from those two so
      // the depth + gradient stay coherent at any hue — override explicitly
      // (`cloudFar`, `glow`) only when you want to.
      const edge = c0;                                    // dark base at the corners
      const front = bg.cloud || bg.color || "#233C64";    // main (front) cloud colour
      const back = bg.cloudFar || shade(front, -0.4);     // darker back layer
      const glow = bg.glow || colors[1] || shade(edge, 0.16); // lighter navy behind the subject
      const at = bg.at || "64% 38%";

      // Each cloud = list of [cx, cy, r] circles whose union reads as one puff.
      const frontClouds = bg.frontClouds || [
        // big bank behind the funnel top / falling shapes
        [[565, 215, 82], [665, 165, 98], [770, 150, 104], [872, 168, 95], [955, 208, 80]],
        // cloud entering from the right edge
        [[1016, 150, 96], [1040, 272, 90]],
        // large bottom bank the funnel sits on (tall bump is center-right)
        [[180, 505, 135], [360, 486, 140], [540, 430, 162], [706, 470, 140], [884, 452, 150], [1012, 496, 122]],
      ];
      const backClouds = bg.backClouds || [
        [[712, 150, 140], [900, 202, 138]],
        [[440, 512, 182], [760, 512, 178], [1008, 448, 150]],
      ];

      const cloud = (list) => list.map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`).join("");
      const group = (clouds, fill, op) =>
        clouds.map((c) => `<g fill="${fill}" opacity="${op}">${cloud(c)}</g>`).join("");

      const inner = `<defs>
          <filter id="bg-cloud-back" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${bg.blurFar ?? 4}"/></filter>
          <filter id="bg-cloud-front" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${bg.blur ?? 2}"/></filter>
        </defs>
        <g filter="url(#bg-cloud-back)">${group(backClouds, back, bg.farOpacity ?? 0.7)}</g>
        <g filter="url(#bg-cloud-front)">${group(frontClouds, front, bg.nearOpacity ?? 0.85)}</g>`;
      return { css: `radial-gradient(130% 125% at ${at}, ${glow}, ${edge})`, svg: layer(inner) };
    }

    case "organic": {
      // Soft, modern "SaaS" light background: a near-white base with large,
      // gently-blurred organic tint shapes sweeping the right + bottom (Nutrition
      // reference). Two layers — a wide low wave and a blob behind the subject.
      // `colors[0]` = base, `colors[1]`/`color` = tint; the wave is a lighter
      // shade of the tint. All shapes are recolourable via those two colours.
      const base = c0;
      const tint = colors[1] || bg.color || "#E7F0D8";
      const tint2 = bg.tint2 || shade(tint, 0.45);
      const blur = bg.blur ?? 6;
      const wave = bg.wave ||
        "M-40 320 C 200 264 430 372 690 328 C 862 299 980 348 1064 312 L1064 560 L-40 560 Z";
      const shapes = `
        <g fill="${tint2}" opacity="${bg.op2 ?? 0.8}"><path d="${wave}"/></g>
        <g fill="${tint}" opacity="${bg.op1 ?? 0.9}"><ellipse cx="${bg.cx ?? 824}" cy="${bg.cy ?? 300}" rx="${bg.rx ?? 336}" ry="${bg.ry ?? 292}"/></g>`;
      const inner = `<defs><filter id="bg-organic" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${blur}"/></filter></defs>
        <g filter="url(#bg-organic)">${shapes}</g>`;
      return { css: base, svg: layer(inner) };
    }

    case "paper": {
      // Paper grain via feTurbulence, desaturated and laid over the base at low
      // opacity so it reads as a subtle texture (Physics reference).
      const grain = bg.grain ?? 0.5;
      const op = Math.min(0.22, Math.max(0.05, grain * 0.22)).toFixed(3);
      const inner = `<defs><filter id="bg-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="n"/>
          <feColorMatrix in="n" type="saturate" values="0"/>
        </filter></defs>
        <rect width="${W}" height="${H}" filter="url(#bg-grain)" opacity="${op}"/>`;
      return { css: c0, svg: layer(inner) };
    }

    default:
      return { css: c0, svg: "" };
  }
}

export const BACKGROUND_TYPES = [
  "solid",
  "linear-gradient",
  "radial-gradient",
  "dots",
  "stars",
  "stripes",
  "grid",
  "blob",
  "clouds",
  "organic",
  "paper",
];
