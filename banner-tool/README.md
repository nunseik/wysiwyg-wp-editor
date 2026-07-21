# BCG banner tool

Turns course screenshots into the Class Central **Best Courses Guide** banner
(1024×512): the gray canvas, the rounded browser frame with the navy header,
and the `class central` watermark — the thing you used to build by hand in
Figma.

Two ways to feed it a screenshot, mix freely per guide:

- **`url`** — headless Chrome (your installed Google Chrome) opens the page and
  screenshots it automatically.
- **`file`** — you drop in a screenshot you grabbed yourself (e.g. a nice video
  still). The tool only frames it.

Output is named PNGs (`<prefix>-<slug>.png`) in `output/`, ready to bulk-upload
to the WordPress media library.

## Setup (once)

```bash
cd banner-tool
npm install
```

Uses `playwright-core` driving the Google Chrome already on this Mac — no big
browser download.

## Use

1. Write a manifest (copy `manifest.example.json`):

   ```json
   {
     "prefix": "bcg-mandarin",
     "outputDir": "output",
     "captureDefaults": { "viewport": { "width": 1280, "height": 820 }, "waitMs": 1500 },
     "jobs": [
       { "slug": "peking", "url": "https://www.classcentral.com/course/hsk-1-7141", "alt": "Chinese for HSK 1 by Peking University" },
       { "slug": "udemy",  "file": "raw/udemy-still.png", "alt": "Learn Chinese: From Zero to Chinese Hero" }
     ]
   }
   ```

2. Run:

   ```bash
   node src/build.js manifest.json
   # or just re-do one job:
   node src/build.js manifest.json --only peking
   ```

3. Grab the PNGs from `output/` and upload them to WordPress.

### Job fields

| field     | required | meaning |
|-----------|----------|---------|
| `slug`    | yes      | output filename suffix → `<prefix>-<slug>.png` |
| `url`     | one of   | page to auto-capture |
| `file`    | url/file | path (relative to the manifest) to a drop-in screenshot |
| `alt`     | no       | kept for your reference / future `<img>` snippets |
| `capture` | no       | per-job capture overrides (see below) |

### Capture options (`captureDefaults` or per-job `capture`)

| option        | default        | meaning |
|---------------|----------------|---------|
| `viewport`    | `1280×820`     | browser size |
| `selector`    | —              | screenshot just this CSS element |
| `clip`        | —              | screenshot a fixed `{x,y,width,height}` region |
| `waitFor`     | —              | wait for this selector before shooting |
| `waitMs`      | `1200`         | extra settle time (ms) |
| `scrollY`     | `0`            | scroll down this many px first |
| `fullPage`    | `false`        | capture the whole page |
| `scrollSweep` | `true`         | scroll the page top→bottom→top first to trigger lazy-loaded sections (Udemy purchase card, images). Turn off for simple pages. |
| `proxy`       | —              | route this capture through a proxy, e.g. `"socks5://localhost:1080"` (see below) |

The tool already handles the common capture snags: cookie/consent banners are
auto-dismissed, `en-US` locale is forced, Chrome runs with anti-automation flags
to clear Cloudflare "verify you are human" walls, and the scroll sweep waits out
lazy-loaded content. All waits are bounded, so ad/video-heavy pages that never
go network-idle can't hang the run.

The raw captured screenshots are kept in `output/.raw/` — if an auto-capture
still comes out badly (login wall, hard region lock), grab your own screenshot,
drop it in `raw/`, and switch that job to `file`.

## Getting the US version of a page (proxy)

Some providers serve a localized page based on the **IP** the request comes
from — you'll see foreign currency (R$ instead of $) or, like Rosetta Stone, a
fully translated page. Language headers can't override this; you need a US exit
IP. The tool can route captures through any proxy.

Easiest reliable route — an SSH SOCKS tunnel to any US machine you can reach
(a cheap cloud box, a US server you already have):

```bash
# 1. open a SOCKS5 proxy on localhost:1080 that exits from the US box
ssh -N -D 1080 you@your-us-vps

# 2. run the build through it (CLI flag applies to every job this run)
node src/build.js manifest.json --proxy socks5://localhost:1080
```

Or set it per-manifest / per-job instead of the flag:

```json
{ "captureDefaults": { "proxy": "socks5://localhost:1080" } }
```

Any proxy URL works (`http://user:pass@host:port` for a paid proxy service too).
Note: for most providers only *pricing* localizes — the content is already
English — so you only need this when the page itself localizes (Rosetta Stone)
or when correct US pricing matters.

## How the frame is built

The frame **is** the Figma export: `bcg-screenshot-template.svg`. Everything
except a transparent "window" rectangle is painted by the SVG (gray padding,
navy header + drop shadow, pill, dots, vector `class central` watermark). The
tool places the course screenshot behind that window and overlays the SVG on
top, then `src/compose.js` renders it with headless Chrome at exactly
1024×512 — so the output matches Figma pixel for pixel.

The transparent window is `x[74→950] × y[100→512]` (876×412), declared as
`WINDOW` in `src/template.js`.

**Updating the frame:** edit it in Figma and re-export over
`bcg-screenshot-template.svg`. Only if you move the frame's inner opening do you
need to update `CONFIG.window` in `src/template.js`.

## Logo box (not enabled yet)

The bottom-left institution/platform logo box is wired but off
(`CONFIG.logo.enabled = false`). To turn it on later: flip `enabled` to `true`,
drop logo files somewhere (e.g. a `logos/` folder), and add `"logo":
"logos/coursera.svg"` to a job.
