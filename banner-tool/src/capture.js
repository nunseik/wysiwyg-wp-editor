// Capturer: navigate to a course URL with headless Chrome and grab a raw
// screenshot to feed the compositor. Best-effort cookie-banner dismissal.
//
// Options (all optional except url/outPath):
//   viewport : {width,height}  default 1280x820
//   selector : CSS selector to screenshot just that element
//   clip     : {x,y,width,height} to screenshot a fixed region
//   waitFor  : CSS selector to wait for before shooting
//   waitMs   : extra settle time in ms (default 1200)
//   scrollY  : pixels to scroll down before shooting (default 0)
//   fullPage : screenshot the whole page instead of the viewport

const COOKIE_BUTTONS = [
  "#onetrust-accept-btn-handler",
  "button#truste-consent-button",
  "[aria-label='Accept all']",
  "[data-testid='accept-cookies']",
];
const COOKIE_TEXTS = ["Accept all", "Accept All", "Accept", "I agree", "Got it", "Allow all"];

async function dismissCookies(page) {
  for (const sel of COOKIE_BUTTONS) {
    try {
      const el = await page.$(sel);
      if (el) { await el.click({ timeout: 1500 }); return; }
    } catch {}
  }
  for (const text of COOKIE_TEXTS) {
    try {
      const btn = page.getByRole("button", { name: text, exact: false }).first();
      if (await btn.isVisible({ timeout: 500 })) { await btn.click({ timeout: 1500 }); return; }
    } catch {}
  }
}

/**
 * @param {import('playwright-core').Browser} browser
 * @param {object} opts
 * @param {string} opts.url
 * @param {string} opts.outPath
 */
// Scroll through the whole page in steps to trigger lazy-loaded content
// (Udemy's purchase card, images behind IntersectionObservers, etc.), then
// return to the top. Without this, sections still showing skeleton loaders
// get captured mid-load.
async function settleByScrolling(page) {
  // The in-page scroll is capped by both a max height and a wall-clock
  // deadline so a runaway/growing page (infinite scroll, ads) can't hang.
  // No img.decode() — a never-loading lazy image makes it hang forever.
  await page
    .evaluate(async () => {
      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const step = Math.round(window.innerHeight * 0.8);
      const max = Math.min(document.body ? document.body.scrollHeight : 0, 20000);
      const deadline = Date.now() + 8000;
      for (let y = 0; y < max && Date.now() < deadline; y += step) {
        window.scrollTo(0, y);
        await sleep(150);
      }
      window.scrollTo(0, 0);
      await sleep(400); // let lazy images swap in
    })
    .catch(() => {});
  // Bounded network settle; capped so ad/video pages that never idle don't stall.
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
}

export async function capture(browser, opts) {
  const {
    url,
    outPath,
    viewport = { width: 1280, height: 820 },
    selector,
    clip,
    waitFor,
    waitMs = 1200,
    scrollY = 0,
    fullPage = false,
    scrollSweep = true, // set false to skip the lazy-load scroll sweep
    proxy, // string like "socks5://localhost:1080" or a Playwright proxy object
  } = opts;

  // A US exit (e.g. `ssh -D 1080 you@us-vps` → "socks5://localhost:1080")
  // makes geo-locating providers serve their US/English page and US pricing.
  const proxyOpt =
    typeof proxy === "string" ? { server: proxy } : proxy || undefined;

  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 2, // crisper source; compositor downsamples to 1024 wide
    // Force English so geo-detecting providers (Rosetta Stone, etc.) don't
    // serve a localized page.
    locale: "en-US",
    extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" },
    userAgent:
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    ...(proxyOpt ? { proxy: proxyOpt } : {}),
  });
  // Hide the residual automation signal some bot-walls check for.
  await context.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => undefined });
  });
  const page = await context.newPage();
  try {
    // Navigate on domcontentloaded (fast + reliable). networkidle is avoided
    // on the critical path: ad/video-heavy pages (e.g. Great Courses) never
    // reach it, which would burn the whole timeout. Content is settled below
    // via a bounded `load` wait + the scroll sweep + waitMs instead.
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForLoadState("load", { timeout: 8000 }).catch(() => {});
    await dismissCookies(page);
    if (waitFor) await page.waitForSelector(waitFor, { timeout: 15000 }).catch(() => {});

    // Best-effort: some sites (e.g. Udemy) show a Cloudflare "verify you are
    // human" interstitial on first hit. Give it one reload + settle to clear.
    const looksBlocked = await page
      .evaluate(() =>
        /security verification|verify you are human|are not a bot/i.test(
          document.body?.innerText || ""
        )
      )
      .catch(() => false);
    if (looksBlocked) {
      await page.waitForTimeout(4000);
      await page.reload({ waitUntil: "domcontentloaded", timeout: 30000 }).catch(() => {});
      await page.waitForLoadState("load", { timeout: 8000 }).catch(() => {});
      await dismissCookies(page);
      await page.waitForTimeout(2500);
    }

    if (scrollSweep && !selector) await settleByScrolling(page);
    if (scrollY) await page.evaluate((y) => window.scrollTo(0, y), scrollY);
    if (waitMs) await page.waitForTimeout(waitMs);

    if (selector) {
      const el = await page.waitForSelector(selector, { timeout: 15000 });
      await el.screenshot({ path: outPath });
    } else {
      await page.screenshot({ path: outPath, fullPage, clip });
    }
  } finally {
    // Some pages (video/ad-heavy) make context.close() hang; don't let cleanup
    // stall the run — move on after a few seconds.
    await Promise.race([
      context.close(),
      new Promise((r) => setTimeout(r, 5000)),
    ]);
  }
  return outPath;
}
