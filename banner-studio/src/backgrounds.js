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
  "paper",
];
