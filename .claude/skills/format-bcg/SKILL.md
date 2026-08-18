---
name: format-bcg
description: Format a raw Best Courses Guide draft from inbox/ into paste-ready WordPress HTML — house section order, picks table via the Class Central MCP bcg-picks skill, catalog cross-check, and a mechanical QA pass. Use when asked to format, structure, or clean up a BCG draft for WordPress.
---

# Format a BCG

Turns a writer's raw draft in `inbox/` into HTML they can paste straight into the
WordPress editor. The format below is settled — apply it, don't redesign it.

**Output:** write `inbox/<slug>-formatted.html`. Leave the raw draft untouched so the
two can be diffed.

**Never edit `preview.html`.** It's a feature-test harness with its own live loader.
Preview with `./serve.sh` → `localhost:8080/preview.html?file=inbox/<slug>-formatted.html`
(it polls the file, so edits show up without a reload).

## The governing rule

**Format the writer's HTML; don't rewrite their article.** Convert structure, fix what's
mechanically broken, and *report* content problems in chat rather than silently changing
them. The exceptions are stale catalog facts (step 4), which are corrections, not edits.

## Step 1 — read the rules before writing markup

`README.md` holds the load-bearing theme rules (allowed inline styles, `<th>` spans,
anchor divs, button `background-image:none`). `patterns/INDEX.md` indexes the snippet
library. Read both; they change.

## Step 2 — get the picks table spec from the MCP

The Class Central MCP is authoritative for house format, ahead of this repo's pattern
library. **Always** run `get_skill("bcg-picks")` and follow it exactly for the picks
table. Also check `get_skill` for other `bcg-*` skills (`bcg-intro`, `bcg-review`,
`bcg-courses`, `bcg-how-we-chose`, `bcg-point`, `edit-article`) — more of the guide may
already be specified than you assume.

Points that bite:

- Heading becomes the question form, `Which {Topic} Course Is Right for You?`, with
  nothing between it and the table.
- Anchors are `#course-{ccId}` for catalog courses, `#pick-{slugified-name}` for books,
  docs, and repos. For an **unpublished draft, re-anchor the review `<h2>`s to match**;
  for a published guide reuse the live anchors so existing links survive.
- Time comes from `effortMinutes` via `get_course`, rounded to the nearest half hour.
  No data → muted em-dash. Never estimate, never echo the raw `effortDisplay`.
- Drop any Bonus Resources row — the table is review sections only.
- Its inline styles are intentional and override `README.md`'s no-inline-styles rule,
  same as the BCG bloc's vendored markup.
- The provider rule (`{Institution} via {Provider}`) is mechanical, but the catalog
  buckets many publishers under `Independent`. Override those to the real publisher
  rather than shipping "DeepLearning.AI via Independent".

## Step 3 — assemble

Section order:

1. Banner `<img>`
2. Intro paragraphs — bare text, no `<p>` wrappers (WP auto-paragraphs; match the raw)
3. `Shortcuts` + a **plain linked `<ul>`**, one item per section incl. Bonus Resources
4. Picks table (step 2)
5. Why Learn X? / Why Trust My Picks? — prose and lists as written
6. **BCG bloc**, once, immediately before the first pick. Copy `patterns/bcg-bloc.html`
   and swap only the 15 links; verify each slug with `search_report_posts` first.
7. Review entries — identical shape every time:
   anchor div → `<h2><a href>` → screenshot → "Take if" table → Rating/Duration/Cost
   `<ul>` → prose → the "you'll:" list → any closing caveat line
8. Bonus Resources
9. "Did this guide help?" line + the closing `bcg_sherfox.jpg` banner

Always convert:

- `<h2 id="…">` → a separate `<div id="…" class="anchor"></div>` above a bare `<h2>`;
  review entries get `class="anchor margin-top-large"`.
- Every table (except the picks card): wrap in `<div class="table">`, give it a real
  `<thead>`, wrap `<th>` text in `<span class="text-2 weight-bold">` (`text-3` inside a
  `text-small` table).
- Give every meaningful image real alt text. Decorative bloc icons keep `alt=""`.
- A caption line sitting loose under an image → a WP `[caption]` shortcode.

**Do not "upgrade" these.** Each was proposed and declined:

- Rating/Duration/Cost stays a plain bullet `<ul>`. No stat strips.
- "Take if" stays a table, just properly headed. No blue callout.
- Caveat sentences stay plain trailing prose. No warning boxes.
- Body bullet lists stay lists. No card grids.
- No "OUR TOP PICKS" box — the picks table already does that job.

House prose rule: **no em dashes**, including in any alt text or label you write.

## Step 4 — cross-check the draft against the catalog

For every pick with a `classcentral.com/course/` URL, call `get_course` and compare the
draft's claims to live data. Ratings and enrollment drift fastest. Report every mismatch
with both numbers and let the writer decide, unless they've already said to just fix it:

- **Rating** — `providerRating` / `providerRatingsCount`, to one decimal.
- **Duration** — the entry's bullet must agree with the picks table's `effortMinutes`.
- **Cost** — check `paid` / `audit` / `certificate` against the copy. Coursera courses
  are Paid in BCGs; "free with certificate" labels are usually wrong, since the free
  route rarely carries the certificate.
- **Availability** — flag `isDiscontinued` or `isAvailable: false` immediately.

## Step 5 — verify

```bash
python3 .claude/skills/format-bcg/verify.py inbox/<slug>-formatted.html \
    --raw inbox/<slug>.html --links
```

Checks tag balance, anchors resolving both ways, heading `id=` leftovers, table wrappers
and `<th>` spans, image alt text and duplicate `wp-image` ids, em dashes, leftover
placeholders, `target`/`rel` on links, prose lost against the raw draft, and (with
`--links`) HTTP-checks every external URL.

It skips `classcentral.com` deliberately — Cloudflare blocks automated fetches. Verify
those through the MCP instead: `get_course` for course pages, `search_report_posts` for
`/report/` guides and author pages, `search_subjects` for `/subject/` pages.

Read the word-loss note rather than skimming it: expected losses are old picks-table
headers and corrected facts. Anything else is prose you dropped.

## Step 6 — deliver

Report in chat: what you converted, the anchors you emitted (so the writer can confirm
they land), any picks-table label you generated or sharpened rather than compressed
verbatim, catalog drift found, and content problems you deliberately left alone.
