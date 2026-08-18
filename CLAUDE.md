# CLAUDE.md

Guidance for Claude Code working in this repo. This is a pointer document — the
detailed specs live in the files it references.

## What this repo is

A local, static, **no-build** workspace for producing content for Class Central's
"The Report" blog. There is no WordPress install; you author HTML/assets locally,
preview against the live theme, then paste/upload into WordPress. Served with
`./serve.sh` (`python3 -m http.server 8080`).

Two jobs happen here:

1. **Format WordPress article HTML** (the original purpose).
2. **Make BCG banners** (two separate tools — see below).

## 1. Article formatting

Workflow: drop a raw article in `inbox/` → read `patterns/INDEX.md`, pick
patterns, fill their `{{SLOT}}` markers → paste output into `preview.html` between
the `▼▼▼ PASTE CONTENT HERE ▼▼▼` markers → preview in a browser → paste into the
WordPress HTML editor.

**Read `README.md` before generating article HTML** — it holds the load-bearing
rules that are easy to get wrong:
- Allowed vs forbidden inline styles (colors/fonts/borders/spacing must use theme
  utility classes, not inline styles).
- Known WP theme conflicts + fixes (TOC uses `<div>` not `<ul>/<li>`; buttons need
  `background-image:none`; `<th>` text wrapped in `<span class="text-2 weight-bold">`;
  images in cards need `margin-reset`; anchor offset via a separate `.anchor` div).
- Column/TOC/table/button layout recipes.

`preview.html` is a feature-test harness with its own live loader — **never splice a
full guide into its body**; use the paste zone or the `?file=` loader.

Key files: `preview.html`, `patterns/INDEX.md`, `patterns/*.html`,
`all-components-reference.html`.

## 2. Banners — two distinct tools

These make **different artifacts**; don't confuse them.

### `banner-tool/` — course screenshot banners
Frames a provider's **course landing-page screenshot** into the Class Central
browser-chrome mock (1024×512). Node + `playwright-core` driving installed Chrome.
Manifest JSON → `node src/build.js <manifest>.json`. See `banner-tool/README.md`.

### `banner-studio/` — BCG title/hero banners
Composes the **guide title banner** (BEST COURSES tag + topic name + subject
illustration + `class central` wordmark) over a themed background. 1024×512
(exports 2× by default). Same headless-Chrome render pattern.

- **Studio:** `cd banner-studio && npm install && npm run studio` → http://localhost:4321
  (live preview + Export PNG).
- **CLI:** `node src/cli.js examples/<topic>.json` (or a batch manifest), or
  ad-hoc `node src/cli.js --title "Astronomy" --theme space-navy`.
- **One template, two drivers:** `banner.html` renders from a resolved config;
  both the studio preview and the exporter render it, so preview == export.
- 12 named themes (`src/tokens.js`), raster-free backgrounds/decorations, a
  tint-ready illustration library (`assets/illustrations/`) with a per-banner
  custom-art override, and drop-in brand assets (`assets/brand/`: official CC
  logo/wordmark + vendored Source Sans Pro).
- Full docs: `banner-studio/README.md`.

## Conventions
- **Never use affiliate links** in guides/articles — link to Class Central catalog
  course pages unless told otherwise.
- **Treat Coursera courses as Paid** in BCGs (audit access is effectively gone).
- BCG prose voice is warm/conversational ("we/our" is fine).
- No CSS build step; CSS comes from the Class Central CDN. If styles stop loading
  in `preview.html`, update the hashed `cc-style` `<link>` (it changes on theme
  deploys).
