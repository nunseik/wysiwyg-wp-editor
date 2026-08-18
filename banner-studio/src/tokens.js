// Palette + themes for Class Central BCG title/hero banners.
//
// This is the single source of truth for brand colour. Values are transcribed
// verbatim from Class Central's palette sheets (the grouped hex swatches and the
// Brand / Extended illustration palettes). Pure data + pure helpers only — no
// Node built-ins — so this module is safe to import in Node (resolve.js) or in a
// browser bundle later.

// ---------------------------------------------------------------------------
// Palette ramps (from the hex swatch sheet)
// ---------------------------------------------------------------------------
export const palette = {
  base: { white: "#FFFFFF", navy: "#06213D", navyDeep: "#02172C" },
  gray: { 50: "#F4F4F4", 100: "#EDEDED", 200: "#DFDFDF", 400: "#A7A7A7", 600: "#747474" },
  blue: { 50: "#F0F9FF", 100: "#D0EDFF", 400: "#3A62DB", 500: "#2348BC", 600: "#1A3389", accent: "#0D4DF1" },
  orange: { 50: "#FFF8EC", 100: "#FFEDD0", 200: "#FFE3B6", 300: "#FFC871", 500: "#FF9F06", accent: "#FFB72F" },
  teal: { 50: "#E5FFF7", 100: "#CCFEF0", 200: "#A4F7DF", 400: "#39D1A6", 500: "#2BAA85", accent: "#68E5C6" },
  red: { 50: "#FFEDED", 100: "#FFD3D3", 200: "#FF9C9C", 400: "#E06565", 500: "#C93B3B", accent: "#FF6A6A" },
  // Periwinkle set (from the BCG 2025 Q3 reference banners).
  periwinkle: { bg: "#D8DEFF", mid: "#7187FF", ink: "#101435" },
  // Dark title inks seen across the references (Physics charcoal, Sociology brown).
  ink: { charcoal: "#2B2B2B", brown: "#2B1A17" },
  // A warm paper tone for textured backgrounds (Physics reference).
  paper: "#E7DECB",
};

// ---------------------------------------------------------------------------
// Illustration palettes — pastel + saturated pairs (Brand / Extended sheets).
// Used for multi-tone illustration fills, e.g. Sociology's coral + blue crowd.
// Expressed with authoritative ramp hexes: [pastel, saturated].
// ---------------------------------------------------------------------------
export const illustrationPairs = {
  blue: [palette.blue[100], palette.blue[400]],
  navy: [palette.blue[100], palette.blue[600]],
  orange: [palette.orange[200], palette.orange[500]],
  teal: [palette.teal[200], palette.teal[500]],
  red: [palette.red[100], palette.red[400]],
  coralBlue: [palette.red[400], palette.blue[500]], // duotone (Sociology)
  mono: ["#FFFFFF"],
  charcoal: [palette.ink.charcoal],
};

// ---------------------------------------------------------------------------
// Named themes — bundle {background, tag, title colour, wordmark variant,
// illustration tint, decoration} so choosing a topic look is one selection.
// A theme's `background`/`decoration` are semantic descriptors; backgrounds.js
// and decorations.js turn them into CSS/SVG at render time.
// ---------------------------------------------------------------------------
export const themes = {
  // Astronomy reference
  "space-navy": {
    label: "Space navy",
    background: { type: "stars", colors: [palette.base.navyDeep], star: "#FFFFFF", density: "med" },
    tag: { bg: palette.blue[400], fg: "#FFFFFF" },
    titleColor: "#FFFFFF",
    wordmark: "light",
    illustrationTint: ["#FFFFFF"],
    decoration: { type: "scatter-stars", color: "#FFFFFF" },
  },
  // Physics reference
  "paper-red": {
    label: "Paper / red",
    background: { type: "paper", colors: [palette.paper], grain: 0.5 },
    tag: { bg: palette.red[500], fg: "#FFFFFF" },
    titleColor: palette.ink.charcoal,
    wordmark: "dark",
    illustrationTint: [palette.red[500]],
    decoration: { type: "accent-shapes", color: palette.ink.charcoal },
  },
  // Sociology reference
  "soft-coral-blue": {
    label: "Soft coral / blue",
    background: { type: "linear-gradient", colors: ["#FFFFFF", palette.red[50]], angle: 165 },
    tag: { bg: palette.blue[500], fg: "#FFFFFF" },
    titleColor: palette.ink.brown,
    wordmark: "dark",
    illustrationTint: illustrationPairs.coralBlue,
    decoration: { type: "halo-ring", color: palette.red[100] },
  },
  // Extra presets spanning the palette
  "midnight-dots": {
    label: "Midnight dots",
    background: { type: "dots", colors: [palette.base.navy], dot: "rgba(255,255,255,0.10)", density: "med" },
    tag: { bg: palette.blue[400], fg: "#FFFFFF" },
    titleColor: "#FFFFFF",
    wordmark: "light",
    illustrationTint: ["#FFFFFF"],
    decoration: null,
  },
  "sky-blue": {
    label: "Sky blue",
    background: { type: "linear-gradient", colors: [palette.blue[50], palette.blue[100]], angle: 165 },
    tag: { bg: palette.blue[500], fg: "#FFFFFF" },
    titleColor: palette.blue[600],
    wordmark: "dark",
    illustrationTint: illustrationPairs.blue,
    decoration: { type: "dots", color: palette.blue[400] },
  },
  "sunrise-orange": {
    label: "Sunrise orange",
    background: { type: "radial-gradient", colors: [palette.orange[50], palette.orange[100]] },
    tag: { bg: palette.orange[500], fg: "#FFFFFF" },
    titleColor: palette.ink.charcoal,
    wordmark: "dark",
    illustrationTint: illustrationPairs.orange,
    decoration: { type: "accent-shapes", color: palette.orange[300] },
  },
  "mint-teal": {
    label: "Mint teal",
    background: { type: "linear-gradient", colors: [palette.teal[50], palette.teal[100]], angle: 165 },
    tag: { bg: palette.teal[500], fg: "#FFFFFF" },
    titleColor: palette.ink.charcoal,
    wordmark: "dark",
    illustrationTint: illustrationPairs.teal,
    decoration: { type: "blob", color: palette.teal[200] },
  },
  "blueprint": {
    label: "Blueprint",
    background: { type: "grid", colors: [palette.blue[600]], line: "rgba(255,255,255,0.12)" },
    tag: { bg: palette.orange[500], fg: "#FFFFFF" },
    titleColor: "#FFFFFF",
    wordmark: "light",
    illustrationTint: ["#FFFFFF"],
    decoration: null,
  },
  // Nutrition reference — fresh, light, sage-green
  "fresh-green": {
    label: "Fresh green",
    background: { type: "organic", colors: ["#FCFDF9", "#E7F0D8"] },
    tag: { bg: "#84B84E", fg: "#FFFFFF" },
    titleColor: "#12314F",
    wordmark: "dark",
    illustrationTint: ["#5FA046"],
    decoration: { type: "markers", color: "#8FBF5C" },
  },
  // Language BCG look — warm cream paper, red tag, navy title, with a faint
  // landmark roundel behind a flag-filled country map (Mandarin Chinese ref).
  "language-paper": {
    label: "Language / paper",
    background: { type: "solid", colors: ["#FBF1E5"] },
    // Tag colour is meant to echo the flag/map of the language (like the
    // Mandarin banner's red tag ↔ red flag) — override per banner. Default is a
    // calm Aegean blue that sits well on cream.
    tag: { bg: "#155187", fg: "#FFFFFF" },
    titleColor: palette.base.navy,
    wordmark: "dark",
    illustrationTint: ["#0D5EAF"],
    decoration: { type: "landmark", landmark: "parthenon", color: "#CDB98F", disc: "#F1E7D3", strokeWidth: 11 },
  },
  // AI Governance look — dark navy with a faint teal dot field. Teal carries the
  // trust/safety read for policy-and-ethics topics.
  "navy-teal": {
    label: "Navy / teal",
    background: { type: "dots", colors: [palette.base.navy], dot: "rgba(104,229,198,0.16)", density: "med" },
    tag: { bg: palette.teal[500], fg: "#FFFFFF" },
    titleColor: "#FFFFFF",
    wordmark: "light",
    illustrationTint: ["#FFFFFF", palette.teal.accent],
    decoration: null,
  },
  // BCG 2025 Q3 reference look (reference.svg)
  "periwinkle": {
    label: "Periwinkle",
    background: { type: "blob", colors: [palette.periwinkle.bg], color: palette.periwinkle.mid },
    tag: { bg: palette.periwinkle.mid, fg: palette.periwinkle.ink },
    titleColor: palette.periwinkle.ink,
    wordmark: "dark",
    illustrationTint: [palette.periwinkle.ink],
    decoration: null,
  },
};

export const DEFAULT_THEME = "space-navy";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Relative luminance (0=black,1=white) of a #rrggbb / #rgb hex. */
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const f = (c) => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export function hexToRgb(hex) {
  let h = String(hex).replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Choose "light" or "dark" wordmark for a background colour. */
export function wordmarkForBackground(bgHex) {
  return luminance(bgHex) < 0.5 ? "light" : "dark";
}

/**
 * Merge a named theme with a user config's inline overrides into one resolved
 * (still-semantic) theme. Does NOT touch the filesystem or build SVG — that is
 * resolve.js's job. Unknown theme names fall back to DEFAULT_THEME.
 *
 * @param {object} userConfig - { theme?, background?, tag?, titleColor?, wordmark?, illustrationTint?, decoration? }
 * @returns {object} resolved theme
 */
export function resolveTheme(userConfig = {}) {
  const base =
    typeof userConfig.theme === "object" && userConfig.theme
      ? userConfig.theme
      : themes[userConfig.theme] || themes[DEFAULT_THEME];

  const resolved = {
    background: { ...base.background, ...(userConfig.background || {}) },
    tag: { ...base.tag, ...(userConfig.tag || {}) },
    titleColor: userConfig.titleColor || base.titleColor,
    wordmark: userConfig.wordmark || base.wordmark || "auto",
    illustrationTint: userConfig.illustrationTint || base.illustrationTint || ["#FFFFFF"],
    decoration:
      userConfig.decoration === null
        ? null
        : userConfig.decoration
        ? { ...(base.decoration || {}), ...userConfig.decoration }
        : base.decoration || null,
  };

  // Resolve an "auto" wordmark from the primary background colour.
  if (resolved.wordmark === "auto") {
    const bg = (resolved.background.colors && resolved.background.colors[0]) || "#FFFFFF";
    resolved.wordmark = wordmarkForBackground(bg);
  }
  return resolved;
}
