#!/usr/bin/env node
// Batch-render BCG title banners from a config file (or ad-hoc flags) to PNGs.
//
// Usage:
//   node src/cli.js <config.json> [--only slug1,slug2] [--scale 1|2] [--out <dir>]
//   node src/cli.js --title "Astronomy" --theme space-navy [--illustration astronomy]
//
// Config file may be:
//   - a single banner object:            { "title": "...", "theme": "...", ... }
//   - an array of banner objects:        [ {...}, {...} ]
//   - a manifest:                        { "prefix": "bcg", "outputDir": "output",
//                                          "scale": 2, "banners": [ {...} ] }

import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { launch } from "./browser.js";
import { renderBanner } from "./render.js";
import { ROOT } from "./resolve.js";

function slug(s) {
  return String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) args[key] = true;
      else { args[key] = next; i++; }
    } else args._.push(a);
  }
  return args;
}

function normalize(raw, configPath) {
  let manifest;
  if (Array.isArray(raw)) manifest = { banners: raw };
  else if (raw && (Array.isArray(raw.banners) || Array.isArray(raw.jobs)))
    manifest = { ...raw, banners: raw.banners || raw.jobs };
  else manifest = { banners: [raw] }; // single banner object
  manifest.prefix = manifest.prefix || "bcg";
  manifest.baseDir = configPath ? dirname(configPath) : ROOT;
  return manifest;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  let manifest;
  const configPath = args._[0] ? resolve(process.cwd(), args._[0]) : null;
  if (configPath) {
    manifest = normalize(JSON.parse(readFileSync(configPath, "utf8")), configPath);
  } else if (args.title) {
    manifest = normalize(
      { title: args.title, theme: args.theme, illustration: args.illustration },
      null
    );
  } else {
    console.error("Usage: node src/cli.js <config.json> [--only slugs] [--scale 1|2] [--out dir]");
    console.error("   or: node src/cli.js --title \"Topic\" --theme <name> [--illustration <key>]");
    process.exit(1);
  }

  const scale = args.scale ? Number(args.scale) : manifest.scale || 2;
  const only = args.only ? new Set(String(args.only).split(",").map((s) => s.trim())) : null;

  let outDir;
  if (args.out) outDir = isAbsolute(args.out) ? args.out : resolve(process.cwd(), args.out);
  else if (manifest.outputDir)
    outDir = isAbsolute(manifest.outputDir) ? manifest.outputDir : resolve(manifest.baseDir, manifest.outputDir);
  else outDir = join(ROOT, "output");
  mkdirSync(outDir, { recursive: true });

  const browser = await launch();
  let done = 0;
  try {
    for (const banner of manifest.banners) {
      const name = banner.slug || slug(banner.title) || "banner";
      if (only && !only.has(name)) continue;
      const outPath = join(outDir, `${manifest.prefix}-${name}.png`);
      try {
        await renderBanner(browser, banner, { outPath, baseDir: manifest.baseDir, scale });
        done++;
        console.log(`✓ ${outPath}`);
      } catch (err) {
        console.error(`✗ ${name}: ${err.message}`);
      }
    }
  } finally {
    await browser.close();
  }
  const px = scale === 1 ? "1024x512" : `${1024 * scale}x${512 * scale}`;
  console.log(`Done. ${done}/${manifest.banners.length} banner(s) @ ${px} -> ${outDir}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
