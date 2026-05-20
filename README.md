# Class Central WordPress Article Formatter

A local static preview environment for writing and formatting WordPress post HTML using Class Central's live CSS — no WordPress installation needed.

## How it works

`preview.html` loads Class Central's stylesheet directly from the CDN, so styles always match production. Paste any article HTML into the marked section and open the file in a browser to preview instantly.

The `patterns/` directory is a library of reusable, slot-based HTML snippets. When processing articles with Claude Code, it reads `patterns/INDEX.md` to select the right pattern for each section, fills the `{{SLOT}}` markers with real content, and outputs formatted HTML ready to paste into WordPress.

---

## File structure

```
/
├── README.md
├── preview.html                  ← open in browser to preview; paste zone at top, full component reference below
├── inbox/                        ← drop raw article files here for processing
└── patterns/
    ├── INDEX.md                  ← pattern library index with when-to-use guidance
    ├── app-entry-card.html
    ├── bcg-bloc.html
    ├── blockquote.html
    ├── callout-info.html
    ├── callout-tip.html
    ├── callout-warning.html
    ├── columns-two.html
    ├── columns-three.html
    ├── comparison-table.html
    ├── course-card-full.html
    ├── course-card-simple.html
    ├── intro-with-sidebar-toc.html
    ├── pros-cons.html
    ├── quick-reference-table.html
    ├── ranked-list.html
    ├── section-divider.html
    ├── sidebar-layout.html
    ├── skill-tags.html
    ├── stat-row.html
    ├── toc.html
    ├── top-pick.html
    ├── video-embed.html
    └── who-is-this-for.html
```

---

## Workflow

1. Drop a raw article file into `inbox/`
2. Ask Claude Code to process it — it reads `patterns/INDEX.md`, applies the right patterns, and outputs formatted HTML
3. Paste the output into `preview.html` between the `▼▼▼ PASTE CONTENT HERE ▼▼▼` markers
4. Open `preview.html` in a browser to preview; scroll down for the full live component reference
5. When it looks right, paste the content into the WordPress HTML editor

---

## CSS system rules

These rules apply to all HTML generated for this project.

### Allowed inline styles (documented exceptions only)

| Style | Where | Why |
|---|---|---|
| `style="background-image: none;"` | Every `<a>` button | WP theme adds underline via background-image |
| `style="gap: Xpx;"` | Flex row containers | No utility class for arbitrary gap values |
| `style="flex: 1;"` / `style="flex: 2;"` | Column children | Sidebar proportion control |
| `style="flex-wrap: wrap;"` | Row containers | Theme overrides flex-wrap |
| `style="min-width: Xpx; max-width: Xpx;"` | Flex column children | Width constraints for responsive layouts |
| `style="padding-bottom: 0 !important;"` | TOC box | Theme specificity conflict |
| `style="overflow: hidden;"` | Cards with images | Prevents image corners from overflowing radius |
| `style="width: 100%; display: block;"` | Images inside cards | Ensures full-width, removes inline gap |

### Never use inline styles for
Colors, font sizes, font weights, borders, border-radius, shadows, or margin/padding. Use the utility classes instead.

---

## Known theme conflicts

| Issue | Cause | Fix |
|---|---|---|
| List bullets show despite `list-no-style` | Theme applies `list-style` to `<li>`, not `<ul>` | Use `<div>` tags instead of `<ul>`/`<li>` for TOC navigation |
| Image gap inside cards | WP injects `margin-bottom` on `<img>` | Add `class="margin-reset"` to every `<img>` inside a card |
| Flex columns don't wrap on mobile | Theme overrides `flex-wrap` | Add `style="flex-wrap: wrap;"` and `min-width` on columns |
| Button underline shows | WP theme adds `background-image` to links | Add `style="background-image: none;"` to every button `<a>` |
| Bottom padding not removable with class | Theme specificity conflict | Use `style="padding-bottom: 0 !important;"` inline |
| `<th>` text shrinks to 12px | Theme overrides table header font size | Always wrap `<th>` text in `<span class="text-2 weight-bold">` |

---

## Layout rules

### Column layouts
- **2 equal columns:** `<div class="row medium-up-nowrap" style="gap: 20px;">` — `fill-space small-down-width-100` on each child
- **3 equal columns:** `<div class="row large-up-nowrap" style="gap: 20px;">` — `fill-space small-down-width-100` on each child
- **Unequal columns (2/3 + 1/3):** `style="flex: 2;"` and `style="flex: 1;"` on children, `small-down-width-100` on both
- **Intro + sidebar TOC:** `<div class="row large-up-nowrap" style="gap: 30px; flex-wrap: wrap;">` — `flex: 1; min-width: 180px; max-width: 300px` on TOC, `flex: 2; min-width: 280px` on content

### TOC navigation — always use `<div>`, never `<ul>`/`<li>`
The WP theme overrides list styles on `<li>` elements in ways that can't be suppressed. Use `<div>` items instead:

```html
<div class="border-bottom border-gray-light padding-vert-xsmall">
  <a class="color-charcoal hover-color-blue hover-underline text-3" href="#section-id">Section Name</a>
</div>
<!-- Last item — no border-bottom -->
<div class="padding-vert-xsmall">
  <a class="color-charcoal hover-color-blue hover-underline text-3" href="#last-section-id">Last Section</a>
</div>
```

### Buttons
Every button `<a>` must include `style="background-image: none;"`:

```html
<a class="btn-blue" style="background-image: none;" href="#">Label</a>
<a class="btn-blue-outline" style="background-image: none;" href="#">Label</a>
<a class="btn-white" style="background-image: none;" href="#">Label</a>
```

### Tables
- Always wrap `<table>` in `<div class="table">` for responsive scrolling
- Always wrap `<th>` text in `<span class="text-2 weight-bold">` to prevent 12px override
- For `table-striped`, add `<tr class="hidden"></tr>` as first element inside `<thead>`
- Category/section header rows: `class="bg-blue-xlight"` on the `<tr>` with `colspan` spanning all columns

### Images inside cards
Always add `class="margin-reset"` to `<img>` tags inside card wrappers:

```html
<div class="padding-medium">
  <img class="alignnone size-full margin-reset" style="width: 100%; display: block;" src="..." alt="..." />
</div>
```

### Anchor jump links
Place `<div id="target-id" class="anchor"></div>` directly above the target heading — not on the heading itself. The `anchor` class applies a 100px negative offset to clear the sticky nav.

### Font Awesome icons
Load once at the top of each article. Do not repeat per card.

```html
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
```

Common icon classes: `fa-apple`, `fa-android`, `fa-globe`, `fa-chrome`, `fa-firefox`, `fa-youtube`, `fa-file-alt`

---

## Pattern quick reference

See `patterns/INDEX.md` for the full library with when-to-use guidance and slot lists. Common patterns:

### App / tool entry card
```html
<div id="{{ANCHOR_ID}}" class="anchor"></div>
<div class="border-all border-gray-mid bg-white radius shadow-light margin-bottom-medium" style="overflow: hidden;">
  <div class="padding-medium">
    <img class="alignnone size-full margin-reset" style="width: 100%; display: block;" src="{{IMAGE_URL}}" alt="{{IMAGE_ALT}}" />
  </div>
  <div class="padding-medium">
    <p class="head-3 margin-bottom-small">{{TITLE}}</p>
    <div class="row vert-align-middle margin-bottom-medium" style="gap: 8px; flex-wrap: wrap;">
      <a class="btn-blue-outline" style="background-image: none;" href="{{IOS_URL}}" target="_blank" rel="noopener"><i class="fab fa-apple"></i> iOS</a>
      <a class="btn-blue-outline" style="background-image: none;" href="{{ANDROID_URL}}" target="_blank" rel="noopener"><i class="fab fa-android"></i> Android</a>
      <a class="btn-blue-outline" style="background-image: none;" href="{{WEB_URL}}" target="_blank" rel="noopener"><i class="fas fa-globe"></i> Web</a>
    </div>
    <p>{{DESCRIPTION}}</p>
    <p class="margin-reset">{{DESCRIPTION_CONTINUED}}</p>
  </div>
</div>
```

### Intro block with sidebar TOC
```html
<div class="row large-up-nowrap" style="gap: 30px; flex-wrap: wrap;">
  <div style="flex: 1; min-width: 180px; max-width: 300px;">
    <div class="border-all border-gray-mid bg-gray-xxlight padding-medium radius-small" style="padding-bottom: 0 !important;">
      <p class="text-2 weight-bold margin-bottom-small">📋 In this guide</p>
      <div class="border-bottom border-gray-light padding-vert-xsmall"><a class="color-charcoal hover-color-blue hover-underline text-3" href="#{{ANCHOR_ID}}">{{SECTION_LABEL}}</a></div>
      <div class="padding-vert-xsmall"><a class="color-charcoal hover-color-blue hover-underline text-3" href="#{{ANCHOR_ID}}">{{LAST_SECTION_LABEL}}</a></div>
    </div>
  </div>
  <div style="flex: 2; min-width: 280px;">
    <p class="text-1">{{LEAD_PARAGRAPH}}</p>
    <p>{{BODY_PARAGRAPH}}</p>
    <div class="quote bg-blue-xlight padding-medium radius-small">
      <p>{{EMOJI}} {{CALLOUT_TEXT}}</p>
    </div>
  </div>
</div>
```

### Quick-reference table with category rows
```html
<div class="table text-small">
  <table>
    <thead>
      <tr>
        <th><span class="text-3 weight-bold">App</span></th>
        <th><span class="text-3 weight-bold">Platform</span></th>
        <th><span class="text-3 weight-bold">Cost</span></th>
      </tr>
    </thead>
    <tbody>
      <tr class="bg-blue-xlight">
        <td colspan="3"><span class="text-3 weight-bold color-blue upper letter-spacing-wide">{{CATEGORY_LABEL}}</span></td>
      </tr>
      <tr>
        <td><a href="#{{ANCHOR_ID}}">{{APP_NAME}}</a></td>
        <td>{{PLATFORMS}}</td>
        <td>{{COST}}</td>
      </tr>
    </tbody>
  </table>
</div>
```

### BCG bloc
Insert once per BCG article. Banner and column icons are fixed CDN assets — only update the 15 links (5 per column). See `patterns/bcg-bloc.html`.
