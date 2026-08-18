# Illustration library

Original vector illustrations authored for Class Central's BCG title banners.
They are **original works** made for this project — no third-party icon-set
license applies, so they are free to use commercially (e.g. banners published to
The Report). This intentionally replaces the plan's "vendor an MIT icon set"
option: hand-authored SVGs avoid a network/vendoring step and are tuned to the
banner style. You can still drop in third-party or custom art any time (see below).

## How tinting works
Every illustration paints with `currentColor`, so it recolors to the theme:
- **Single tone** — the whole illustration uses the theme's first illustration tint.
- **Two tone** — elements marked `class="tone-2"` take the second tint (falls back
  to the first tint when a theme only defines one). Used for duotone subjects like
  the Sociology crowd, the Sociology-style coral+blue split, or `cloud-security`'s
  cloud (white shield + accent cloud).

Draw in a `0 0 200 200` viewBox, centered, with a little breathing room.

## Adding a new illustration
1. Save `your-topic.svg` here (viewBox `0 0 200 200`, paint with `currentColor`,
   optional `class="tone-2"` for a second color).
2. Add an entry (or alias) to `illustrations.json` → `map`.
3. It's now selectable by that key in a config, the CLI, and the studio.

If a config's `illustration` key isn't in the map, the studio tries
`<key>.svg` in this folder, then falls back to `default` (`education.svg`).

## Per-banner custom override
Any config may set `illustration` to a **path** (`"./art/quantum.svg"`, resolved
relative to the config file) or a **data URI** instead of a library key — that art
is used verbatim (still tinted if it uses `currentColor`). This is the route for
bespoke hero art like the reference banners.

## Current keys
astronomy · physics · sociology · programming · mathematics · literature ·
biology · chemistry · business · psychology · psychology-mind ·
psychology-mind-block · art · music · languages · nutrition · meal-plan ·
greece · elm · zig · vue · digital-marketing · ai-governance · cloud-security ·
aws-security · mcp · mcp-connector · engineering · data-science · health ·
education (default)
(plus aliases — see `illustrations.json`).

## Vendored (non-original) art
Most files here are original works, but a few are vendored third-party icons used
under Fabio's Noun Project Pro license. These carry a comment naming the source ID:
- `psychology-mind.svg` / `psychology-mind-block.svg` — Noun Project 692208.
- `ai-governance.svg` — Noun Project 7236023 (scales of justice). Source viewBox
  was `0 0 1200 1200`; a group `transform="scale(0.16667)"` maps it into the 200
  box rather than rewriting every path.

### Project marks in illustrations
`mcp.svg` is the official **Model Context Protocol** mark, lifted from
`modelcontextprotocol/modelcontextprotocol` (`docs/logo/dark.svg`, MIT) — same
nominative use as the AWS mark below: it names the guide's subject. The source
strokes were `stroke="white"`, swapped to `currentColor` so `illustrationTint`
drives the colour; the mark sits at the left of a 1338×195 lockup and is placed
by one group transform, so no path data is rewritten. `mcp-connector.svg` is the
original-art alternative for the same topic (hub + spark + context sources).

### Provider logos in illustrations
`aws-security.svg` sets the official **Amazon Web Services** 2025 logo (a
trademark of Amazon.com, Inc.) inside the shared shield — nominative use, naming
the guide's subject. Two things to know if you make more of these:
- The wordmark paints with `currentColor` (so it goes white on dark themes) and
  the "smile" paths carry `class="tone-2"`, so the banner's `illustrationTint`
  drives both. `examples/aws-security.json` passes the true AWS orange
  (`#FF6200`) as tone 2; swap in Class Central's amber (`#FFB72F`) if you'd
  rather the mark match the `BEST COURSES` tag exactly.
- Keep the logo's own proportions: the source `0 0 188.72615 125.89004` viewBox
  and its layer translate are mapped in with one group transform, so no path data
  is rewritten and the mark is never stretched.

### Inverting negative-space source art
Vendored icons are often *negative space*: one compound path paints a solid block and
the subject is the holes. To flip that into positive shapes, prepend the block's own
bbox as an extra subpath and set `fill-rule="evenodd"` — the overlap cancels and only
the subject remains. Prefer this over a `<mask>`: a mask rect that shares edges with
the path leaves a faint 1px seam across the art from antialiased coincident edges,
which is visible in the exported PNG. `psychology-mind.svg` is the worked example.
