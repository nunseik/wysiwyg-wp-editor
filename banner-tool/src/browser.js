// One shared Chrome instance for a whole run. Uses the Google Chrome already
// installed on this machine (channel:"chrome"), so there's no big Chromium
// download from playwright.

import { chromium } from "playwright-core";

export async function launch() {
  // `--disable-blink-features=AutomationControlled` stops Chrome from
  // advertising itself as automated, which clears many (not all) bot
  // interstitials like Cloudflare's "verify you are human".
  return chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-blink-features=AutomationControlled"],
  });
}
