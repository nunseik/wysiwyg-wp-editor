// Studio server: serves the composer UI + a live-preview endpoint + a PNG export
// endpoint. The live preview and the exported PNG both go through the same
// resolver/renderer, so what you see is what you get.
//
//   GET  /                     -> studio.html
//   GET  /banner?c=<json>      -> resolved banner page (for the preview iframe)
//   GET  /api/meta             -> options for the controls (themes, bg, decor, illustrations)
//   POST /render  {config,scale}-> image/png
//   GET  /assets/*             -> static assets
//
// Run: node src/server.js [--port 4321]

import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { renderPage, ROOT } from "./resolve.js";
import { renderBanner } from "./render.js";
import { launch } from "./browser.js";
import { themes } from "./tokens.js";
import { BACKGROUND_TYPES } from "./backgrounds.js";
import { DECORATION_TYPES } from "./decorations.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".css": "text/css",
  ".js": "text/javascript",
};

let _browser = null;
async function browser() {
  if (!_browser) _browser = await launch();
  return _browser;
}

function meta() {
  const map = (() => {
    try {
      return JSON.parse(readFileSync(join(ROOT, "assets/illustrations/illustrations.json"), "utf8")).map || {};
    } catch {
      return {};
    }
  })();
  return {
    themes: Object.entries(themes).map(([key, t]) => ({ key, label: t.label || key })),
    backgrounds: BACKGROUND_TYPES,
    decorations: DECORATION_TYPES,
    illustrations: Object.keys(map).sort(),
  };
}

function send(res, status, body, type = "text/plain") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

function serveStatic(res, urlPath) {
  // Only serve from within ROOT.
  const rel = normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, rel);
  if (!file.startsWith(ROOT) || !existsSync(file)) return send(res, 404, "Not found");
  send(res, 200, readFileSync(file), MIME[extname(file).toLowerCase()] || "application/octet-stream");
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;

    if (req.method === "GET" && (path === "/" || path === "/studio.html")) {
      return send(res, 200, readFileSync(join(ROOT, "studio.html")), MIME[".html"]);
    }

    if (req.method === "GET" && path === "/api/meta") {
      return send(res, 200, JSON.stringify(meta()), MIME[".json"]);
    }

    if (req.method === "GET" && path === "/banner") {
      const c = url.searchParams.get("c");
      let cfg = {};
      if (c) { try { cfg = JSON.parse(c); } catch { cfg = {}; } }
      return send(res, 200, renderPage(cfg), MIME[".html"]);
    }

    if (req.method === "POST" && path === "/render") {
      let raw = "";
      req.on("data", (d) => (raw += d));
      req.on("end", async () => {
        try {
          const { config = {}, scale = 2 } = JSON.parse(raw || "{}");
          const buf = await renderBanner(await browser(), config, { scale: Number(scale) || 2 });
          res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "no-store" });
          res.end(buf);
        } catch (err) {
          send(res, 500, "render error: " + err.message);
        }
      });
      return;
    }

    if (req.method === "GET" && (path.startsWith("/assets/") || path === "/banner.html")) {
      return serveStatic(res, path);
    }

    send(res, 404, "Not found");
  } catch (err) {
    send(res, 500, "server error: " + err.message);
  }
});

const portArg = process.argv.indexOf("--port");
const PORT = portArg > -1 ? Number(process.argv[portArg + 1]) : Number(process.env.PORT) || 4321;
server.listen(PORT, () => {
  console.log(`Banner studio → http://localhost:${PORT}/`);
  console.log("(Ctrl-C to stop)");
});
