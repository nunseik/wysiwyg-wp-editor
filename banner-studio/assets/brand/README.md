# Brand assets (drop-in)

Replace these **placeholders** with the official Class Central files. Names are
what the renderer looks for — keep them the same and everything picks up
automatically.

| File | What it is | Notes |
|------|------------|-------|
| `cc-icon.svg` | the `cc` icon inside the BEST COURSES tag | Paint with `currentColor` (or `#fff`) so the tag's text colour drives it. |
| `wordmark-light.svg` | white `class central` lockup | Used on dark backgrounds. |
| `wordmark-dark.svg` | dark `class central` lockup | Used on light backgrounds. |
| `font/` | brand display font for the title | Drop `*.woff2`/`*.woff`/`*.ttf` here. |

## Font
The title is **Source Sans Pro Black** (per the brand type sheet). The Black (900)
master ships in `font/source-sans-pro-900.woff2` and is wired in
`banner-studio/brand.config.json`:

```json
{ "titleFontFamily": "Source Sans Pro", "titleFontFiles": ["assets/brand/font/source-sans-pro-900.woff2"] }
```

The renderer inlines the font as a data-URI `@font-face` so exports are
deterministic and work offline. To use a different/official file, drop it in
`font/` and point `titleFontFiles` at it. If no font is configured, the title
falls back to a heavy system sans (`Arial Black` / `Helvetica Neue`).

## Wordmark selection
Each theme sets `wordmark: "light" | "dark" | "auto"`. `auto` picks light or dark
from the background's luminance. So both variants should be provided.
