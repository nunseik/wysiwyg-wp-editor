// Resolver: turn a user config (theme name + overrides) into a fully-resolved,
// self-contained CONFIG (all assets inlined as strings / data-URIs), and inject
// it into banner.html to produce a standalone HTML page.
//
// The same resolved page is used by BOTH drivers:
//   - render.js / cli.js  -> Chrome screenshots it to a PNG
//   - server.js           -> serves it into the studio's live-preview iframe
// so what you preview is exactly what exports.

import { readFileSync, existsSync } from "node:fs";
import { extname, resolve as resolvePath, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveTheme } from "./tokens.js";
import { buildBackground } from "./backgrounds.js";
import { buildDecoration } from "./decorations.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(__dirname, "..");
const ASSETS = join(ROOT, "assets");
const ILL_DIR = join(ASSETS, "illustrations");
const LAND_DIR = join(ASSETS, "landmarks");
const BRAND_DIR = join(ASSETS, "brand");

const FONT_MIME = { ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".otf": "font/otf" };
const IMG_MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };

function readIfExists(p) {
  return existsSync(p) ? readFileSync(p, "utf8") : "";
}
function stripSvgProlog(svg) {
  return svg.replace(/<\?xml[^>]*\?>/i, "").replace(/<!DOCTYPE[^>]*>/i, "").trim();
}
function dataUri(path, mimeMap) {
  const ext = extname(path).toLowerCase();
  const mime = mimeMap[ext] || "application/octet-stream";
  return `data:${mime};base64,${readFileSync(path).toString("base64")}`;
}
function slug(s) {
  return String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

let _illMap = null;
function illMap() {
  if (!_illMap) {
    try {
      _illMap = JSON.parse(readFileSync(join(ILL_DIR, "illustrations.json"), "utf8"));
    } catch {
      _illMap = { default: "education.svg", map: {} };
    }
  }
  return _illMap;
}

/** Resolve the illustration to inline HTML (svg markup, or <img> for raster/data). */
function resolveIllustration(userConfig, baseDir) {
  const key = userConfig.illustration || slug(userConfig.title) || "default";

  // data: URI -> <img>
  if (typeof key === "string" && key.startsWith("data:")) {
    if (key.startsWith("data:image/svg+xml")) {
      // keep tinting: try to decode inline
      const m = key.match(/^data:image\/svg\+xml(;base64)?,(.*)$/s);
      if (m) {
        const raw = m[1] ? Buffer.from(m[2], "base64").toString("utf8") : decodeURIComponent(m[2]);
        return stripSvgProlog(raw);
      }
    }
    return `<img src="${key}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"/>`;
  }

  // filesystem path (contains a slash or a leading dot) -> resolve relative to config dir
  if (typeof key === "string" && (key.includes("/") || key.startsWith("."))) {
    const p = resolvePath(baseDir || ROOT, key);
    const ext = extname(p).toLowerCase();
    if (ext === ".svg" && existsSync(p)) return stripSvgProlog(readFileSync(p, "utf8"));
    if (IMG_MIME[ext] && existsSync(p))
      return `<img src="${dataUri(p, IMG_MIME)}" alt="" style="width:100%;height:100%;object-fit:contain;display:block"/>`;
    // fall through to default if the path is bad
  }

  // library key
  const { default: def, map } = illMap();
  const file = (map && map[key]) || (existsSync(join(ILL_DIR, `${key}.svg`)) ? `${key}.svg` : def);
  const full = join(ILL_DIR, file);
  return existsSync(full) ? stripSvgProlog(readFileSync(full, "utf8")) : "";
}

/**
 * For a "landmark" decoration, inline the landmark silhouette from a config so
 * decorations.js can draw it inside the roundel. Reads assets/landmarks/<key>.svg
 * (or a path relative to the config dir), strips its <svg> wrapper + all fill
 * attributes (so it inherits the tint), and returns the inner markup + viewBox.
 */
function resolveLandmark(dec, baseDir) {
  if (!dec || dec.type !== "landmark" || dec.art != null) return dec;
  const key = dec.landmark || "";
  let p;
  if (key.includes("/") || key.startsWith(".")) p = resolvePath(baseDir || ROOT, key);
  else p = join(LAND_DIR, `${key}.svg`);
  if (!existsSync(p)) return { ...dec, art: "" };
  const raw = readFileSync(p, "utf8");
  const vbMatch = raw.match(/viewBox="([^"]+)"/i);
  const viewBox = vbMatch ? vbMatch[1].trim().split(/[\s,]+/).map(Number) : [0, 0, 1200, 1200];
  // inner markup only, with all hard-coded fills removed so the tint applies
  const inner = stripSvgProlog(raw)
    .replace(/<svg[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "")
    .replace(/\s(fill|stroke)="[^"]*"/gi, "");
  return { ...dec, art: inner, viewBox };
}

function resolveFont() {
  let brand = { titleFontFamily: "CCBrand", titleFontFiles: [] };
  try {
    brand = { ...brand, ...JSON.parse(readFileSync(join(ROOT, "brand.config.json"), "utf8")) };
  } catch { /* use defaults */ }

  // Each entry is either a path string (weight range 100–900) or an object
  // { file, weight, style } so distinct weights (Bold 700, Black 900) render true.
  const entryFile = (e) => (typeof e === "string" ? e : e.file);
  const entries = (brand.titleFontFiles || []).filter((e) => existsSync(join(ROOT, entryFile(e))));
  const systemStack = "'Arial Black','Helvetica Neue',Arial,sans-serif";
  if (!entries.length) {
    return { fontFace: "", titleFont: `'${brand.titleFontFamily}', ${systemStack}` };
  }
  const faces = entries
    .map((e) => {
      const f = entryFile(e);
      const ext = extname(f).toLowerCase();
      const fmt = ext === ".woff2" ? "woff2" : ext === ".woff" ? "woff" : ext === ".otf" ? "opentype" : "truetype";
      const weight = typeof e === "object" && e.weight != null ? e.weight : "100 900";
      const style = (typeof e === "object" && e.style) || "normal";
      return `@font-face{font-family:'${brand.titleFontFamily}';src:url(${dataUri(join(ROOT, f), FONT_MIME)}) format('${fmt}');font-weight:${weight};font-style:${style};font-display:block;}`;
    })
    .join("\n");
  return { fontFace: faces, titleFont: `'${brand.titleFontFamily}', ${systemStack}` };
}

/**
 * Resolve a user config into the self-contained CONFIG object banner.html expects.
 * @param {object} userConfig
 * @param {object} [opts] { baseDir } - directory for relative illustration paths
 */
export function resolveConfig(userConfig = {}, opts = {}) {
  const baseDir = opts.baseDir || ROOT;
  const theme = resolveTheme(userConfig);
  const bg = buildBackground(theme.background);
  const decorationSvg = buildDecoration(resolveLandmark(theme.decoration, baseDir));
  const font = resolveFont();

  const ccIcon = stripSvgProlog(readIfExists(join(BRAND_DIR, "cc-icon.svg")));
  const wordmarkFile = theme.wordmark === "dark" ? "wordmark-dark.svg" : "wordmark-light.svg";
  const wordmark = stripSvgProlog(readIfExists(join(BRAND_DIR, wordmarkFile)));

  return {
    title: userConfig.title || "",
    titleColor: theme.titleColor,
    titleFont: font.titleFont,
    fontFace: font.fontFace,
    tag: {
      text: (userConfig.tag && userConfig.tag.text) || "BEST COURSES",
      bg: theme.tag.bg,
      fg: theme.tag.fg,
    },
    ccIcon,
    wordmark,
    backgroundCss: bg.css,
    backgroundSvg: bg.svg,
    decorationSvg,
    illustration: resolveIllustration(userConfig, baseDir),
    tint: theme.illustrationTint,
    illustrationScale: userConfig.illustrationScale || 1,
    illustrationX: userConfig.illustrationX,
    illustrationY: userConfig.illustrationY,
    layout: userConfig.layout || {},
  };
}

let _template = null;
function template() {
  if (_template == null) _template = readFileSync(join(ROOT, "banner.html"), "utf8");
  return _template;
}

/** Produce a standalone HTML page for a user config (CONFIG injected). */
export function renderPage(userConfig = {}, opts = {}) {
  const cfg = resolveConfig(userConfig, opts);
  const json = JSON.stringify(cfg).replace(/<\/(script)/gi, "<\\/$1");
  const inject = `<script>window.CONFIG=${json};</script>`;
  // Insert right after <body> so it runs before banner.html's render() call.
  return template().replace(/<body>/i, `<body>\n${inject}`);
}
