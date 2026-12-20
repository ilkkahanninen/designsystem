// Compares two runs of an app's visual tests, picture by picture:
//
//   node audit/compare.mjs <before folder> <after folder> [<out folder>]
//
// For each picture in both folders it says how many pixels differ and the box around them, and
// writes the after picture with those pixels in magenta to the out folder, by default a folder
// "compare" beside the after folder. A screen that shows nothing new must not change. A text caret
// blinks, so a picture with a focused text box may differ by the caret alone.
//
// Its use is the first slice of an integration (integrations/README.md, step 2): run the app's
// visual tests once before the wiring, keep the pictures, and compare after it. The audit allows
// the regions not moved yet, so only a comparison sees what the design system's base stylesheet
// did to them. Found in Mapmaker, whose old editor shrank to the top half of the window once the
// design system loaded, with no finding on any screen.

import { createServer } from "node:http";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { startChrome, connect } from "./runner.mjs";
import { TYPES } from "../scripts/lib/serve.mjs";

const [beforeArg, afterArg, outArg] = process.argv.slice(2);
if (!beforeArg || !afterArg) {
  console.error("usage: node audit/compare.mjs <before folder> <after folder> [<out folder>]");
  process.exit(2);
}
const before = resolve(beforeArg), after = resolve(afterArg);
const out = resolve(outArg ?? join(dirname(after), "compare"));
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

// A channel may differ this much before a pixel counts: a font's smoothing varies by a step or two.
const TOLERANCE = 24;

const pictures = (dir) => readdirSync(dir).filter((n) => n.endsWith(".png"));
const inBefore = new Set(pictures(before));
const names = pictures(after).filter((n) => inBefore.has(n)).sort();
const onlyOne = [...pictures(after).filter((n) => !inBefore.has(n)), ...[...inBefore].filter((n) => !pictures(after).includes(n))];

// The browser reads both pictures from here: /before/<name> and /after/<name>.
const server = createServer((request, response) => {
  const [, side, name] = decodeURIComponent(new URL(request.url, "http://x").pathname).split("/");
  const dir = side === "before" ? before : side === "after" ? after : null;
  if (!dir || !name || basename(name) !== name) {
    response.writeHead(side ? 404 : 200, { "content-type": TYPES[".html"] });
    return response.end(side ? "" : "<!doctype html><title>compare</title>");
  }
  try {
    const body = readFileSync(join(dir, name));
    response.writeHead(200, { "content-type": TYPES[".png"] });
    response.end(body);
  } catch {
    response.writeHead(404);
    response.end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
const chrome = await startChrome();
const { send, close } = await connect(chrome.port, { timeout: 60000 });
let changed = 0;
try {
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/` });
  await new Promise((r) => setTimeout(r, 300));
  for (const name of names) {
    const r = await send("Runtime.evaluate", {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        const load = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
        const a = await load(${JSON.stringify(`/before/${name}`)}), b = await load(${JSON.stringify(`/after/${name}`)});
        const w = Math.max(a.width, b.width), h = Math.max(a.height, b.height);
        const pixels = (img) => { const c = new OffscreenCanvas(w, h); const x = c.getContext("2d"); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h); };
        const A = pixels(a), B = pixels(b);
        let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]);
          if (d <= ${TOLERANCE}) continue;
          n++;
          x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
          B.data[i] = 255; B.data[i + 1] = 0; B.data[i + 2] = 255; B.data[i + 3] = 255;
        }
        let png = "";
        if (n) {
          const c = new OffscreenCanvas(w, h); c.getContext("2d").putImageData(B, 0, 0);
          const bytes = new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer());
          for (let i = 0; i < bytes.length; i += 0x8000) png += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
          png = btoa(png);
        }
        return { n, box: [x0, y0, x1, y1], sizes: [a.width, a.height, b.width, b.height], png };
      })()`,
    });
    if (r.exceptionDetails) throw new Error(`${name}: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    const { n, box, sizes, png } = r.result.value;
    const resized = sizes[0] !== sizes[2] || sizes[1] !== sizes[3] ? `, was ${sizes[0]}×${sizes[1]} and is ${sizes[2]}×${sizes[3]}` : "";
    if (!n && !resized) continue;
    changed++;
    if (png) writeFileSync(join(out, name), Buffer.from(png, "base64"));
    console.log(`${name}: ${n} px differ${n ? ` between ${box[0]},${box[1]} and ${box[2]},${box[3]}` : ""}${resized}`);
  }
} finally {
  close();
  chrome.close();
  server.close();
}
for (const name of onlyOne) console.log(`${name}: in one run only`);
console.log(`${names.length} pictures compared, ${changed} changed.${changed ? ` The changes in magenta: ${out}` : ""}`);
