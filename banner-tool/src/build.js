#!/usr/bin/env node
// CLI: read a manifest and produce one framed banner per job.
//
//   node src/build.js <manifest.json> [--only slug1,slug2]
//
// Manifest shape:
// {
//   "prefix": "bcg-mandarin",          // output files are <prefix>-<slug>.png
//   "outputDir": "output",             // relative to the manifest file
//   "captureDefaults": { ... },        // capture opts merged into every url job
//   "jobs": [
//     { "slug": "peking", "url": "https://...", "alt": "...", "capture": { "scrollY": 200 } },
//     { "slug": "udemy",  "file": "raw/udemy.png", "alt": "..." }
//   ]
// }
//
// Each job needs a "slug" and either "url" (auto-capture) or "file" (drop-in).

import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { launch } from "./browser.js";
import { capture } from "./capture.js";
import { compose } from "./compose.js";

function fail(msg) {
  console.error("✗ " + msg);
  process.exit(1);
}

const manifestArg = process.argv[2];
if (!manifestArg) {
  fail(
    "usage: node src/build.js <manifest.json> [--only slug1,slug2] [--proxy socks5://localhost:1080]"
  );
}
const onlyArg = (process.argv.find((a) => a.startsWith("--only=")) || "").split("=")[1]
  || (process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : "");
const onlySlugs = onlyArg ? new Set(onlyArg.split(",").map((s) => s.trim())) : null;

// A US-exit proxy for every URL capture this run (e.g. an `ssh -D` SOCKS
// tunnel). Overrides captureDefaults.proxy. CLI wins so you don't edit the
// manifest just to route through a tunnel.
const proxyArg = (process.argv.find((a) => a.startsWith("--proxy=")) || "").split("=")[1]
  || (process.argv.includes("--proxy") ? process.argv[process.argv.indexOf("--proxy") + 1] : "");

const manifestPath = resolve(process.cwd(), manifestArg);
const baseDir = dirname(manifestPath);
let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch (e) {
  fail(`could not read/parse manifest: ${e.message}`);
}

const captureDefaults = { ...(manifest.captureDefaults || {}) };
if (proxyArg) captureDefaults.proxy = proxyArg;
if (captureDefaults.proxy) console.log(`  (routing captures via proxy: ${captureDefaults.proxy})`);

const prefix = manifest.prefix || "banner";
const outputDir = resolve(baseDir, manifest.outputDir || "output");
const rawDir = join(outputDir, ".raw");
mkdirSync(outputDir, { recursive: true });
mkdirSync(rawDir, { recursive: true });

let jobs = manifest.jobs || [];
if (onlySlugs) jobs = jobs.filter((j) => onlySlugs.has(j.slug));
if (!jobs.length) fail("no jobs to run");

const browser = await launch();
const results = [];
try {
  for (const job of jobs) {
    const { slug } = job;
    if (!slug) { console.error("  skipping a job with no slug"); continue; }
    const outPath = join(outputDir, `${prefix}-${slug}.png`);
    try {
      let rawPath;
      if (job.url) {
        rawPath = join(rawDir, `${slug}.png`);
        process.stdout.write(`  ↓ capturing ${slug} … `);
        await capture(browser, {
          url: job.url,
          outPath: rawPath,
          ...captureDefaults,
          ...(job.capture || {}),
        });
        process.stdout.write("ok\n");
      } else if (job.file) {
        rawPath = resolve(baseDir, job.file);
      } else {
        console.error(`  ✗ ${slug}: needs a "url" or "file"`);
        continue;
      }
      await compose(browser, {
        rawPath,
        outPath,
        logoPath: job.logo ? resolve(baseDir, job.logo) : undefined,
        config: job.config,
      });
      console.log(`  ✓ ${prefix}-${slug}.png`);
      results.push({ slug, outPath, alt: job.alt });
    } catch (e) {
      console.error(`  ✗ ${slug}: ${e.message}`);
    }
  }
} finally {
  await browser.close();
}

console.log(`\nDone. ${results.length}/${jobs.length} banner(s) in ${outputDir}`);
