# Pattern Library Index

Each file is a self-contained HTML snippet ready to paste inside `.wysiwyg`.
Slots use `{{SLOT_NAME}}` format. Lists use repeated `{{ITEM}}` blocks shown in comments.

---

## App & Tool Entries

### `app-entry-card.html`
Card with a full-width screenshot, title, platform icon buttons (iOS/Android/Web/Chrome/Firefox/YouTube/Review), and description text.
**Use when:** any article listing apps, tools, extensions, or YouTube channels — one card per entry.
**Slots:** ANCHOR_ID, IMAGE_URL, IMAGE_ALT, TITLE, platform URLs (include only relevant ones), DESCRIPTION, DESCRIPTION_CONTINUED

### `bcg-bloc.html`
Three-column discovery bloc with a banner image and green-accented link lists (Related / Handpicked / Trending Guides). Banner and column icons are fixed CDN assets.
**Use when:** every BCG (Best Courses Guide) article — typically placed once, mid-article or at the end.
**Slots:** 5 links per column (URL + LABEL). Column titles and all images are fixed.

---

## Cards & Course Entries

### `course-card-full.html`
Complete course entry with gradient header, meta strip, description, our take callout, skill tags, pros/cons, and CTA buttons.
**Use when:** dedicating a full section to a single course (deep-dive reviews, "our top pick" entries).
**Slots:** CATEGORY_LABEL, TITLE, RATING, PROVIDER, LEVEL, DURATION, PRICE, DESCRIPTION, OUR_TAKE, SKILLS, PROS, CONS, CTA_PRIMARY_LABEL, CTA_PRIMARY_URL, CTA_SECONDARY_LABEL, CTA_SECONDARY_URL

### `course-card-simple.html`
Lighter card: white box with border/shadow, category label, title, description, and CTA buttons.
**Use when:** listing several courses without full detail — mid-article callouts, "also consider" sections.
**Slots:** CATEGORY_LABEL, TITLE, DESCRIPTION, CTA_PRIMARY_LABEL, CTA_PRIMARY_URL, CTA_SECONDARY_LABEL, CTA_SECONDARY_URL, CTA_TERTIARY_LABEL, CTA_TERTIARY_URL

### `our-top-picks.html`
Light-blue box with "OUR TOP PICKS" header and 3 picks — each has a category label, semi-bold course title, and a "Jump to review ↗" anchor link. Requires Google Material Symbols in the page head.
**Use when:** surfacing the top 3 course picks at the top of a BCG or roundup, alongside the intro or TOC.
**Slots:** CATEGORY_LABEL_1–3, COURSE_TITLE_1–3, ANCHOR_ID_1–3

### `top-pick.html`
Gradient-background feature card with badge, title, description, and a 4-stat strip.
**Use when:** highlighting the single best option at the top or bottom of a list.
**Slots:** BADGE_LABEL, TITLE, DESCRIPTION, STAT_1–4 (LABEL + VALUE each)

### `stat-row.html`
Clean horizontal strip of metadata cells (rating, duration, cost, level, platform). Single `border-all border-gray-light` container, `padding-medium` cells, no outer wrapper or inline border styles.
**Use when:** course metadata at a glance inside a course entry. Supports 2–5 cells.
**Slots:** STAT_1–3 (LABEL + VALUE each); add or remove cells as needed (all but last need `border-right border-gray-light`)

### `take-this-if.html`
Blue left-border callout with a small-caps "TAKE THIS IF" label and arrow-prefixed conditions.
**Use when:** helping readers self-qualify at the top of each course entry in a BCG. Replace bullet lists — use `→` prefixed `<p>` items.
**Slots:** CONDITION_1, CONDITION_2 (add more as needed; all but last use `margin-bottom-xsmall`, last uses `margin-reset`)

---

## Comparison & Data

### `comparison-table.html`
Scrollable, striped table with small text. Header row + repeating data rows.
**Use when:** comparing 4+ courses across 5+ attributes; any dense tabular data.
**Slots:** COLUMNS (repeated TH blocks), ROWS (repeated TR blocks)

### `quick-reference-table.html`
Scrollable table with colored `bg-blue-xlight` group-header rows (`colspan` spanning all columns) separating named sections of data rows.
**Use when:** a summary table covers many items across distinct categories (e.g. apps by type, courses by level). The group header rows act as visual section dividers inside the table.
**Slots:** COL_1–3_HEADER, GROUP_LABEL (per section), then repeated ITEM rows with ANCHOR_ID, APP_NAME, PLATFORMS, COST

### `ranked-list.html`
Numbered `list-striped` with rank number, title, subtitle, and a View button per item.
**Use when:** "Top N" lists where rank order matters and each item needs a CTA.
**Slots:** Repeated ITEM blocks — each has RANK, TITLE, SUBTITLE, CTA_URL

### `stat-cells.html`
Bordered cell grid with large `head-2` figures, a label above, and a sub-label below each value. Source attribution line below the grid.
**Use when:** displaying industry statistics, survey data, or any "big number" facts (e.g. tool adoption rates, salary ranges). Distinct from `stat-row` — use this for editorial data points, not course metadata.
**Slots:** STAT_1–3 (LABEL + VALUE + SUBLABEL each), SOURCE_URL, SOURCE_LABEL; add or remove cells as needed

### `gradient-callout.html`
`bg-gradient-bluegreen` two-column callout: large figure/label on the left, descriptive text on the right, source attribution below.
**Use when:** surfacing a single key data point (salary range, completion rate, adoption figure) that deserves visual prominence.
**Slots:** LABEL, FIGURE, DESCRIPTION, SOURCE_URL, SOURCE_LABEL

---

## Callouts & Quotes

### `callout-tip.html`
Blue left-border quote box (`quote bg-blue-xlight`). For tips, recommendations, editor picks.
**Use when:** surfacing a key insight, pro tip, or editorial opinion inline in the article.
**Slots:** EMOJI, LABEL, CONTENT

### `callout-warm.html`
Warm cream background box (`#FAF5EE`) with an optional bold label and free-form content. No left border — visually distinct from the blue/gray callouts.
**Use when:** a soft highlight that doesn't carry urgency or warning — introductory framing, context notes, pull quotes without editorial weight.
**Slots:** LABEL (optional — remove the `<p>` line if not needed), CONTENT

### `callout-warning.html`
Gray left-border box (`border-left border-gray-dark bg-gray-xlight`). For caveats, warnings, heads-ups.
**Use when:** flagging a limitation, caveat, or pricing gotcha the reader shouldn't miss.
**Slots:** EMOJI, LABEL, CONTENT

### `callout-info.html`
Gray border-all box (`border-all border-gray-mid bg-gray-xlight`). For neutral factual notes.
**Use when:** prerequisites, date/accuracy notices, neutral contextual info.
**Slots:** EMOJI, LABEL, CONTENT

### `blockquote.html`
Auto-styled `<blockquote>`. For external quotes or pull quotes.
**Use when:** quoting a student, instructor, or external source.
**Slots:** QUOTE_TEXT, ATTRIBUTION (optional)

---

## Structured Info Blocks

### `numbered-steps.html`
Three-column row with large blue step numbers (01/02/03), bold title, and description per step. No boxes — typography-driven.
**Use when:** presenting a methodology, evaluation criteria, or "how it works" process of 2–4 steps. Reads as a process, not a feature list — good alternative to card grids when the section above already uses cards.
**Slots:** STEP_1–3 (TITLE + CONTENT each); extend by adding more divs with incrementing numbers

### `pros-cons.html`
Two-column block: blue left-border pros column + gray left-border cons column.
**Use when:** any balanced evaluation — can be repurposed as "free vs paid", "beginner vs advanced", etc.
**Slots:** PROS_TITLE, PROS (repeated LI items), CONS_TITLE, CONS (repeated LI items)

### `who-is-this-for.html`
Gray background box with three columns: "Great for", "Prerequisites", "Time commitment".
**Use when:** helping readers self-qualify before committing to a course.
**Slots:** GREAT_FOR, PREREQUISITES, TIME_COMMITMENT

### `toc.html`
Bordered box with anchor links ("In this guide"). Uses `div` items with `text-3` links.
**Use when:** standalone full-width TOC block, typically placed just before body content.
**Slots:** TOC_TITLE, repeated ITEM divs — each has ANCHOR_ID, SECTION_LABEL (remove `border-bottom` from last item)

### `intro-with-sidebar-toc.html`
Two-column intro layout: narrow TOC panel on the left (max 300px) + lead text and optional callout on the right. Wraps to single column on small screens.
**Use when:** article has many sections and benefits from a TOC visible alongside the intro — common in app roundups and best-of lists.
**Slots:** TOC_TITLE, TOC items (ANCHOR_ID, SECTION_LABEL), LEAD_PARAGRAPH, BODY_PARAGRAPH, CALLOUT_EMOJI, CALLOUT_TEXT

### `skill-tags.html`
Horizontal row of blue chip tags inside a white bordered box.
**Use when:** listing skills, topics, languages, or tools a course covers.
**Slots:** SECTION_TITLE, TAGS (repeated SPAN blocks — each has LABEL)

---

## Layout

### `columns-two.html`
Two equal-width columns, stacks on mobile (`row medium-up-nowrap` + `fill-space`).
**Use when:** side-by-side comparisons, before/after, free vs paid.
**Slots:** LEFT_TITLE, LEFT_CONTENT, RIGHT_TITLE, RIGHT_CONTENT

### `columns-three.html`
Three equal-width columns with `flex-wrap:wrap` and `min-width:150px` — 3 across on desktop, stacks on narrow screens. No `fill-space` or breakpoint classes needed.
**Use when:** beginner/intermediate/advanced tiers, three-way comparisons, role or feature grids.
**Slots:** COL_1/2/3 (ICON, TITLE, CONTENT each)

### `sidebar-layout.html`
2/3 + 1/3 layout using `flex: 2` and `flex: 1`.
**Use when:** main explanation on the left with a highlight box or quick-facts sidebar on the right.
**Slots:** MAIN_TITLE, MAIN_CONTENT, SIDEBAR_TITLE, SIDEBAR_CONTENT

---

## Navigation & Dividers

### `section-divider.html`
Horizontal rule with centered label (`border-center`).
**Use when:** separating major list sections (e.g. between course entries in a long list).
**Slots:** LABEL

### `video-embed.html`
Responsive 16:9 iframe embed with optional caption below.
**Use when:** embedding a YouTube overview, trailer, or walkthrough video.
**Slots:** VIDEO_URL, CAPTION
