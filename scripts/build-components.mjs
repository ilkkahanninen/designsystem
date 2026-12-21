#!/usr/bin/env node
// Builds the component stylesheet. No dependencies.
//
// Reads   components/*.css in the order below, and dist/tokens.css
// Checks  - every --ds-* custom property a component uses is a token that exists
//         - colours come from tokens: no hex, rgb(), hsl() or oklch() values (P8.1: only token pairs are contrast-checked)
//         - logical properties only: no left/right/top/bottom, width or height (P12.7)
//         - every class is a plain lower-case name; components define no tokens of their own; all rules sit in a ds.* cascade layer
//         - no :has() inside another :has(), which browsers drop without a word
// Writes  dist/components.css
//         dist/classes.json: every class the components use. These names are reserved: an app's own
//         stylesheet must not style them, since an app's rules sit outside the layers and would win.
//         The audit and the apps' styles tests read the list.
//
// Usage:  node scripts/build-components.mjs           build, or exit 1 and write nothing if a check fails
//         node scripts/build-components.mjs --check   run the checks only, and fail if dist/components.css is out of date

import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { join, dirname, relative, sep } from "node:path";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "components");
const OUT = join(ROOT, "dist", "components.css");
const CHECK_ONLY = process.argv.includes("--check");
const ORDER = ["base", "icon", "button", "field", "choice", "error-summary", "combobox", "range", "tooltip", "status", "note", "shell", "breadcrumb", "localnav", "sheet", "panes", "panel", "toolbar", "tabs", "menu", "dialog", "preview", "frame", "countdown", "palette", "table", "reorder", "progress"]; // base first: it declares the layer order
const FOREIGN_CLASSES = new Set(["htmx-request"]); // classes other tools set, which components may react to

const errors = [];
const reserved = new Set(); // every class the components use
const tokens = new Set((await readFile(join(ROOT, "dist", "tokens.css"), "utf8")).match(/--ds-[a-z0-9-]+(?=\s*:)/g));

const PHYSICAL = [
  [/(?<![\w-])(margin|padding|border|inset)-(left|right|top|bottom)(?![\w])/, "use the -inline-start/-inline-end/-block-start/-block-end form"],
  [/(?<![\w-])border-(top|bottom)-(left|right)-radius(?![\w])/, "use border-start-start-radius and its siblings"],
  [/(?<![\w-])(left|right|top|bottom)\s*:/, "use inset-inline-start, inset-inline-end, inset-block-start or inset-block-end"],
  [/(?<![\w-])(min-|max-)?(width|height)\s*:/, "use inline-size and block-size"],
  [/(?<![\w-])(text-align|float|clear)\s*:\s*(left|right)/, "use start and end"],
];

const files = (await readdir(SRC)).filter((f) => f.endsWith(".css")).map((f) => f.slice(0, -4));
for (const f of files) if (!ORDER.includes(f)) errors.push(`components/${f}.css is not in ORDER in scripts/build-components.mjs`);
for (const f of ORDER) if (!files.includes(f)) errors.push(`components/${f}.css is listed in ORDER but missing`);

// The opt-out. A region marked data-ds-off, such as a third-party widget or a part of an app that
// hasn't moved yet, keeps the browser's own styles: every selector gets this suffix on its subject.
// It sits in :where(), so it adds no specificity. A rule whose comment says "opted-out regions too"
// keeps applying there (the reduced-motion safety net), and so do rules on html, body and :root.
const OPT_OUT = ":where(:not([data-ds-off], [data-ds-off] *))";
const KEEP = /opted-out regions too/;

// Splits at top-level commas or combinators, ignoring those inside (), [] and strings.
function splitTop(text, at) {
  const parts = [];
  let depth = 0, quote = null, start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = null; continue; }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (depth === 0 && at(ch)) { parts.push([start, i]); start = i + 1; }
  }
  parts.push([start, text.length]);
  return parts;
}

function optOutSelector(sel) {
  const lead = sel.match(/^\s*/)[0], trail = sel.match(/\s*$/)[0];
  const body = sel.trim();
  const compounds = splitTop(body, (ch) => /[\s>+~]/.test(ch)).map(([a, b]) => body.slice(a, b)).filter(Boolean);
  const subject = compounds.at(-1) ?? "";
  if (/^(html|body|:root)\b/.test(subject)) return sel;
  // Before a trailing pseudo-element, at the top level of the selector.
  let cut = body.length, depth = 0;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === "(" || ch === "[") depth++;
    else if (ch === ")" || ch === "]") depth--;
    else if (depth === 0 && ch === ":" && body[i + 1] === ":") { cut = i; break; }
  }
  return lead + body.slice(0, cut) + OPT_OUT + body.slice(cut) + trail;
}

function addOptOut(css, file) {
  let out = "", from = 0, preludeStart = 0, i = 0;
  const stack = []; // "rule", "keyframes" or "at"
  while (i < css.length) {
    if (css.startsWith("/*", i)) { const end = css.indexOf("*/", i + 2); i = end < 0 ? css.length : end + 2; continue; }
    const ch = css[i];
    if (ch === '"' || ch === "'") { const q = ch; i++; while (i < css.length && css[i] !== q) i += css[i] === "\\" ? 2 : 1; i++; continue; }
    if (ch === "{") {
      const prelude = css.slice(preludeStart, i);
      const leading = prelude.match(/^(?:\s|\/\*[\s\S]*?\*\/)*/)[0];
      const selector = prelude.slice(leading.length);
      if (selector.startsWith("@")) stack.push(/^@(-webkit-)?keyframes\b/.test(selector) ? "keyframes" : "at");
      else {
        const inKeyframes = stack.includes("keyframes");
        stack.push("rule");
        if (!inKeyframes && !KEEP.test(leading)) {
          if (selector.includes("/*")) errors.push(`${file}: a comment inside the selector "${selector.trim().slice(0, 50)}"`);
          const rewritten = splitTop(selector, (c) => c === ",").map(([a, b]) => optOutSelector(selector.slice(a, b))).join(",");
          out += css.slice(from, preludeStart + leading.length) + rewritten;
          from = i;
        }
      }
      preludeStart = i + 1;
    } else if (ch === "}") { stack.pop(); preludeStart = i + 1; }
    else if (ch === ";" && stack.at(-1) !== "rule") preludeStart = i + 1;
    i++;
  }
  return out + css.slice(from);
}

const parts = [];
for (const name of ORDER.filter((f) => files.includes(f))) {
  const css = await readFile(join(SRC, `${name}.css`), "utf8");
  parts.push(addOptOut(css, `components/${name}.css`).trimEnd());
  const at = (i) => `components/${name}.css:${css.slice(0, i).split("\n").length}`;
  // Blank out comments, keeping line numbers.
  const code = css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));

  for (const m of code.matchAll(/var\(\s*(--ds-[a-z0-9-]+)/g))
    if (!tokens.has(m[1])) errors.push(`${at(m.index)}: ${m[1]} is not a token in dist/tokens.css`);
  for (const m of code.matchAll(/(?<![\w-])(--ds-[a-z0-9-]+)\s*:/g))
    errors.push(`${at(m.index)}: components don't define tokens (${m[1]}); private properties start with --_`);
  for (const m of code.matchAll(/#[0-9a-fA-F]{3,8}\b|(?<![\w-])(rgba?|hsla?|oklch|oklab|lab|lch|color)\(/g))
    errors.push(`${at(m.index)}: colour value "${m[0]}": colours come from tokens`);
  // A width in a media or container query is a condition, not a property: blank those out for this check.
  const rules = code.replace(/@(?:media|container)[^{]*/g, (q) => q.replace(/[^\n]/g, " "));
  for (const [re, hint] of PHYSICAL)
    for (const m of rules.matchAll(new RegExp(re.source, "g")))
      errors.push(`${at(m.index)}: "${m[0].trim()}" is a physical property: ${hint} (P12.7)`);
  // Class names, read from selectors only: the text before each "{".
  for (const m of code.matchAll(/(^|[{}])([^{}]*)(?=\{)/g)) {
    const selector = m[2];
    if (selector.trimStart().startsWith("@")) continue;
    for (const c of selector.matchAll(/\.([A-Za-z_][\w-]*)/g))
      if (FOREIGN_CLASSES.has(c[1])) continue;
      else if (!/^[a-z][a-z-]*$/.test(c[1])) errors.push(`${at(m.index + m[1].length + c.index)}: class .${c[1]} is not a plain lower-case name`);
      else reserved.add(c[1]);
  }
  // A :has() inside another :has() is invalid, and the browser drops the whole rule without a word.
  for (const m of code.matchAll(/:has\(/g)) {
    let depth = 1, i = m.index + 5;
    while (depth && i < code.length) { if (code[i] === "(") depth++; else if (code[i] === ")") depth--; i++; }
    if (code.slice(m.index + 5, i - 1).includes(":has(")) errors.push(`${at(m.index)}: a :has() inside another :has(): browsers drop the whole rule`);
  }
  // Everything is layered: at the top level, only "@layer ds.x, ds.y;" statements and "@layer ds.x { }" blocks.
  let depth = 0, top = "";
  const LAYERS = /^@layer\s+ds\.[a-z]+(\s*,\s*ds\.[a-z]+)*$/;
  const topLevel = (text) => {
    const t = text.trim().replace(/\s+/g, " ");
    if (t && !LAYERS.test(t)) errors.push(`components/${name}.css: "${t.slice(0, 60)}" is outside a ds.* cascade layer`);
  };
  for (const ch of code) {
    if (ch === "{") { if (depth === 0) { topLevel(top); top = ""; } depth++; }
    else if (ch === "}") depth--;
    else if (depth === 0) { if (ch === ";") { topLevel(top); top = ""; } else top += ch; }
  }
  topLevel(top);
  if (depth !== 0) errors.push(`components/${name}.css: unbalanced braces`);
}

const banner = `/* Generated by scripts/build-components.mjs from components/*.css. Don't edit.
   Load after dist/tokens.css and fonts/fonts.css. */\n\n`;
const out = banner + parts.join("\n\n") + "\n";
const CLASSES = join(ROOT, "dist", "classes.json");
const classes = JSON.stringify({
  about: "Generated by scripts/build-components.mjs. The classes the components use: reserved, so an app's own stylesheet must not style them.",
  reserved: [...reserved].sort(),
}, null, 2) + "\n";

// What an app serves: dist/, fonts/ and components/*.js, with their relative layout kept. Nothing in
// them may refer outside them, or an app that serves only those three folders gets a broken page.
const SHIPPED = ["dist", "fonts", "components"];
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
const insideShipped = (from, ref) => {
  if (/^([a-z][a-z0-9+.-]*:|\/)/i.test(ref)) return false; // a scheme or an absolute path
  const target = join(dirname(from), ref.split(/[?#]/)[0]);
  return SHIPPED.some((dir) => target === join(ROOT, dir) || target.startsWith(join(ROOT, dir) + sep)) && existsSync(target);
};
const shippedCss = [
  join(ROOT, "dist", "tokens.css"), join(ROOT, "fonts", "fonts.css"),
  ...(await readdir(join(ROOT, "dist", "accents"))).filter((f) => f.endsWith(".css")).map((f) => join(ROOT, "dist", "accents", f)),
];
for (const [file, text] of [[OUT, out], ...await Promise.all(shippedCss.map(async (f) => [f, await readFile(f, "utf8")]))]) {
  const code = stripComments(text);
  if (/@import\b/.test(code)) errors.push(`${relative(ROOT, file)}: @import is not allowed in a file apps serve`);
  for (const m of code.matchAll(/url\(\s*(["']?)([^"')]+)\1\s*\)/g)) {
    if (m[2].startsWith("data:")) continue;
    if (!insideShipped(file, m[2])) errors.push(`${relative(ROOT, file)}: url(${m[2]}) points outside dist/, fonts/ and components/, or at a file that does not exist`);
  }
}
for (const f of (await readdir(SRC)).filter((f) => f.endsWith(".js"))) {
  const file = join(SRC, f);
  const code = stripComments(await readFile(file, "utf8"));
  for (const m of code.matchAll(/\b(?:import|export)\s[^"'`;]*?from\s*["']([^"']+)["']|\bimport\s*["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/g)) {
    const ref = m[1] ?? m[2] ?? m[3];
    if (!ref.startsWith("./") || !insideShipped(file, ref)) errors.push(`components/${f}: import "${ref}" must be a relative path to a file in components/`);
  }
}

if (CHECK_ONLY && !errors.length) {
  const current = await readFile(OUT, "utf8").catch(() => "");
  if (current !== out) errors.push("dist/components.css is out of date: run node scripts/build-components.mjs");
  if ((await readFile(CLASSES, "utf8").catch(() => "")) !== classes) errors.push("dist/classes.json is out of date: run node scripts/build-components.mjs");
}
if (errors.length) {
  for (const e of errors) console.error("  ✗ " + e);
  console.error(`${errors.length} problem${errors.length === 1 ? "" : "s"}. Nothing written.`);
  process.exit(1);
}
console.log(`Components: ${parts.length} stylesheets; every token exists, colours come from tokens, properties are logical, classes are plain names, no :has() is nested, and the files apps serve refer to nothing outside dist/, fonts/ and components/.`);
if (CHECK_ONLY) console.log("All checks pass (--check: nothing written).");
else {
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, out);
  await writeFile(CLASSES, classes);
  console.log(`Wrote dist/components.css (${Math.round(Buffer.byteLength(out) / 1024)} kB) and dist/classes.json (${reserved.size} reserved classes).`);
}
