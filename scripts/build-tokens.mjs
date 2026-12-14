#!/usr/bin/env node
// Builds the design tokens. No dependencies.
//
// Reads   tokens/**/*.tokens.json (DTCG Format Module 2025.10) and tokens/contrast.json.
// Checks  - DTCG structure, names and value shapes, aliases and alias cycles
//         - each mode overrides only tokens that exist; themes, densities and accents define the same tokens
//         - WCAG 2 contrast of the pairs in tokens/contrast.json, in every theme with every accent (P8.1, P8.2)
//         - status solids differ in lightness (P8.3)
//         - each accent's and complement's marks keep ΔE 0.06 in OKLab from danger's and warning's (P7.4)
//         - rules the principles put into numbers (P1.7, P4.3, P4.8, P5.1, P5.2, P7.1, P7.12, P7.13, P8.4, P8.5, P8.6, P8.7, P13.4)
//         - every @media width query (modes, docs, component CSS) uses a breakpoint, in em (P7.13)
//         - every token cites a principle or a research id, and every cited id exists
// Writes  dist/tokens.css, dist/accents/<name>.css, dist/accents.json, dist/tokens.json
//
// Usage:  node scripts/build-tokens.mjs           build, or exit 1 and write nothing if a check fails
//         node scripts/build-tokens.mjs --check   run the checks only

import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { oklchToRgb8, rgb8ToHex, contrast, over, rgb8ToOklabL } from "./lib/color.mjs";
import { distanceProblems, STATUS_RAMPS, MIN_DISTANCE } from "./lib/palette-checks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOKENS = join(ROOT, "tokens");
const DIST = join(ROOT, "dist");
const PREFIX = "--ds-";
const DEFAULT_ACCENT = "azure";
const ROOT_FONT_PX = 16;
const CHECK_ONLY = process.argv.includes("--check");

const errors = new Set(); // a Set, so a fault seen in many theme and accent combinations is listed once
const fail = (msg) => errors.add(msg);

// The base set is what :root gets. Each mode overrides some of its tokens under its own selector.
const BASE_FILES = ["base/typography", "base/space", "base/size", "base/layout", "base/motion", "color/status", "theme/light", "density/comfortable"];
const MODES = [
  // data-theme="device" follows the device's setting: light, and dark under prefers-color-scheme (P8.4).
  { name: "light", file: "theme/light", blocks: [{ selector: '[data-theme="light"], [data-theme="device"]' }], scheme: "light" },
  { name: "dark", file: "theme/dark", blocks: [
    { selector: '[data-theme="dark"]' },
    // The header is a band of ink in every theme: it takes the dark theme's tokens, and shell.css sets its
    // color-scheme. Custom properties only, so this is no restyle of the component (P12.2, P13.15).
    { selector: ".shell > header", tokensOnly: true },
    { media: "(prefers-color-scheme: dark)", selector: '[data-theme="device"]' }], scheme: "dark" },
  { name: "comfortable", file: "density/comfortable", blocks: [{ selector: '[data-density="comfortable"]' }] },
  { name: "compact", file: "density/compact", blocks: [{ selector: '[data-density="compact"]' }] },
  // After the densities: a coarse pointer raises targets whatever the density.
  { name: "pointer-coarse", file: "modes/pointer-coarse", blocks: [{ media: "(pointer: coarse)", selector: ":root, [data-density]" }] },
  // Window-width classes (P7.13). The base set is the compact class; the em values are the breakpoints divided by 16.
  { name: "width-medium", file: "modes/width-medium", blocks: [{ media: "(min-width: 37.5em)", selector: ":root" }] },
  { name: "width-large", file: "modes/width-large", blocks: [{ media: "(min-width: 75em)", selector: ":root" }] },
  {
    name: "motion-reduced",
    file: "modes/motion-reduced",
    blocks: [{ media: "(prefers-reduced-motion: reduce)", selector: ":root" }, { selector: '[data-motion="reduced"]' }],
  },
];
const SAME_SHAPE = [["theme/light", "theme/dark"], ["density/comfortable", "density/compact"]];

// ---------------------------------------------------------------- loading and DTCG structure

const TYPES = new Set(["color", "dimension", "duration", "cubicBezier", "fontFamily", "fontWeight", "number", "shadow"]);
const TOKEN_KEYS = new Set(["$value", "$type", "$description", "$extensions", "$deprecated"]);
const GROUP_KEYS = new Set(["$type", "$description", "$extensions", "$deprecated"]);
const ALIAS = /^\{([^{}]+)\}$/;
const isAlias = (v) => typeof v === "string" && ALIAS.test(v);
const aliasTarget = (v) => v.match(ALIAS)[1];

async function readJson(rel) {
  return JSON.parse(await readFile(join(TOKENS, rel), "utf8"));
}

/** Flatten a DTCG document into Map<name, token>. Groups pass $type and $description down. */
function flatten(node, file, path = [], inherited = { type: undefined, notes: [] }, out = new Map()) {
  const type = node.$type ?? inherited.type;
  const notes = node.$description ? [...inherited.notes, node.$description] : inherited.notes;
  for (const key of Object.keys(node).filter((k) => k.startsWith("$"))) {
    if (!GROUP_KEYS.has(key)) fail(`${file}: ${path.join(".") || "(root)"} has unknown group property ${key}`);
  }
  if (node.$type && !TYPES.has(node.$type)) fail(`${file}: ${path.join(".")} has unsupported $type "${node.$type}"`);
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$")) continue;
    const name = [...path, key].join(".");
    if (/[{}.]/.test(key)) fail(`${file}: name "${key}" contains {, } or . (DTCG 5.1.1)`);
    if (typeof child !== "object" || child === null || Array.isArray(child)) {
      fail(`${file}: ${name} is neither a token nor a group`);
      continue;
    }
    if ("$value" in child) {
      for (const k of Object.keys(child)) {
        if (k.startsWith("$") && !TOKEN_KEYS.has(k)) fail(`${file}: ${name} has unknown property ${k}`);
        if (!k.startsWith("$")) fail(`${file}: token ${name} has a child "${k}"; tokens cannot contain groups`);
      }
      const t = child.$type ?? type;
      if (child.$type && !TYPES.has(child.$type)) fail(`${file}: ${name} has unsupported $type "${child.$type}"`);
      out.set(name, { name, file, type: t, value: child.$value, description: child.$description, notes, extensions: child.$extensions });
    } else {
      flatten(child, file, [...path, key], { type, notes }, out);
    }
  }
  return out;
}

async function loadFile(rel) {
  return flatten(await readJson(`${rel}.tokens.json`), `tokens/${rel}.tokens.json`);
}

// ---------------------------------------------------------------- resolution

/** Resolve a token in a set: follow aliases, and resolve aliases inside composite values. */
function resolve(set, name, seen = []) {
  const t = set.get(name);
  if (!t) throw new Error(`{${name}} does not exist`);
  if (seen.includes(name)) throw new Error(`alias cycle ${[...seen, name].join(" → ")}`);
  if (isAlias(t.value)) {
    const target = resolve(set, aliasTarget(t.value), [...seen, name]);
    if (t.type && target.type && t.type !== target.type) {
      throw new Error(`${name} is ${t.type} but aliases ${aliasTarget(t.value)}, which is ${target.type}`);
    }
    return { ...target, type: t.type ?? target.type };
  }
  return { type: t.type, value: deep(set, t.value, [...seen, name]), extensions: t.extensions };
}

function deep(set, v, seen) {
  if (isAlias(v)) return resolve(set, aliasTarget(v), seen).value;
  if (Array.isArray(v)) return v.map((x) => deep(set, x, seen));
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(set, x, seen)]));
  return v;
}

/** Names a token's value refers to, directly or inside a composite. */
function refsOf(v, out = new Set()) {
  if (isAlias(v)) out.add(aliasTarget(v));
  else if (Array.isArray(v)) v.forEach((x) => refsOf(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => refsOf(x, out));
  return out;
}

// ---------------------------------------------------------------- value shapes

const num = (x) => typeof x === "number" && Number.isFinite(x);
const isDim = (v) => v && num(v.value) && ["px", "rem"].includes(v.unit);
const isColor = (v) =>
  v && typeof v.colorSpace === "string" && Array.isArray(v.components) && v.components.length === 3 &&
  v.components.every((c) => num(c) || c === "none") && (v.alpha === undefined || (num(v.alpha) && v.alpha >= 0 && v.alpha <= 1)) &&
  (v.hex === undefined || /^#[0-9a-fA-F]{6}$/.test(v.hex));
const WEIGHT_NAMES = {
  thin: 100, hairline: 100, "extra-light": 200, "ultra-light": 200, light: 300, normal: 400, regular: 400, book: 400,
  medium: 500, "semi-bold": 600, "demi-bold": 600, bold: 700, "extra-bold": 800, "ultra-bold": 800, black: 900, heavy: 900,
  "extra-black": 950, "ultra-black": 950,
};
const SHAPES = {
  color: isColor,
  dimension: isDim,
  duration: (v) => v && num(v.value) && v.value >= 0 && ["ms", "s"].includes(v.unit),
  cubicBezier: (v) => Array.isArray(v) && v.length === 4 && v.every(num) && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1,
  fontFamily: (v) => typeof v === "string" || (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string")),
  fontWeight: (v) => (num(v) && v >= 1 && v <= 1000) || v in WEIGHT_NAMES,
  number: num,
  shadow: (v) =>
    [v].flat().every((s) => s && isColor(s.color) && isDim(s.offsetX) && isDim(s.offsetY) && isDim(s.blur) && isDim(s.spread) &&
      (s.inset === undefined || typeof s.inset === "boolean")),
};

// ---------------------------------------------------------------- CSS formatting

const cssVar = (name) => PREFIX + name.replaceAll(".", "-");
const round = (x, d = 4) => Number(x.toFixed(d));

function colorRgb(v) {
  const c = v.components.map((x) => (x === "none" ? 0 : x));
  if (v.colorSpace === "oklch") return oklchToRgb8(...c);
  if (v.colorSpace === "srgb") return c.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255));
  throw new Error(`colour space "${v.colorSpace}" is not supported by this build`);
}

function colorCss(v) {
  const rgb = colorRgb(v);
  return v.alpha === undefined || v.alpha === 1 ? rgb8ToHex(rgb) : `rgb(${rgb.join(" ")} / ${round(v.alpha, 3)})`;
}

const dimCss = (v) => `${round(v.value)}${v.unit}`;
const quoteFamily = (f) => (/^-?[A-Za-z_][\w-]*$/.test(f) ? f : `"${f.replaceAll('"', '\\"')}"`);

/** Format a value for CSS. Aliases become var() references, so overriding a palette or mode token cascades. */
function css(type, v, extensions) {
  if (isAlias(v)) return `var(${cssVar(aliasTarget(v))})`;
  switch (type) {
    case "color":
      return colorCss(v);
    case "dimension":
      return dimCss(v);
    case "duration":
      return `${round(v.value)}${v.unit}`;
    case "cubicBezier":
      return `cubic-bezier(${v.map((x) => round(x)).join(", ")})`;
    case "fontFamily":
      return [v].flat().map(quoteFamily).join(", ");
    case "fontWeight":
      return String(num(v) ? v : WEIGHT_NAMES[v]);
    case "number": {
      const unit = extensions?.designsystem?.cssUnit ?? "";
      return `${round(v)}${unit}`;
    }
    case "shadow":
      return [v].flat()
        .map((s) => [s.inset ? "inset" : "", css("dimension", s.offsetX), css("dimension", s.offsetY), css("dimension", s.blur),
          css("dimension", s.spread), css("color", s.color)].filter(Boolean).join(" "))
        .join(", ");
  }
  throw new Error(`no CSS format for type ${type}`);
}

const toPx = (d) => (d.unit === "rem" ? d.value * ROOT_FONT_PX : d.value);
const toMs = (d) => (d.unit === "s" ? d.value * 1000 : d.value);

// ---------------------------------------------------------------- load everything

const accentNames = (await readdir(join(TOKENS, "color")))
  .map((f) => f.match(/^accent-(.+)\.tokens\.json$/)?.[1])
  .filter(Boolean)
  .sort();
if (!accentNames.includes(DEFAULT_ACCENT)) fail(`default accent "${DEFAULT_ACCENT}" has no tokens/color/accent-${DEFAULT_ACCENT}.tokens.json`);

const files = {};
for (const rel of [...new Set([...BASE_FILES, ...MODES.map((m) => m.file), ...accentNames.map((a) => `color/accent-${a}`)])]) {
  files[rel] = await loadFile(rel);
}
const contrastConfig = await readJson("contrast.json");

const merge = (...maps) => new Map(maps.flatMap((m) => [...m]));
const base = merge(...BASE_FILES.map((f) => files[f]));
const accentFile = (a) => files[`color/accent-${a}`];
const baseWith = (accent, ...modeFiles) => merge(base, accentFile(accent), ...modeFiles.map((f) => files[f]));
const fullBase = baseWith(DEFAULT_ACCENT);

// Same token in two base files would silently shadow one of them.
{
  const owner = new Map();
  for (const f of [...BASE_FILES, `color/accent-${DEFAULT_ACCENT}`]) {
    for (const name of files[f].keys()) {
      if (owner.has(name)) fail(`${name} is defined in both tokens/${owner.get(name)} and tokens/${f}`);
      owner.set(name, f);
    }
  }
}

// Shapes, types and aliases, in the base set and in every mode and accent combination.
// A fault is reported once, with the first combination it showed up in.
const reported = new Set();
function checkSet(set, label) {
  const fail = (msg) => {
    const key = msg.replace(/^[^:]+: (?=tokens\/)/, "");
    if (!reported.has(key)) errors.add(msg);
    reported.add(key);
  };
  for (const t of set.values()) {
    try {
      const r = resolve(set, t.name);
      if (!r.type) fail(`${t.file}: ${t.name} has no $type (own, inherited or through its alias)`);
      else if (!SHAPES[r.type](r.value)) fail(`${t.file}: ${t.name} has a value that is not a valid ${r.type}`);
      else if (r.type === "color" && r.value.hex !== undefined && r.value.hex.toLowerCase() !== rgb8ToHex(colorRgb(r.value))) {
        fail(`${t.file}: ${t.name} hex ${r.value.hex} does not match its components (${rgb8ToHex(colorRgb(r.value))}); rerun gen-palette`);
      }
    } catch (e) {
      fail(`${label}: ${t.file}: ${t.name}: ${e.message}`);
    }
  }
}
checkSet(fullBase, "base");
for (const m of MODES) checkSet(merge(fullBase, files[m.file]), m.name);
for (const a of accentNames) checkSet(baseWith(a), `accent ${a}`);

// Modes override only existing tokens, with the same type.
for (const m of MODES) {
  for (const [name, t] of files[m.file]) {
    if (!fullBase.has(name)) fail(`${t.file}: ${name} overrides a token the base set doesn't have`);
    else {
      try {
        const a = resolve(fullBase, name).type, b = resolve(merge(fullBase, files[m.file]), name).type;
        if (a !== b) fail(`${t.file}: ${name} is ${b} here but ${a} in the base set`);
      } catch { /* reported by checkSet */ }
    }
  }
}

// Files that must define the same tokens.
const sameKeys = (a, b) => [...a.keys()].filter((k) => !b.has(k));
for (const group of [...SAME_SHAPE, accentNames.map((a) => `color/accent-${a}`)]) {
  for (const f of group.slice(1)) {
    for (const k of sameKeys(files[group[0]], files[f])) fail(`tokens/${f} is missing ${k}, which tokens/${group[0]} defines`);
    for (const k of sameKeys(files[f], files[group[0]])) fail(`tokens/${f} defines ${k}, which tokens/${group[0]} doesn't`);
  }
}

// ---------------------------------------------------------------- contrast (P8.1, P8.2) and lightness (P8.3)

function colorOf(set, expr) {
  const parts = expr.split("+");
  let rgb;
  for (const [i, name] of parts.entries()) {
    const r = resolve(set, name);
    if (r.type !== "color") throw new Error(`${name} is not a colour`);
    const c = colorRgb(r.value);
    const alpha = r.value.alpha ?? 1;
    if (i === 0 && alpha < 1) throw new Error(`${name} is translucent, so it can't be the bottom layer of ${expr}`);
    rgb = i === 0 ? c : over(c, alpha, rgb);
  }
  return rgb;
}

const contrastReport = []; // { theme, rule, fg, bg, min, worst, accent }
for (const theme of ["light", "dark"]) {
  for (const accent of accentNames) {
    const set = baseWith(accent, `theme/${theme}`);
    for (const pair of contrastConfig.pairs) {
      for (const fg of pair.fg) {
        for (const bg of pair.bg) {
          let ratio;
          try {
            const bgRgb = colorOf(set, bg);
            const f = resolve(set, fg);
            const fgRgb = f.value.alpha < 1 ? over(colorRgb(f.value), f.value.alpha, bgRgb) : colorRgb(f.value);
            ratio = contrast(fgRgb, bgRgb);
          } catch (e) {
            fail(`contrast.json: can't check every pair: ${e.message}`);
            continue;
          }
          const key = `${theme}|${fg}|${bg}`;
          let row = contrastReport.find((r) => r.key === key);
          if (!row) contrastReport.push((row = { key, theme, fg, bg, min: pair.min, rule: pair.rule, worst: Infinity, accent: "" }));
          if (ratio < row.worst) Object.assign(row, { worst: ratio, accent });
          if (ratio < pair.min) {
            fail(`contrast ${theme}/${accent}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${pair.min}:1 (${pair.rule})`);
          }
        }
      }
    }
    for (const group of contrastConfig.lightnessSteps.groups) {
      const ls = group.tokens.map((n) => [n, rgb8ToOklabL(colorOf(set, n))]);
      if (group.from) {
        // One colour against each of the others: a state's tint against every surface it is drawn on.
        const l = rgb8ToOklabL(colorOf(set, group.from));
        for (const [name, other] of ls) {
          const d = Math.abs(l - other);
          if (d < group.minDelta) fail(`lightness ${theme}/${accent}: ${group.from} and ${name} differ by ${d.toFixed(3)} in OKLCH L, needs ${group.minDelta} (${group.rule})`);
        }
        continue;
      }
      for (let i = 0; i < ls.length; i++) {
        for (let j = i + 1; j < ls.length; j++) {
          const d = Math.abs(ls[i][1] - ls[j][1]);
          if (d < group.minDelta) {
            fail(`lightness ${theme}/${accent}: ${ls[i][0]} and ${ls[j][0]} differ by ${d.toFixed(3)} in OKLCH L, needs ${group.minDelta} (${group.rule})`);
          }
        }
      }
    }
  }
}

// ---------------------------------------------------------------- distance from danger and warning (P7.4)

// The rules live in scripts/lib/palette-checks.mjs, which the palette editor shares. Here they run on the
// shipped tokens: the ramps are read back from each accent's token set.
function shippedPalette() {
  const ramp = (set, name) => Object.fromEntries([...set.keys()].filter((n) => n.startsWith(`palette.${name}.`))
    .map((n) => [n.slice(`palette.${name}.`.length), { components: resolve(set, n).value.components }]));
  const accents = Object.fromEntries(accentNames.map((a) => {
    const set = baseWith(a);
    return [a, { accent: ramp(set, "accent"), complement: ramp(set, "complement") }];
  }));
  const set = baseWith(DEFAULT_ACCENT);
  return { accents, status: Object.fromEntries(STATUS_RAMPS.map((s) => [s, ramp(set, s)])) };
}
let distanceChecks = { pairs: 0, nearest: null };
try {
  const themes = { light: await readJson("theme/light.tokens.json"), dark: await readJson("theme/dark.tokens.json") };
  distanceChecks = distanceProblems(shippedPalette(), themes);
  for (const p of distanceChecks.problems) fail(p.message);
} catch (e) {
  fail(`distance check: ${e.message}`);
}

// ---------------------------------------------------------------- rules in numbers

function val(set, name) {
  try {
    return resolve(set, name).value;
  } catch (e) {
    fail(`rule check: ${e.message}`);
    return undefined;
  }
}
const ctx = {
  comfortable: baseWith(DEFAULT_ACCENT),
  compact: baseWith(DEFAULT_ACCENT, "density/compact"),
  coarse: baseWith(DEFAULT_ACCENT, "density/compact", "modes/pointer-coarse"),
  light: baseWith(DEFAULT_ACCENT, "theme/light"),
  dark: baseWith(DEFAULT_ACCENT, "theme/dark"),
  reduced: baseWith(DEFAULT_ACCENT, "modes/motion-reduced"),
  medium: baseWith(DEFAULT_ACCENT, "modes/width-medium"),
  large: baseWith(DEFAULT_ACCENT, "modes/width-medium", "modes/width-large"),
};
const BREAKPOINTS = ["medium", "expanded", "large", "extra-large"];
const RULES = [
  ["P5.1", "control.height is at least target.min in every density", () =>
    ["comfortable", "compact"].every((d) => toPx(val(ctx[d], "control.height")) >= toPx(val(ctx[d], "target.min")))],
  ["P5.2", "control.height under a coarse pointer is at least target.touch", () =>
    toPx(val(ctx.coarse, "control.height")) >= toPx(val(ctx.coarse, "target.touch"))],
  ["P5.5", "target.gap is larger under a coarse pointer", () =>
    toPx(val(ctx.coarse, "target.gap")) > toPx(val(ctx.compact, "target.gap"))],
  ["P7.1", "gap.group is at least twice gap.related, and gap.section is larger than gap.group, in every density", () =>
    ["comfortable", "compact"].every((d) => {
      const [rel, grp, sec] = ["gap.related", "gap.group", "gap.section"].map((n) => toPx(val(ctx[d], n)));
      return grp >= 2 * rel && sec > grp;
    })],
  ["P8.5", "text.size.prose is at least 16 px and text.size.help at least 18 px", () =>
    toPx(val(ctx.light, "text.size.prose")) >= 16 && toPx(val(ctx.light, "text.size.help")) >= 18],
  ["P8.6", "prose line height is 1.4–1.5 times its size and the prose measure 50–75ch, at most 80ch overall", () => {
    const lh = toPx(val(ctx.light, "text.line.prose")) / toPx(val(ctx.light, "text.size.prose")), m = val(ctx.light, "text.measure.prose"), mx = val(ctx.light, "text.measure.max");
    return lh >= 1.4 && lh <= 1.5 && m >= 50 && m <= 75 && mx <= 80;
  }],
  ["P13.1", "every line height is a whole number of pixels on the 4 px grid, and at least 1.15 times its text size", () =>
    ["ui", "caption", "prose", "help", "heading-1", "heading-2", "heading-3"].every((role) =>
      [ctx.light, ctx.dark].every((theme) => {
        const line = toPx(val(theme, `text.line.${role}`)), size = toPx(val(theme, `text.size.${role}`));
        return Number.isInteger(line) && line % 4 === 0 && line >= 1.15 * size;
      }))],
  ["P8.4", "the dark theme's smallest text is larger than the light theme's, and no lighter", () => {
    const w = (s) => { const v = val(s, "text.weight.caption"); return num(v) ? v : WEIGHT_NAMES[v]; };
    return toPx(val(ctx.dark, "text.size.caption")) > toPx(val(ctx.light, "text.size.caption")) && w(ctx.dark) >= w(ctx.light);
  }],
  ["P4.8", "feedback and move durations are at most 300 ms, move-large at most 500 ms", () =>
    toMs(val(ctx.light, "motion.duration.feedback")) <= 300 && toMs(val(ctx.light, "motion.duration.move")) <= 300 &&
    toMs(val(ctx.light, "motion.duration.move-large")) <= 500],
  ["P4.3", "the busy indicator appears before 1 s", () => toMs(val(ctx.light, "motion.delay.indicator")) < 1000],
  ["P8.7", "the heading face is used only at 20 px and up; smaller headings use the body face", () => {
    const heading = JSON.stringify(val(ctx.light, "font.family.heading"));
    return ["heading-1", "heading-2", "heading-3"].every((h) =>
      JSON.stringify(val(ctx.light, `text.family.${h}`)) !== heading || toPx(val(ctx.light, `text.size.${h}`)) >= 20);
  }],
  ["P1.7", "reduced motion sets every movement duration to zero", () =>
    ["motion.duration.move", "motion.duration.move-large"].every((n) => toMs(val(ctx.reduced, n)) === 0)],
  ["P13.4", "a control of one line is a pill, and radius.box is half the control height, smaller than radius.panel", () =>
    ["comfortable", "compact"].every((d) => {
      const height = toPx(val(ctx[d], "control.height"));
      // 22 px is half the 44 px a control grows to under a coarse pointer (P5.1)
      return toPx(val(ctx[d], "radius.control")) >= Math.max(height / 2, 22) &&
        toPx(val(ctx[d], "radius.box")) === height / 2 &&
        toPx(val(ctx[d], "radius.box")) < toPx(val(ctx[d], "radius.panel"));
    })],
  ["P7.12", "density changes no text size: every text.size token is the same in both densities", () =>
    [...fullBase.keys()].filter((n) => n.startsWith("text.size.")).every((n) =>
      toPx(val(ctx.comfortable, n)) === toPx(val(ctx.compact, n)))],
  ["P7.13", "breakpoints are 600, 840, 1200 and 1600 px, and layout.margin and pane.width-fixed never shrink in a wider class", () => {
    const bp = BREAKPOINTS.map((b) => toPx(val(ctx.comfortable, `breakpoint.${b}`)));
    const grows = (n) => toPx(val(ctx.comfortable, n)) <= toPx(val(ctx.medium, n)) && toPx(val(ctx.medium, n)) <= toPx(val(ctx.large, n));
    return JSON.stringify(bp) === "[600,840,1200,1600]" && grows("layout.margin") && grows("pane.width-fixed");
  }],
];
for (const [rule, text, test] of RULES) {
  let ok = false;
  try {
    ok = test();
  } catch (e) {
    fail(`rule ${rule}: ${e.message}`);
  }
  if (!ok) fail(`rule ${rule} fails: ${text}`);
}

// ---------------------------------------------------------------- width queries (P7.13)

// Layout changes only at the shared breakpoints, written in em. Checked in the modes above, in every
// stylesheet in the repository and in the style elements of every page. Container queries are free: they follow a pane.
const allowedEm = new Set(BREAKPOINTS.map((b) => {
  try { return toPx(resolve(fullBase, `breakpoint.${b}`).value) / ROOT_FONT_PX; } catch { return NaN; }
}));
const WIDTH_FEATURE = /(?:\b(?:min-|max-)?width\s*(?::|[<>]=?)\s*(var\([^)]*\)|[^\s),]+))|(?:([^\s(,]+)\s*[<>]=?\s*width\b)/g;
function checkMediaPrelude(prelude, where) {
  for (const m of prelude.matchAll(WIDTH_FEATURE)) {
    const v = m[1] ?? m[2];
    const n = v.match(/^([0-9]*\.?[0-9]+)em$/);
    if (!n) fail(`${where}: width query "${prelude.trim()}" must use a breakpoint in em (${[...allowedEm].map((e) => e + "em").join(", ")}), not ${v} (P7.13)`);
    else if (!allowedEm.has(Number(n[1]))) fail(`${where}: width query "${prelude.trim()}" uses ${v}, which is not a breakpoint (${[...allowedEm].map((e) => e + "em").join(", ")}) (P7.13)`);
  }
}
for (const m of MODES) for (const b of m.blocks) if (b.media) checkMediaPrelude(b.media, `MODES ${m.name}`);
async function sourceFiles(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist", "fonts"].includes(e.name)) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) await sourceFiles(p, out);
    else if (/\.(css|html)$/.test(e.name)) out.push(p);
  }
  return out;
}
let widthQueries = 0;
for (const f of await sourceFiles(ROOT)) {
  let text = await readFile(f, "utf8");
  // In a page, only its style elements are CSS. Prose and code samples may mention @media freely.
  // Everything else is blanked, keeping the line breaks, so line numbers stay true.
  if (f.endsWith(".html")) {
    const blank = (part) => part.replace(/[^\n]/g, " ");
    let kept = "", at = 0;
    for (const m of text.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
      const start = m.index + m[0].indexOf(">") + 1;
      kept += blank(text.slice(at, start)) + m[1];
      at = start + m[1].length;
    }
    text = kept + blank(text.slice(at));
  }
  for (const m of text.matchAll(/@media([^{]*)\{/g)) {
    const line = text.slice(0, m.index).split("\n").length;
    if (/width/.test(m[1])) widthQueries++;
    checkMediaPrelude(m[1], `${relative(ROOT, f)}:${line}`);
  }
}

// ---------------------------------------------------------------- traceability

const principles = await readFile(join(ROOT, "principles.md"), "utf8");
const ruleIds = new Set([...principles.matchAll(/\*\*(P\d+\.\d+) (?:Must|Should|Default)\.\*\*/g)].map((m) => m[1]));
const refIds = new Set(JSON.parse(await readFile(join(ROOT, "research/references.json"), "utf8")).map((r) => r.id));
const RULE_CITE = /\bP\d+\.\d+\b/g;
const REF_CITE = /\[([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\]/g;

function citations(text) {
  const rules = [...text.matchAll(RULE_CITE)].map((m) => m[0]);
  const refs = [...text.matchAll(REF_CITE)].map((m) => m[1]).filter((id) => /\d{4}/.test(id));
  return { rules, refs };
}
let traced = 0;
const seenTokens = new Set();
for (const [rel, map] of Object.entries(files)) {
  for (const t of map.values()) {
    const key = `${rel}|${t.name}`;
    if (seenTokens.has(key)) continue;
    seenTokens.add(key);
    const { rules, refs } = citations([t.description ?? "", ...t.notes].join(" "));
    if (rules.length + refs.length === 0) fail(`tokens/${rel}.tokens.json: ${t.name} cites no principle or source (own or group $description)`);
    else traced++;
  }
}
// Every id cited anywhere in the token sources must exist.
for (const rel of [...Object.keys(files).map((f) => `${f}.tokens.json`), "contrast.json"]) {
  const text = await readFile(join(TOKENS, rel), "utf8");
  const { rules, refs } = citations(text);
  for (const r of new Set(rules)) if (!ruleIds.has(r)) fail(`tokens/${rel} cites ${r}, which principles.md doesn't define`);
  for (const r of new Set(refs)) if (!refIds.has(r)) fail(`tokens/${rel} cites [${r}], which research/references.json doesn't have`);
}

// ---------------------------------------------------------------- report

const byRule = new Map();
for (const r of contrastReport) {
  const k = `${r.theme} ${r.rule} ≥${r.min}`;
  if (!byRule.has(k) || r.worst < byRule.get(k).worst) byRule.set(k, r);
}
const totalPairs = contrastReport.length * accentNames.length;
console.log(`Tokens: ${fullBase.size} in the base set, ${Object.keys(files).length} files, ${accentNames.length} accents (${accentNames.join(", ")})`);
console.log(`Contrast: ${totalPairs} pairs checked (${contrastReport.length} per accent). Tightest pair per theme and minimum, over all accents:`);
for (const [k, r] of [...byRule].sort()) {
  console.log(`  ${k.padEnd(18)} ${r.worst.toFixed(2).padStart(6)}:1  ${r.fg} on ${r.bg} (${r.accent})`);
}
{
  const n = distanceChecks.nearest;
  console.log(`Distances: ${distanceChecks.pairs} pairs of an accent or complement against danger or warning, each needing ΔE ${MIN_DISTANCE} in OKLab.` +
    (n ? ` The nearest is ${n.d.toFixed(3)}: ${n.words}.` : ""));
}
console.log(`Rules in numbers: ${RULES.length} checked. Width queries: ${widthQueries} in docs and component CSS, all on breakpoints. Traceability: ${traced} tokens cite a principle or source.`);

if (errors.size) {
  console.error(`\n${errors.size} error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
if (CHECK_ONLY) {
  console.log("All checks pass (--check: nothing written).");
  process.exit(0);
}

// ---------------------------------------------------------------- emit

const HEADER = `/* Generated by scripts/build-tokens.mjs from tokens/. Do not edit: change the tokens and rebuild. */\n`;
// Tokens marked {"designsystem": {"css": false}} (the breakpoints) go only to tokens.json: CSS can't use them in queries.
const inCss = (t) => t.extensions?.designsystem?.css !== false;
const decl = (set, t) => `  ${cssVar(t.name)}: ${css(resolve(set, t.name).type, t.value, t.extensions)};`;
const block = (selector, lines, media) =>
  media ? `@media ${media} {\n  ${selector} {\n${lines.map((l) => "  " + l).join("\n")}\n  }\n}\n` : `${selector} {\n${lines.join("\n")}\n}\n`;

/** Tokens to declare in a mode block: its overrides plus every base token that refers to one of them,
 *  so that var() chains re-resolve when the mode is set on an element below the root. */
function modeTokens(modeMap) {
  const names = new Set(modeMap.keys());
  let grew = true;
  while (grew) {
    grew = false;
    for (const t of fullBase.values()) {
      if (names.has(t.name)) continue;
      if ([...refsOf(t.value)].some((r) => names.has(r))) {
        names.add(t.name);
        grew = true;
      }
    }
  }
  const set = merge(fullBase, modeMap);
  return [...names].map((n) => set.get(n)).filter(inCss).map((t) => decl(set, t));
}

const resolvedCss = (set, name) => {
  const r = resolve(set, name);
  return css(r.type, r.value, r.extensions);
};

// Images drawn in a token colour. A select's arrow is a background image, so a bare <select> has it and no
// wrapper can be forgotten. An image can't read a custom property, so each accent gets one per theme, in
// that theme's muted text colour, and each theme block picks its own.
const ICON_SOURCE = join(ROOT, "icons", "tabler", "outline");
const iconImage = async (icon, colour) => {
  const svg = (await readFile(join(ICON_SOURCE, `${icon}.svg`), "utf8"))
    .replace(/\s*(width|height)="24"/g, "")
    .replace('stroke="currentColor"', `stroke="${colour}"`)
    .replace(/\s+/g, " ").replace(/> </g, "><").trim();
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%2F/g, "/").replace(/%3A/g, ":").replace(/%2C/g, ",")}")`;
};
const IMAGES = [["select", "selector", "color.fg.muted"]];
const imageLines = async (accent) => {
  const lines = [];
  for (const [name, icon, role] of IMAGES)
    for (const scheme of ["light", "dark"])
      lines.push(`  --ds-image-${name}-${scheme}: ${await iconImage(icon, resolvedCss(baseWith(accent, `theme/${scheme}`), role))};`);
  return lines;
};
const imagePick = (scheme) => IMAGES.map(([name]) => `  --ds-image-${name}: var(--ds-image-${name}-${scheme});`);

const paletteNames = new Set(accentFile(DEFAULT_ACCENT).keys());
const out = [HEADER];
out.push(`/* Palette for the default accent, "${DEFAULT_ACCENT}". Zero specificity, so dist/accents/<name>.css overrides it wherever it loads. */\n`);
out.push(block(":where(:root)", [...[...accentFile(DEFAULT_ACCENT).values()].map((t) => decl(fullBase, t)), ...await imageLines(DEFAULT_ACCENT)]));
out.push(`\n/* Base set: light theme, comfortable density, web fonts, full motion. */\n`);
out.push(block(":root", ["  color-scheme: light;", ...imagePick("light"), ...[...fullBase.values()].filter((t) => !paletteNames.has(t.name) && inCss(t)).map((t) => decl(fullBase, t))]));
for (const m of MODES) {
  const lines = [...(m.scheme ? [`  color-scheme: ${m.scheme};`, ...imagePick(m.scheme)] : []), ...modeTokens(files[m.file])];
  for (const b of m.blocks) {
    out.push(`\n/* Mode: ${m.name} (tokens/${m.file}.tokens.json) */\n`);
    out.push(block(b.selector, b.tokensOnly ? lines.filter((l) => l.trimStart().startsWith("--")) : lines, b.media));
  }
}

const json = {
  $description: "Resolved token values, for tools and non-CSS consumers. Generated by scripts/build-tokens.mjs; do not edit.",
  defaultAccent: DEFAULT_ACCENT,
  base: Object.fromEntries([...fullBase.keys()].map((n) => [cssVar(n), { type: resolve(fullBase, n).type, value: resolvedCss(fullBase, n) }])),
  modes: Object.fromEntries(MODES.map((m) => {
    const set = merge(fullBase, files[m.file]);
    return [m.name, Object.fromEntries([...files[m.file].keys()].map((n) => [cssVar(n), resolvedCss(set, n)]))];
  })),
  accents: Object.fromEntries(accentNames.map((a) => [a, Object.fromEntries([...accentFile(a).keys()].map((n) => [cssVar(n), resolvedCss(baseWith(a), n)]))])),
};

// Clear only this build's own outputs: dist/ also holds the icon sprite (scripts/build-icons.mjs).
for (const own of ["tokens.css", "tokens.json", "accents", "accents.json"]) await rm(join(DIST, own), { recursive: true, force: true });
await mkdir(join(DIST, "accents"), { recursive: true });
await writeFile(join(DIST, "tokens.css"), out.join(""));
for (const a of accentNames) {
  const set = baseWith(a);
  await writeFile(
    join(DIST, "accents", `${a}.css`),
    HEADER + `/* Accent "${a}": load after or before dist/tokens.css; it wins either way. */\n` +
      block(":root", [...[...accentFile(a).values()].map((t) => decl(set, t)), ...await imageLines(a)]),
  );
}
await writeFile(join(DIST, "tokens.json"), JSON.stringify(json, null, 2) + "\n");

// The accents as a list, for an app that lets its users or admins choose one: a setting lists what is here,
// so an accent added to the palette shows up in the app by itself. The colours are for what a stylesheet
// can't reach, such as a logo or a favicon drawn on the server. The header is the dark theme's in both
// themes, so a mark in it takes the dark theme's colours.
const paletteOrder = Object.keys(JSON.parse(await readFile(join(TOKENS, "palette.config.json"), "utf8")).accents ?? {});
const ordered = [...accentNames].sort((x, y) => (paletteOrder.indexOf(x) + 1 || 999) - (paletteOrder.indexOf(y) + 1 || 999));
const roleColours = (a, role) => Object.fromEntries(["light", "dark"].map((t) => [t, resolvedCss(baseWith(a, `theme/${t}`), role)]));
await writeFile(join(DIST, "accents.json"), JSON.stringify({
  about: "Generated by scripts/build-tokens.mjs. The accents an app can load, in the palette's order. stylesheet is relative to dist/. solid is the colour of a primary button, text the colour of a link, each in the light and the dark theme.",
  default: DEFAULT_ACCENT,
  accents: ordered.map((a) => ({
    name: a,
    label: a[0].toUpperCase() + a.slice(1),
    stylesheet: `accents/${a}.css`,
    solid: roleColours(a, "color.accent.solid"),
    text: roleColours(a, "color.accent.fg"),
  })),
}, null, 2) + "\n");
console.log(`Wrote dist/tokens.css, dist/tokens.json, dist/accents.json and ${accentNames.length} files in dist/accents/.`);
