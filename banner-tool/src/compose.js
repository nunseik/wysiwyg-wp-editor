// Compositor: take a raw screenshot and render it inside the BCG frame,
// producing an exact 1024x512 PNG. Uses headless Chrome (via playwright-core)
// to render the HTML/CSS template, so the output matches the template pixel
// for pixel.

import { readFileSync } from "node:fs";
import { extname } from "node:path";
import { renderHTML, CONFIG } from "./template.js";

function fileToDataUri(path) {
  const ext = extname(path).toLowerCase();
  const mime =
    ext === ".jpg" || ext === ".jpeg"
      ? "image/jpeg"
      : ext === ".webp"
      ? "image/webp"
      : "image/png";
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}

/**
 * @param {import('playwright-core').Browser} browser
 * @param {object} opts
 * @param {string} opts.rawPath   - path to the raw screenshot to frame
 * @param {string} opts.outPath   - where to write the finished PNG
 * @param {string} [opts.logoPath]- optional logo image (only used if config.logo.enabled)
 * @param {object} [opts.config]  - geometry overrides
 */
export async function compose(browser, { rawPath, outPath, logoPath, config }) {
  const imageDataUri = fileToDataUri(rawPath);
  const logoDataUri = logoPath ? fileToDataUri(logoPath) : undefined;
  const html = renderHTML({ imageDataUri, logoDataUri, config });

  const { w, h } = { ...CONFIG.canvas, ...(config?.canvas || {}) };
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
  });
  try {
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => document.fonts?.ready);
    await page.screenshot({ path: outPath, clip: { x: 0, y: 0, width: w, height: h } });
  } finally {
    await page.close();
  }
  return outPath;
}
