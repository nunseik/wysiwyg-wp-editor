// Render a resolved banner page to a PNG using headless Chrome. This is the one
// export path; the studio's /render endpoint and the CLI both call it, so a
// preview and its exported PNG are pixel-identical.

import { renderPage } from "./resolve.js";

export const CANVAS = { w: 1024, h: 512 };

/**
 * @param {import('playwright-core').Browser} browser
 * @param {object} userConfig - theme name + overrides (see README)
 * @param {object} [opts]
 * @param {string} [opts.outPath] - write the PNG here (also returns the buffer)
 * @param {string} [opts.baseDir] - dir for relative illustration paths
 * @param {number} [opts.scale]   - device scale factor (2 = crisp 2048x1024; 1 = 1024x512)
 * @returns {Promise<Buffer>}
 */
export async function renderBanner(browser, userConfig, opts = {}) {
  const scale = opts.scale || 2;
  const html = renderPage(userConfig, { baseDir: opts.baseDir });

  const page = await browser.newPage({
    viewport: { width: CANVAS.w, height: CANVAS.h },
    deviceScaleFactor: scale,
  });
  try {
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(async () => { await (document.fonts && document.fonts.ready); });
    // Wait until banner.html finishes fitting the title.
    await page
      .waitForFunction(() => window.__BANNER_READY__ === true, { timeout: 5000 })
      .catch(() => {});
    const buf = await page.screenshot({
      clip: { x: 0, y: 0, width: CANVAS.w, height: CANVAS.h },
      ...(opts.outPath ? { path: opts.outPath } : {}),
    });
    return buf;
  } finally {
    await page.close();
  }
}
