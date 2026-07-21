// Frame template for Class Central BCG course banners.
//
// The frame IS the Figma export: banner-tool/bcg-screenshot-template.svg.
// Everything except a transparent "window" rectangle is painted by the SVG
// (gray padding, navy header + drop shadow, pill, dots, and the vector
// `class central` watermark). We place the course screenshot behind that
// window and overlay the SVG on top — so the output matches Figma exactly.
//
// To update the frame: edit it in Figma, re-export over the same SVG file,
// and (only if you moved the frame's inner opening) update WINDOW below.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

export const CONFIG = {
  canvas: { w: 1024, h: 512 },
  // The transparent opening in the SVG where the screenshot shows through.
  // Measured from bcg-screenshot-template.svg: gray strips are 74px on the
  // sides and the navy header ends at y=100; frame runs to the bottom edge.
  window: { left: 74, top: 100, width: 876, height: 412 },
  // The frame artwork.
  svgFile: "../bcg-screenshot-template.svg",
  // Optional logo box (bottom-left), drawn on top of everything. Disabled for
  // now — flip `enabled` and pass a logo file per job to turn it on later.
  logo: { enabled: false, left: 74, bottom: 40, boxPad: 18, boxRadius: 10, maxH: 60 },
};

let _svgCache = null;
function loadSvg(file) {
  if (_svgCache && _svgCache.file === file) return _svgCache.text;
  let text = readFileSync(join(__dirname, file), "utf8");
  // Strip any XML prolog so it can be inlined into HTML.
  text = text.replace(/<\?xml[^>]*\?>/i, "").trim();
  _svgCache = { file, text };
  return text;
}

/**
 * Build a self-contained HTML document that renders one banner.
 * @param {object} opts
 * @param {string} opts.imageDataUri - the raw screenshot as a data: URI
 * @param {string} [opts.logoDataUri] - optional logo as a data: URI
 * @param {object} [opts.config] - geometry overrides (merged shallowly)
 */
export function renderHTML({ imageDataUri, logoDataUri, config = {} }) {
  const c = { ...CONFIG, ...config };
  const { canvas, window: win, logo } = c;
  const svg = loadSvg(c.svgFile);

  const logoBox =
    logo.enabled && logoDataUri
      ? `<div style="position:absolute;left:${logo.left}px;bottom:${logo.bottom}px;
            background:#fff;border-radius:${logo.boxRadius}px;padding:${logo.boxPad}px;
            box-shadow:0 2px 10px rgba(0,0,0,.12);line-height:0;z-index:2;">
           <img src="${logoDataUri}" style="max-height:${logo.maxH}px;display:block;" />
         </div>`
      : "";

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { margin:0; padding:0; box-sizing:border-box; }
    html,body { width:${canvas.w}px; height:${canvas.h}px; }
    .canvas { position:relative; width:${canvas.w}px; height:${canvas.h}px; overflow:hidden; background:#F4F4F4; }
    /* Screenshot sits behind the frame, clipped to the transparent window. */
    .window { position:absolute; left:${win.left}px; top:${win.top}px;
              width:${win.width}px; height:${win.height}px; overflow:hidden; z-index:0; }
    .window img { width:100%; height:100%; object-fit:cover; object-position:top center; display:block; }
    /* The Figma frame overlays everything; its window is transparent. */
    .frame { position:absolute; left:0; top:0; z-index:1; pointer-events:none; }
    .frame svg { display:block; }
  </style></head><body>
    <div class="canvas">
      <div class="window"><img src="${imageDataUri}" alt="" /></div>
      <div class="frame">${svg}</div>
      ${logoBox}
    </div>
  </body></html>`;
}
