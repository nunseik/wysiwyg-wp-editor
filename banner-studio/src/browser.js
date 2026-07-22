// One shared Chrome instance per run. Uses the Google Chrome already installed
// on this machine (channel:"chrome"), so there's no big Chromium download.
// (Same approach as ../../banner-tool/src/browser.js.)

import { chromium } from "playwright-core";

export async function launch() {
  return chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--disable-blink-features=AutomationControlled"],
  });
}
