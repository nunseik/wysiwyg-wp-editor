#!/usr/bin/env python3
"""Mechanical QA for a formatted BCG. Judgment stays with the model; this only
catches what a rule can catch.

    python3 verify.py <formatted.html> [--raw <raw.html>] [--links]

--raw    diff the tag-stripped word stream against the source draft, so prose
         that vanished during formatting is caught.
--links  HTTP-check every external link. classcentral.com is skipped — it is
         Cloudflare-blocked to automated fetches; verify those via the CC MCP
         (get_course / search_report_posts / search_subjects) instead.

Exit code 1 if any hard check fails.
"""
import argparse
import re
import sys
from html.parser import HTMLParser

VOID = {"img", "br", "hr", "link", "meta", "input"}

# Vendored BCG-bloc assets: decorative by design, exempt from the alt-text check.
DECORATIVE = (
    "icon-cyclic-graph.png",
    "icon-gem.png",
    "icon-shining-star.png",
    "bcg-suggestions-banner-final.png",
    "bcg-suggestions-banner-small-final.png",
)

problems: list[str] = []
notes: list[str] = []


def fail(msg):
    problems.append(msg)


def note(msg):
    notes.append(msg)


# ---------------------------------------------------------------- tag balance
class Balance(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"line {self.getpos()[0]}: stray </{tag}>")
            return
        if self.stack[-1][0] != tag:
            self.errors.append(
                f"line {self.getpos()[0]}: </{tag}> closes <{self.stack[-1][0]}> "
                f"opened line {self.stack[-1][1]}"
            )
            for i in range(len(self.stack) - 1, -1, -1):
                if self.stack[i][0] == tag:
                    del self.stack[i:]
                    break
        else:
            self.stack.pop()


def check_tags(html):
    b = Balance()
    b.feed(html)
    for e in b.errors:
        fail(f"tag mismatch: {e}")
    for tag, line in b.stack:
        fail(f"unclosed <{tag}> opened line {line}")


# -------------------------------------------------------------------- anchors
def check_anchors(html):
    defined = set(re.findall(r'id="([^"]+)"[^>]*class="anchor', html))
    defined |= set(re.findall(r'class="anchor[^"]*"[^>]*id="([^"]+)"', html))
    referenced = set(re.findall(r'href="#([^"]+)"', html))
    for a in sorted(referenced - defined):
        fail(f"link target #{a} has no anchor div")
    for a in sorted(defined - referenced):
        note(f"anchor #{a} is never linked to")
    if not problems:
        note(f"{len(defined)} anchors, all resolving both ways")
    # ids left on headings instead of a preceding anchor div
    for m in re.finditer(r"<h[1-6][^>]*\bid=", html):
        fail(f"heading carries id= at offset {m.start()} — move it to an anchor div")


# --------------------------------------------------------------------- tables
def check_tables(html):
    for m in re.finditer(r"<table[^>]*>", html):
        # The bcg-picks card brings its own wrapper and inline styling by design.
        if "border-collapse" in m.group(0):
            continue
        before = html[max(0, m.start() - 120) : m.start()]
        if 'class="table' not in before:
            fail(f'<table> at offset {m.start()} is not wrapped in <div class="table">')
    for m in re.finditer(r"<th[^>]*>(.*?)</th>", html, re.S):
        if "weight-bold" not in m.group(1):
            fail(
                f"<th> at offset {m.start()} lacks "
                '<span class="text-N weight-bold"> — theme shrinks it to 12px'
            )
    if re.search(r"<td><b>[^<]+</b></td>\s*</tr>\s*</thead>", html):
        fail("<thead> uses <td><b> pseudo-headers instead of real <th>")


# --------------------------------------------------------------------- images
def check_images(html):
    imgs = re.findall(r"<img[^>]*>", html)
    ids, srcs = {}, {}
    for tag in imgs:
        src = re.search(r'src="([^"]*)"', tag)
        src = src.group(1).rsplit("/", 1)[-1] if src else "?"
        if src in DECORATIVE:
            continue
        alt = re.search(r'alt="([^"]*)"', tag)
        if alt is None:
            fail(f"{src}: no alt attribute")
        elif not alt.group(1).strip():
            fail(f"{src}: empty alt")
        wpid = re.search(r"wp-image-(\d+)", tag)
        if wpid:
            wpid = wpid.group(1)
            if wpid in ids and ids[wpid] != src:
                fail(f"wp-image-{wpid} used for both {ids[wpid]} and {src}")
            ids[wpid] = src
            if src in srcs and srcs[src] != wpid:
                fail(f"{src} carries both wp-image-{srcs[src]} and wp-image-{wpid}")
            srcs[src] = wpid
    note(f"{len(imgs)} images, {len(ids)} wp-image ids")


# ---------------------------------------------------------------------- prose
def strip_tags(html):
    txt = re.sub(r"<[^>]*>", " ", html)
    return [w for w in txt.split() if w]


def check_prose(html, raw_html):
    for m in re.finditer(r"[^<>\n]{0,50}—[^<>\n]{0,50}", html):
        fail(f"em dash in prose (house rule: none): …{m.group(0).strip()}…")
    if re.search(r"[a-z]  +[a-z]", html):
        fail("double space inside prose")
    for leftover in ("&lt;Image&gt;", "{{", "TODO", "XXX"):
        if leftover in html:
            fail(f"leftover placeholder in output: {leftover}")
    if raw_html:
        lost = set(strip_tags(raw_html)) - set(strip_tags(html))
        if lost:
            note(
                "words in the raw draft but not the output — expected: old "
                "picks-table headers/rows, deleted placeholders, corrected facts. "
                "Anything else is prose you dropped: " + " ".join(sorted(lost))
            )
        else:
            note("no prose lost vs the raw draft")


# ---------------------------------------------------------------------- links
def check_links(html, do_http):
    urls = sorted(set(re.findall(r'href="(https?://[^"]+)"', html)))
    for tag in re.findall(r'<a[^>]*href="https?://[^>]*>', html):
        if 'target="_blank"' not in tag:
            fail(f"external link without target=_blank: {tag[:90]}")
        if "noopener" not in tag:
            fail(f"external link without rel=noopener: {tag[:90]}")
    for tag in re.findall(r'<a[^>]*href="#[^>]*>', html):
        if "target=" in tag:
            fail(f"in-page link should not open a new tab: {tag[:90]}")
    cc = [u for u in urls if "classcentral.com" in u]
    ext = [u for u in urls if "classcentral.com" not in u]
    note(f"{len(urls)} unique links ({len(ext)} external, {len(cc)} classcentral.com)")
    note("verify these via the CC MCP, not HTTP: " + ", ".join(cc))
    if not do_http:
        return
    import concurrent.futures
    import urllib.request

    ua = (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/126 Safari/537.36"
    )

    def probe(u):
        try:
            req = urllib.request.Request(u, headers={"User-Agent": ua})
            with urllib.request.urlopen(req, timeout=25) as r:
                return u, r.status
        except Exception as e:  # noqa: BLE001
            return u, getattr(e, "code", type(e).__name__)

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for u, status in pool.map(probe, ext):
            if status != 200:
                fail(f"link returned {status}: {u}")
    note(f"HTTP-checked {len(ext)} external links")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("formatted")
    ap.add_argument("--raw")
    ap.add_argument("--links", action="store_true")
    args = ap.parse_args()

    html = open(args.formatted, encoding="utf-8").read()
    raw = open(args.raw, encoding="utf-8").read() if args.raw else None

    check_tags(html)
    check_anchors(html)
    check_tables(html)
    check_images(html)
    check_prose(html, raw)
    check_links(html, args.links)

    for n in notes:
        print(f"  · {n}")
    if problems:
        print(f"\n{len(problems)} PROBLEM(S):")
        for p in problems:
            print(f"  ✗ {p}")
        sys.exit(1)
    print("\nAll mechanical checks passed.")


if __name__ == "__main__":
    main()
