# BCG Banner Studio

Compose Class Central **Best Courses Guide title banners** (1024×512) — the
`BEST COURSES` tag + topic name on the left, a subject illustration on the right,
the `class central` wordmark bottom-left, over a themed background with optional
decoration. Preview live, export a PNG for WordPress.

> This is a **separate tool** from `../banner-tool/`, which frames course
> *screenshots*. This one makes the guide's **title/hero** banner. The rendering
> engine (headless Chrome via `playwright-core`) follows the same proven pattern.

## One template, two drivers
There is a single source of layout — `banner.html`, which renders from a resolved
`window.CONFIG`. Both the **studio** (live preview iframe) and the **exporter**
(headless-Chrome screenshot) render that same page, so **what you preview is
exactly what you export**.

---

## Quick start

```bash
cd banner-studio
npm install              # one dependency: playwright-core (uses your installed Chrome)
```

**Studio (interactive):**
```bash
npm run studio           # → http://localhost:4321/
```
Pick a topic, theme, illustration, background, decoration → live preview → **Export PNG**.
"Copy config" gives you JSON to save for the CLI.

**CLI (batch / reproducible):**
```bash
node src/cli.js examples/astronomy.json          # one banner
node src/cli.js examples/batch.json              # a manifest of banners
node src/cli.js --title "Astronomy" --theme space-navy   # ad-hoc, no file
```
PNGs land in `output/` as `<prefix>-<slug>.png` (prefix defaults to `bcg`).

Options: `--only slug1,slug2` · `--scale 1|2` · `--out <dir>`.
Default export is **2×** (2048×1024, crisp); use `--scale 1` for exactly 1024×512.

---

## Config schema

A config is a small JSON object. Everything except `title` is optional.

```jsonc
{
  "title": "Astronomy",            // the big title (auto-shrinks/wraps to fit)
  "theme": "space-navy",           // named theme (see below) or an inline theme object
  "illustration": "astronomy",     // library key, "auto from title" if omitted,
                                   //   OR a path ("./art/x.svg") / data: URI for custom art
  "tag": { "text": "BEST COURSES" },

  // optional overrides of the theme:
  "background": { "type": "stars", "colors": ["#02172C"], "star": "#FFFFFF" },
  "decoration": { "type": "scatter-stars", "color": "#FFFFFF" },   // or null for none
  "titleColor": "#FFFFFF",
  "illustrationTint": ["#FFFFFF"],       // [tone-1] or [tone-1, tone-2] for duotone art
  "illustrationScale": 1,
  "wordmark": "light"                    // light | dark | auto
}
```

**Batch manifest** (array, or object with `banners`):
```jsonc
{ "prefix": "bcg", "outputDir": "../output", "scale": 2,
  "banners": [ { "title": "Astronomy", "theme": "space-navy" }, ... ] }
```

---

## Themes
A theme bundles background + tag colour + title colour + wordmark variant +
illustration tint + decoration. Defined in `src/tokens.js`.

| key | look |
|-----|------|
| `space-navy` | solid navy + star field, blue tag, white art (Astronomy ref) |
| `paper-red` | paper grain, red tag, charcoal title, red art (Physics ref) |
| `soft-coral-blue` | white→pink gradient, halo ring, coral+blue duotone art (Sociology ref) |
| `midnight-dots` | navy + dot grid, white art |
| `sky-blue` | light blue gradient, blue duotone art |
| `sunrise-orange` | warm radial gradient, orange duotone art |
| `mint-teal` | mint gradient, teal duotone art |
| `blueprint` | deep-blue grid, orange tag, white art |
| `fresh-green` | organic light bg, sage tag, navy title, green art + markers (Nutrition ref) |
| `language-paper` | cream paper, flag-echo tag, navy title, landmark roundel (language guides) |
| `navy-teal` | navy + faint teal dots, teal tag, white art w/ teal accents (AI Governance ref) |
| `periwinkle` | lavender bg + periwinkle blob & tag, dark-ink title/art (BCG 2025 Q3 reference) |

You can also pass an **inline theme object** as `"theme"`, or override any single
field (`background`, `tag`, `titleColor`, `decoration`, `illustrationTint`, `wordmark`).

## Backgrounds (`src/backgrounds.js`)
Raster-free (CSS + SVG): `solid`, `linear-gradient`, `radial-gradient`, `dots`,
`stars`, `stripes`, `grid`, `blob`, `clouds`, `organic`, `paper`.

## Decorations (`src/decorations.js`)
`none`, `scatter-stars`, `halo-ring`, `dots`, `accent-shapes`, `accent-blob`,
`confetti`, `markers`, `landmark`, `brackets` — drawn behind the illustration.

## Illustrations (`assets/illustrations/`)
Tint-ready topics + aliases (astronomy, physics, sociology, programming,
mathematics, literature, biology, chemistry, business, psychology, art, music,
languages, engineering, data-science, health, nutrition, ai-governance,
cloud-security, aws-security, mcp, education). Mostly original art; a few are
vendored Noun Project icons, `aws-security` sets the official AWS mark inside the
shared security shield, and `mcp` is the official Model Context Protocol mark
(with `mcp-connector` as an original-art alternative).
See `assets/illustrations/README.md` for how tinting works, how to add more, and
the per-banner custom-art override.

## Colours
`src/tokens.js` holds the full palette (transcribed from the brand swatch sheets):
navy/white, grays, blues, oranges, teals, reds — plus pastel/saturated
illustration pairs.

---

## Brand assets you provide → `assets/brand/`
The repo ships **placeholders**. Drop in the official files (same names) and
everything updates automatically:

- `cc-icon.svg` — the `cc` icon inside the tag
- `wordmark-light.svg` / `wordmark-dark.svg` — the `class central` lockup (light for
  dark backgrounds, dark for light backgrounds)
- `font/…woff2` + set the family in `brand.config.json`:
  ```json
  { "titleFontFamily": "CCBrand", "titleFontFiles": ["font/CCBrand-Bold.woff2"] }
  ```
  The font is inlined into every export (works offline). Without it, the title uses
  a heavy system sans.

See `assets/brand/README.md` for details.

---

## Files
```
banner.html            the single template (renders from window.CONFIG)
studio.html            the composer UI
brand.config.json      title font family + files
src/tokens.js          palette + named themes + resolveTheme()
src/backgrounds.js     background preset generators
src/decorations.js     decoration preset generators
src/resolve.js         user config → self-contained page (inlines all assets)
src/render.js          resolved page → 1024×512 PNG (headless Chrome)
src/browser.js         Chrome launcher (channel:"chrome")
src/cli.js             batch renderer
src/server.js          studio server + /render export + /banner preview
assets/illustrations/  vendored SVG library + illustrations.json
assets/brand/          drop-in CC wordmark / icon / font
examples/              sample configs (astronomy, physics, sociology, batch)
output/                rendered PNGs (git-ignored)
```
