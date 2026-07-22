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
  the Sociology crowd or the Sociology-style coral+blue split.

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
biology · chemistry · business · psychology · art · music · languages ·
engineering · data-science · health · education (default)
(plus aliases — see `illustrations.json`).
