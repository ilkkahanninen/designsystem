// The design system's page audit. One file, no imports: load it as a module, or inject it into any
// page from a browser test. It measures a rendered page against the rules a script can judge, and
// returns findings. An empty list is the goal.
//
//   import { audit } from "./audit.js";         in a page of this repository
//   globalThis.dsAudit.audit()                  after injecting the file into an app's page
//
//   audit({ root, checks, allow })
//     root     the element to audit. Default: document.body
//     checks   { name: false } turns a check off. Names are in CHECKS below.
//     allow    [{ check, selector, reason }]: findings on elements matching the selector are set
//              aside. Each needs a reason.
//   An element with data-ds-audit-skip="reason" is left out, with everything inside it.
//
// Returns { ok, findings, allowed, summary }. A finding is
//   { check, id, rule, element, message }
// where id is the check's id in checklists/visual-quality.md and rule is the principle behind it.
//
// What it can't judge is in that checklist as the Look checks: balance, hierarchy, whether a state
// reads as itself. A clean audit is necessary, not sufficient.

export const CHECKS = {
  loaded: "the design system's tokens and stylesheet are on the page",
  grid: "every box sits on whole pixels down the page",
  boxes: "no box inside a box, no row of identical boxes, no line on one edge of a rounded shape, no bar beside a selection, no oval",
  copy: "no em dash, spaced en dash, semicolon, centre dot, emoji, marketing word or straight quote, and no \"invalid\" or \"please\" in an error message",
  contrast: "text reaches 4.5:1 against its background, and large text 3:1",
  tokens: "the page's own CSS takes colours, type, radii and spacing from tokens, and restyles no component",
  components: "every control and table is a design system component",
  targets: "every target is at least 24 by 24 px",
  overflow: "nothing overflows the window sideways, no text is clipped, no word is broken in the middle, no table's column is squeezed to a word a line, and no row's action waits past the edge of a table that scrolls",
  names: "controls have names, fields have labels, headings don't skip a level, ids are unique",
  type: "no capitals for multi-word text, nothing smaller than the caption size, prose within its measure",
  effects: "nothing moves at rest, and no gradient decorates",
  spacing: "a heading, a form or a table never touches the block above or below it, and a focus ring inside a control keeps clear of what it holds",
  hierarchy: "one primary button in a view",
  icons: "every icon draws something",
  layers: "a bar that stays in the window is on top of the page that scrolls under it",
};

// ---------------------------------------------------------------- copy rules (shared with scripts/check-copy.mjs)

const MARKETING = /\b(supercharg\w*|unleash\w*|empower\w*|elevat(e|es|ed|ing)|streamlin\w*|seamless\w*|intuitive\w*|effortless\w*|cutting[- ]edge|next[- ]generation|game[- ]chang\w*)\b/gi;
export const COPY_RULES = [
  [/—/g, "em dash: write two sentences, or use a comma or a colon (P9.15)"],
  // Between words. A dash alone, as a table shows for a missing value, is a mark, not a dash in a sentence.
  [/(?<=\S)\s–\s(?=\S)/g, "spaced en dash used as a dash: write two sentences, or use a comma or a colon (P9.15)"],
  [/;/g, "semicolon: write two sentences (P9.15)"],
  [/·/g, "centre dot: separate items with layout, a comma or a line break (P9.15)"],
  // The legal marks © ® ™ count as pictographs in Unicode. They are text.
  // A pictograph is an emoji. ©, ®, ™ and the arrows (U+2190 to U+21FF, such as ↔ and ↩) are text characters that
  // Unicode also lists as pictographs: they draw as text unless the emoji selector U+FE0F follows them.
  [/(?![©®™\u2190-\u21ff](?!\ufe0f))\p{Extended_Pictographic}/gu, "emoji: use an icon from the set, or nothing (P13.13)"],
  [MARKETING, "marketing voice: say literally what the thing does (P9.13)"],
  [/['"]/g, "straight quote: use the real characters ’ “ ” (P13.6)"],
];
/** In scripts, only the two characters that are never code. */
export const SCRIPT_COPY_RULES = COPY_RULES.filter(([re]) => re.source === "—" || re.source === "·");
/** The attributes people read or hear. */
export const COPY_ATTRIBUTES = ["aria-label", "title", "alt", "placeholder", "data-ds-tooltip", "aria-description"];

/** @returns {{ found: string, message: string, index: number }[]} what in the text breaks the copy rules */
export function copyFaults(text, rules = COPY_RULES) {
  const faults = [];
  for (const [re, message] of rules) for (const m of text.matchAll(re)) faults.push({ found: m[0].trim() || m[0], message, index: m.index });
  return faults;
}

// ---------------------------------------------------------------- helpers

const SKIP = "data-ds-audit-skip";
const shown = (el) => el.checkVisibility?.({ visibilityProperty: true, checkVisibilityCSS: true }) !== false;
const hasBox = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
const skipped = (el) => Boolean(el.closest(`[${SKIP}]`));
const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim() !== "");

/** A short, readable name for an element: tag, id, classes, a little of its text and the nearest id above it. */
export function nameOf(el) {
  const tag = el.tagName.toLowerCase();
  const id = el.id ? "#" + el.id : "";
  const classes = [...el.classList].slice(0, 3).map((c) => "." + c).join("");
  const text = (el.getAttribute("aria-label") || (el.children.length < 4 ? el.textContent : "") || "").replace(/\s+/g, " ").trim().slice(0, 32);
  const above = el.id ? null : el.parentElement?.closest("[id]");
  return `${tag}${id}${classes}${text ? ` "${text}"` : ""}${above ? ` in #${above.id}` : ""}`;
}

// A CSS colour as [r, g, b, a], r g b in 0..255 and a in 0..1.
let canvas = null;
const colours = new Map();
function rgba(css) {
  if (colours.has(css)) return colours.get(css);
  let out;
  const legacy = css.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  const srgb = css.match(/^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\)$/);
  const alpha = (a) => (a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a));
  if (legacy) out = [+legacy[1], +legacy[2], +legacy[3], alpha(legacy[4])];
  else if (srgb) out = [srgb[1] * 255, srgb[2] * 255, srgb[3] * 255, alpha(srgb[4])];
  else {
    canvas ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = "#000";
    canvas.fillStyle = css;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    out = [r, g, b, a / 255];
  }
  colours.set(css, out);
  return out;
}
const over = (top, under) => {
  const a = top[3] + under[3] * (1 - top[3]);
  if (a === 0) return [0, 0, 0, 0];
  return [0, 1, 2].map((i) => (top[i] * top[3] + under[i] * under[3] * (1 - top[3])) / a).concat(a);
};
const luminance = ([r, g, b]) => {
  const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };

// ---------------------------------------------------------------- whole pixels (A3, P13.1)

const whole = (n) => Math.abs(n - Math.round(n)) < 0.02;

/**
 * Boxes that don't sit on whole pixels down the page. A box at a fraction of a pixel makes its rule
 * or border soft on an ordinary display, and sets the text inside it half a pixel off from the same
 * control elsewhere. Widths are left alone: a line of text is as wide as its letters. The usual
 * cause is a line height that isn't a whole number of pixels: set one of the --ds-text-line-*
 * tokens with every text size.
 * @returns {{ element: Element, top: number, height: number }[]}
 */
export function offGrid(root = document.body) {
  const found = [];
  for (const el of root.querySelectorAll("*")) {
    if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue; // an icon's own shapes
    if (el.closest("[data-grid-skip]") || skipped(el)) continue;
    // Inside a region that keeps the browser's look the system promises nothing. The region itself is measured.
    if (el.parentElement?.closest("[data-ds-off]")) continue;
    if (!shown(el)) continue;
    const display = getComputedStyle(el).display;
    if (display === "inline" || display === "contents") continue; // an inline box is as tall as its font, not its line
    const box = el.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    // Text kept for a screen reader and clipped away draws nothing, so it has no place to be off.
    if (box.width <= 1 && box.height <= 1 && getComputedStyle(el).clipPath !== "none") continue;
    const top = box.top + window.scrollY;
    if (!whole(top) || !whole(box.height)) found.push({ element: el, top, height: box.height });
  }
  return found;
}

export function describe(found, limit = 5) {
  return found
    .slice(0, limit)
    .map(({ element, top, height }) => `${element.tagName.toLowerCase()}${element.className && typeof element.className === "string" ? "." + element.className.split(" ")[0] : ""} at ${top.toFixed(2)}, ${height.toFixed(2)} high`)
    .join("; ");
}

// ---------------------------------------------------------------- boxes and fingernails (A4, P13.13, P13.14)

// A box is an element with a visible border on all four sides and room for content: at least 48 px
// each way. Controls, keys and floating surfaces aren't counted: a control needs its outline, and a
// floating surface needs its edge.
//
// A fingernail is a line on one edge of a shape with rounded corners. The corner bends the line's
// ends into a curved sliver. It comes from a one-sided border, or an inset shadow pushed to one
// side. A line on one edge belongs on a square shape, and an edge on a rounded shape goes all the
// way round.

const NOT_A_BOX = "input, textarea, select, button, kbd, a, [popover], [role=option], [role=tooltip], [role=listbox], [role=menu], svg, img, canvas, table, td, th, iframe, dialog";
const drawn = (s, side) => parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && !/rgba\(.*,\s*0\)|transparent/.test(s[`border${side}Color`]);
const CORNERS = [["TopLeft", "Top", "Left"], ["TopRight", "Top", "Right"], ["BottomRight", "Bottom", "Right"], ["BottomLeft", "Bottom", "Left"]];
const tagName = (el) => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${[...el.classList].map((c) => "." + c).join("")}`;

function isBox(el) {
  if (el.matches(NOT_A_BOX)) return false;
  const s = getComputedStyle(el);
  if (s.display === "none" || s.visibility === "hidden") return false;
  const r = el.getBoundingClientRect();
  if (r.width < 48 || r.height < 48) return false;
  return ["Top", "Right", "Bottom", "Left"].every((side) => drawn(s, side));
}

// Both detectors below answer with what they saw, as words for the finding, or with "" when nothing is wrong.
const edgeName = (side) => side.toLowerCase();
function insetLine(s) {
  // An inset shadow with an offset and no blur: a line along one edge.
  for (const shadow of s.boxShadow.split(/,(?![^(]*\))/)) {
    if (!shadow.includes("inset")) continue;
    const [x, y, blur] = (shadow.replace(/rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)/g, "").match(/-?[\d.]+px/g) ?? []).map(parseFloat);
    if ((x !== 0 || y !== 0) && blur === 0) return `an inset shadow ${x} px across and ${y} px down with no blur, which draws a line along one edge`;
  }
  return "";
}
function isFingernail(el) {
  const s = getComputedStyle(el);
  if (s.display === "none" || s.visibility === "hidden") return "";
  const rounded = CORNERS.filter(([corner]) => parseFloat(s[`border${corner}Radius`]) > 0);
  if (!rounded.length) return "";
  // A border that is on one side of a rounded corner and not the other, or thicker on one.
  for (const [corner, a, b] of rounded) {
    const wa = drawn(s, a) ? parseFloat(s[`border${a}Width`]) : 0, wb = drawn(s, b) ? parseFloat(s[`border${b}Width`]) : 0;
    if (wa !== wb) return `a ${Math.max(wa, wb)} px border on the ${edgeName(wa > wb ? a : b)} edge and ${Math.min(wa, wb)} px on the ${edgeName(wa > wb ? b : a)}, meeting at ${parseFloat(s[`border${corner}Radius`]) >= 999 ? "a fully rounded corner" : `a ${parseFloat(s[`border${corner}Radius`])} px corner`}`;
  }
  return insetLine(s);
}

// A selection takes no bar. A selected row, a list item or the current destination is marked with a
// tint (P13.13, owner decision 2026-12-13). A bar is a line on some edges and not on all four, which
// the same thing does not have when it is not selected. An edge all the way round is a control that
// is on, and a rule that every row has is the row's own.
const SELECTED = '[aria-current]:not([aria-current="false"]), [aria-selected="true"], tr:has(> :first-child > label > input[type="checkbox"]:checked)';
function hasSelectionBar(el) {
  const row = el.tagName === "TR";
  const twin = [...(el.parentElement?.children ?? [])].find((o) => o !== el && o.tagName === el.tagName && !o.matches(SELECTED));
  for (const [i, part] of (row ? [...el.children] : [el]).entries()) {
    const s = getComputedStyle(part);
    if (s.display === "none" || s.visibility === "hidden") continue;
    const twinPart = row ? twin?.children[i] : twin;
    const other = twinPart ? getComputedStyle(twinPart) : null;
    const marks = ["Top", "Right", "Bottom", "Left"].filter((side) => drawn(s, side) &&
      (other ? !drawn(other, side) || other[`border${side}Color`] !== s[`border${side}Color`] || other[`border${side}Width`] !== s[`border${side}Width`] : parseFloat(s[`border${side}Width`]) >= 1.5));
    if (marks.length > 0 && marks.length < 4) return `a ${parseFloat(s[`border${marks[0]}Width`])} px ${s[`border${marks[0]}Color`]} line on the ${marks.map(edgeName).join(" and ")} edge${marks.length > 1 ? "s" : ""}${twinPart ? ", which an unselected one doesn't have" : ""}`;
    const line = insetLine(s);
    if (line) return line;
  }
  return "";
}

/** @returns {{ boxes: number, nested: string[], rows: string[], fingernails: string[] }} what breaks P13.13 and P13.14 */
export function restraint(root = document.body) {
  const all = [...root.querySelectorAll("*")].filter((el) => !skipped(el));
  const boxes = all.filter(isBox);
  const set = new Set(boxes);
  const nested = [];
  for (const box of boxes) {
    for (let up = box.parentElement; up && up !== root.parentElement; up = up.parentElement)
      if (set.has(up)) { nested.push(`${tagName(box)} in ${tagName(up)}`); break; }
  }
  // Three or more boxes of one kind side by side: a screen laid out as cards.
  const rows = [];
  const seen = new Set();
  for (const box of boxes) {
    const parent = box.parentElement;
    const key = [...box.classList].sort().join(".") || box.tagName;
    if (seen.has(parent)) continue;
    const same = [...parent.children].filter((c) => set.has(c) && ([...c.classList].sort().join(".") || c.tagName) === key);
    if (same.length >= 3) { seen.add(parent); rows.push(`${same.length} × ${tagName(box)}`); }
  }
  const fingernails = [...new Set(all.filter(isFingernail).map(tagName))];
  return { boxes: boxes.length, nested, rows, fingernails };
}

// ---------------------------------------------------------------- the checks

const LITERAL_TEXT = "code, pre, kbd, samp, script, style, noscript, template, textarea, [contenteditable]"; // code as typed, and what the user typed: neither is the interface's copy

function checkLoaded(root, add) {
  const style = getComputedStyle(document.documentElement);
  if (!style.getPropertyValue("--ds-color-bg-canvas").trim()) add("loaded", "A7", "P12.5", document.documentElement, "the design system's tokens are not loaded: no --ds-color-bg-canvas on the page");
  const probe = Object.assign(document.createElement("button"), { type: "button", hidden: false });
  probe.style.cssText = "position:absolute;visibility:hidden";
  document.body.append(probe);
  // An unstyled button has no padding token and the browser's own border.
  const styled = getComputedStyle(probe).borderRadius !== "0px";
  probe.remove();
  if (!styled) add("loaded", "A7", "P12.5", document.documentElement, "the component stylesheet is not loaded: a button has no styles");
}

function checkGrid(root, add) {
  // Paper has no pixels: a print view is measured in millimetres and points. Found in Mapmaker's print screen.
  if (matchMedia("print").matches) return;
  for (const { element, top, height } of offGrid(root)) add("grid", "A3", "P13.1", element, `at ${top.toFixed(2)} px, ${height.toFixed(2)} px high: not on whole pixels`);
}

function checkBoxes(root, add) {
  const all = [...root.querySelectorAll("*")].filter((el) => !skipped(el));
  const boxes = all.filter(isBox);
  const set = new Set(boxes);
  for (const box of boxes) {
    for (let up = box.parentElement; up && up !== root.parentElement; up = up.parentElement)
      if (set.has(up)) { const b = getComputedStyle(box), u = getComputedStyle(up); add("boxes", "A4", "P13.14", box, `a bordered box inside the bordered box ${tagName(up)} (${b.borderTopWidth} ${b.borderTopColor} inside ${u.borderTopWidth} ${u.borderTopColor})`); break; }
  }
  const seen = new Set();
  for (const box of boxes) {
    const parent = box.parentElement;
    const key = [...box.classList].sort().join(".") || box.tagName;
    if (seen.has(parent)) continue;
    const same = [...parent.children].filter((c) => set.has(c) && ([...c.classList].sort().join(".") || c.tagName) === key);
    if (same.length >= 3) { seen.add(parent); add("boxes", "A4", "P13.14", box, `one of ${same.length} identical bordered boxes side by side`); }
  }
  for (const el of all) { const why = isFingernail(el); if (why) add("boxes", "A4", "P13.13", el, `a line on one edge of a rounded shape: ${why}`); }
  for (const el of all) { const why = el.matches(SELECTED) && !isFingernail(el) && hasSelectionBar(el); if (why) add("boxes", "A4", "P13.13", el, `a bar beside a selection: ${why}. A selected row or the current destination is marked with a tint, with no line on one edge`); }
  for (const el of all) { const why = isOval(el); if (why) add("boxes", "A4", "P13.4", el, `an oval: ${why}. A pill is one line high: a shape of more takes the box radius`); }
}

// An oval: a shape more than a line high drawn with a pill's radius. A pill is a control of one line (P13.4).
// Found on Mapmaker's tool rail, whose tool of an icon above a word took a button's pill radius. A circle is
// not an oval, and neither is a pill of one line at the touch height.
let lineOfControl = 0;
function controlHeight() {
  if (lineOfControl) return lineOfControl;
  const probe = document.createElement("div");
  probe.style.cssText = "position: absolute; visibility: hidden; block-size: var(--ds-control-height)";
  document.body.append(probe);
  lineOfControl = probe.getBoundingClientRect().height || 32;
  probe.remove();
  return lineOfControl;
}
function isOval(el) {
  const s = getComputedStyle(el);
  const radius = parseFloat(s.borderTopLeftRadius);
  if (!radius || s.display === "none" || s.visibility === "hidden") return "";
  const filled = !/rgba\(.*,\s*0\)|transparent/.test(s.backgroundColor);
  if (!filled && !["Top", "Right", "Bottom", "Left"].every((side) => drawn(s, side))) return "";
  const r = el.getBoundingClientRect();
  const short = Math.min(r.width, r.height);
  if (r.height <= 1.5 * controlHeight() || Math.abs(r.width - r.height) < 2 || radius < short / 2 - 1) return "";
  return `${Math.round(r.width)} by ${Math.round(r.height)} px, with a radius of ${s.borderTopLeftRadius}`;
}

// An error message: a field's error, a line of an error summary, an alert.
const ERROR_TEXT = ':is(div:has(> label[for]), fieldset) > strong, [data-ds-error-summary] li, [role="alert"]';
// Words an error message doesn't use: it says what to do, in the question's own words (P9.7). Found on the third
// app, whose validator wrote "Invalid email address".
const ERROR_WORDS = /\b(invalid|please)\b/gi;

function checkCopy(root, add) {
  for (const el of root.querySelectorAll(ERROR_TEXT)) {
    if (skipped(el) || el.closest(LITERAL_TEXT) || !shown(el)) continue;
    for (const m of el.textContent.matchAll(ERROR_WORDS)) add("copy", "K1", "P9.7", el, `"${m[0]}" in an error message: say what to do, in the question’s own words`);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent || parent.closest(LITERAL_TEXT) || skipped(parent) || !shown(parent)) continue;
    for (const { found, message } of copyFaults(node.nodeValue)) add("copy", "K1", message.match(/P\d+\.\d+/)[0], parent, `"${found}" ${message.replace(/ \(P\d+\.\d+\)$/, "")}`);
  }
  for (const el of root.querySelectorAll(COPY_ATTRIBUTES.map((a) => `[${a}]`).join(","))) {
    if (skipped(el) || el.closest(LITERAL_TEXT)) continue;
    for (const attribute of COPY_ATTRIBUTES) {
      const value = el.getAttribute(attribute);
      if (value) for (const { found, message } of copyFaults(value)) add("copy", "K1", message.match(/P\d+\.\d+/)[0], el, `${attribute}: "${found}" ${message.replace(/ \(P\d+\.\d+\)$/, "")}`);
    }
  }
}

// The colour behind an element: its own and its ancestors' backgrounds, composited until opaque.
// null when a background image is in the way, since that can't be measured here.
function backdrop(el) {
  let colour = [0, 0, 0, 0];
  for (let up = el; up; up = up.parentElement) {
    const s = getComputedStyle(up);
    if (s.backgroundImage !== "none") return null;
    colour = over(colour, rgba(s.backgroundColor));
    if (colour[3] >= 0.999) return colour;
    // A dialog or a popover is drawn in the top layer: what is under it is not its ancestors.
    if (up.matches("dialog[open], :popover-open")) break;
  }
  return over(colour, [255, 255, 255, 1]);
}

function checkContrast(root, add) {
  for (const el of root.querySelectorAll("*")) {
    const control = el.matches("input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=hidden], [type=file]), textarea, select");
    if (!control && !ownText(el)) continue;
    if (control && !el.value && !el.placeholder) continue;
    if (el.closest("svg") || skipped(el) || !shown(el) || !hasBox(el)) continue;
    // Unavailable controls and their labels are exempt (WCAG 1.4.3).
    if (el.closest(":disabled, [aria-disabled='true']") || el.closest("label")?.querySelector(":disabled")) continue;
    const s = getComputedStyle(el);
    if (parseFloat(s.fontSize) === 0 || s.clipPath !== "none" && el.getBoundingClientRect().width <= 1) continue; // visually hidden
    const back = backdrop(el);
    if (!back) continue;
    let opacity = 1;
    for (let up = el; up; up = up.parentElement) opacity *= parseFloat(getComputedStyle(up).opacity);
    const ink = rgba(s.color);
    const front = over([ink[0], ink[1], ink[2], ink[3] * opacity], back);
    const size = parseFloat(s.fontSize), weight = parseInt(s.fontWeight, 10);
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    const got = ratio(front, back);
    const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
    if (got + 0.005 < need) add("contrast", "F2", "P8.1", el, `text at ${got.toFixed(2)}:1 against its background, needs ${need}:1 (${hex(front)} on ${hex(back)}, ${size} px at weight ${weight}${opacity < 1 ? `, opacity ${+opacity.toFixed(2)}` : ""})`);
  }
}

// The page's own CSS: every style rule outside the design system's layers, and every style attribute.
const COLOUR_LITERAL = /#[0-9a-f]{3,8}\b|(?<![-\w])(rgba?|hsla?|oklch|oklab|lab|lch|hwb|color)\(|(?<![-\w])(white|black|red|green|blue|gr[ae]y|silver|orange|yellow|purple|pink|brown|navy|teal|maroon|olive|lime|aqua|fuchsia)(?![-\w])/i;
const LENGTH_LITERAL = /(?<![-\w.])(?!0(?:px|rem|em)?(?![\d.]))\d*\.?\d+(px|rem|em)\b/;
const SPACING = /^(margin|padding|gap|row-gap|column-gap|inset)(-|$)|^scroll-(margin|padding)/;
const COLOUR_PROPERTY = /color$|^background$|^background-image$|^border(-(top|right|bottom|left|block|inline)(-(start|end))?)?$|^outline$|shadow$|^fill$|^stroke$|^caret-color$|^accent-color$/;

function declarationFaults(property, value) {
  if (property.startsWith("--ds-")) return []; // a token being set: an accent file, or a mode
  const faults = [];
  const bare = value.replace(/var\([^()]*(\([^()]*\)[^()]*)*\)/g, "var").replace(/url\([^)]*\)/g, "url");
  if (COLOUR_PROPERTY.test(property) && COLOUR_LITERAL.test(bare)) faults.push(["F1", "P12.5", `${property}: ${value}: a colour value, not a token`]);
  if (property === "font-family" && !/^(var|inherit|initial|unset)$/.test(bare.trim())) faults.push(["E1", "P13.3", `font-family: ${value}: a font named in the page's CSS, not the font token`]);
  if (property === "font-size" && LENGTH_LITERAL.test(bare)) faults.push(["E2", "P12.5", `font-size: ${value}: a size, not a text size token`]);
  if (/^border(-(top|bottom|start|end)-(left|right|start|end))?-radius$/.test(property) && LENGTH_LITERAL.test(bare)) faults.push(["G1", "P13.4", `${property}: ${value}: a radius, not a radius token`]);
  if (SPACING.test(property) && LENGTH_LITERAL.test(bare)) faults.push(["C1", "P7.1", `${property}: ${value}: a distance, not a spacing token`]);
  return faults;
}

// The subjects of a selector list: the last compound of each selector, which is what its rule styles.
// `.app .primary` has the subject `.primary`. Commas and spaces inside :is() or :not() don't split.
function subjectsOf(selectorText) {
  const subjects = [];
  let depth = 0, start = 0, last = 0;
  const end = (i) => { subjects.push(selectorText.slice(Math.max(start, last), i).trim()); start = last = i + 1; };
  for (let i = 0; i < selectorText.length; i++) {
    const c = selectorText[i];
    if (c === "(" || c === "[") depth++;
    else if (c === ")" || c === "]") depth--;
    else if (depth === 0 && c === ",") end(i);
    else if (depth === 0 && /[\s>+~]/.test(c)) last = i + 1;
  }
  end(selectorText.length);
  return subjects.filter(Boolean);
}

// What a page may set on a component from outside: where it sits and how much room it takes.
const PLACEMENT = /^(margin|grid-(area|column|row)|flex(-grow|-shrink|-basis)?$|align-self|justify-self|place-self|order$|(min-|max-)?(inline-size|block-size|width|height)$)/;

// What applies only on paper is not judged on the screen: a print view may keep type of its own.
const printOnly = (media) => Boolean(media?.length) && [...media].every((m) => /^\s*(only\s+)?print\b/i.test(m));

function checkTokens(root, add) {
  const seen = new Set();
  const report = (where, id, rule, message) => {
    const key = where + message;
    if (!seen.has(key)) { seen.add(key); add("tokens", id, rule, document.documentElement, `${where}: ${message}`); }
  };
  const isDs = (name) => name === "ds" || name?.startsWith("ds.");
  const walk = (rules, inDs, sheet) => {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) { walk(rule.cssRules, inDs || isDs(rule.name), sheet); continue; }
      if (rule instanceof CSSImportRule) { try { if (rule.styleSheet && !printOnly(rule.media)) walk(rule.styleSheet.cssRules, inDs || isDs(rule.layerName), sheet); } catch {} continue; }
      if (rule instanceof CSSMediaRule && printOnly(rule.media)) continue;
      if (rule instanceof CSSStyleRule) {
        if (!inDs) {
          const where = `${sheet} ${rule.selectorText}`;
          // The system's class names are reserved: a page's rule on one reaches every element with that name,
          // since the page's rules sit outside the layers and win (P12.8).
          const named = [...rule.selectorText.matchAll(/\.([A-Za-z_][\w-]*)/g)].map((m) => m[1]).find((name) => reservedClasses().has(name));
          // A page places components and gives them room. Anything else on a component is a restyle.
          // Hiding an element (display: none) places it, as far as its look goes.
      const restyles = [...rule.style].filter((p) => !p.startsWith("--") && !PLACEMENT.test(p) && !(p === "display" && rule.style.getPropertyValue("display") === "none"));
          if (named && restyles.length) report(where, "H10", "P12.8", `names .${named}, a class the design system uses. Give the page's element a class of its own.`);
          else if (restyles.length && restylesSystem(rule.selectorText)) report(where, "H10", "P12.2", `sets ${restyles.slice(0, 3).join(", ")} on a design system component. Change the component in the design system, or style an element of the page's own.`);
          // One finding for each kind of fault in a rule: a shorthand such as padding is four declarations.
          const kinds = new Map();
          for (const property of rule.style) for (const [id, r, message] of declarationFaults(property, rule.style.getPropertyValue(property))) {
            if (kinds.has(id)) kinds.get(id).more++;
            else kinds.set(id, { r, message, more: 0 });
          }
          for (const [id, { r, message, more }] of kinds) report(where, id, r, more ? `${message} (and ${more} more like it)` : message);
        }
        if (rule.cssRules?.length) walk(rule.cssRules, inDs, sheet);
        continue;
      }
      if (rule.cssRules) walk(rule.cssRules, inDs, sheet); // @media, @supports, @container
    }
  };
  for (const sheet of document.styleSheets) {
    if (printOnly(sheet.media)) continue;
    const label = sheet.href ? new URL(sheet.href).pathname.split("/").pop() : "a style element";
    try { walk(sheet.cssRules, false, label); } catch { /* a stylesheet from another origin can't be read */ }
  }
  for (const el of root.querySelectorAll("[style]")) {
    if (skipped(el)) continue;
    for (const property of el.style) for (const [id, r, message] of declarationFaults(property, el.style.getPropertyValue(property))) add("tokens", id, r, el, `style attribute: ${message}`);
  }
}

const CONTROLS = "button, input:not([type=hidden]), select, textarea, table, dialog, progress, meter, summary, [role=button], [role=menu], [role=listbox], [role=tablist], [role=toolbar]";

// The system styles plain HTML: an element is a design system component when a rule of the component layer
// matches it. A rule that needs a state (:hover, :checked) doesn't match at rest, but every component has a rule
// that does. Inside [data-ds-off] nothing matches, which is the opt-out working.
let componentRules = null;
function systemSelectors() {
  if (componentRules) return componentRules;
  componentRules = [];
  const walk = (rules, inComponents) => {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) walk(rule.cssRules, inComponents || rule.name === "ds.components" || rule.name === "components");
      else if (rule instanceof CSSStyleRule) {
        if (inComponents) for (const part of splitSelector(rule.selectorText)) if (!onlyPlaces(part, rule.style)) componentRules.push(part);
        if (rule.cssRules?.length) walk(rule.cssRules, inComponents);
      }
      else if (rule.cssRules) walk(rule.cssRules, inComponents);
    }
  };
  for (const sheet of document.styleSheets) { try { walk(sheet.cssRules, false); } catch { /* another origin */ } }
  return componentRules;
}
// A list of selectors, split at its own commas and not at those inside :is(), :where() or :has().
function splitSelector(text) {
  const parts = [];
  let depth = 0, start = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    else if (text[i] === ")") depth--;
    else if (text[i] === "," && depth === 0) { parts.push(text.slice(start, i).trim()); start = i + 1; }
  }
  parts.push(text.slice(start).trim());
  return parts;
}
// A rule for every child of something, such as "a panel's body keeps its children inside it", that only places
// or sizes them. It doesn't make each child a part of the system: the page's own element in a panel is still
// the page's own. The rule may leave some out, as "what isn't a toolbar fills the rest" does: its subject still
// names nothing, only what it isn't.
function onlyPlaces(selector, style) {
  const subject = selector.split(/\s*[>+~]\s*|\s+(?![^()]*\))/).pop();
  if (!/^(\*|\*?(:where\(:not\(([^()]|\([^()]*\))*\)\))+)$/.test(subject)) return false;
  return [...style].every((p) => p === "box-sizing" || PLACEMENT.test(p));
}
// The classes the component rules use. They are reserved: dist/classes.json lists the same names for tools
// outside a page.
let reserved = null;
function reservedClasses() {
  if (reserved) return reserved;
  reserved = new Set();
  for (const selector of systemSelectors()) for (const m of selector.matchAll(/\.([a-z][a-z-]*)/g)) if (m[1] !== "htmx-request") reserved.add(m[1]);
  return reserved;
}
const fromSystem = (el) => systemSelectors().some((selector) => { try { return el.matches(selector); } catch { return false; } });
// Whether an app's rule reaches an element on this page that the system styles.
function restylesSystem(selectorText) {
  let found;
  try { found = document.querySelectorAll(selectorText.replace(/::?(before|after|placeholder|marker|backdrop|selection|file-selector-button|-webkit-[\w-]+|-moz-[\w-]+)/g, "")); } catch { return false; }
  for (const el of found) if (fromSystem(el)) return true;
  return false;
}

function checkComponents(root, add) {
  for (const el of root.querySelectorAll(CONTROLS)) {
    if (skipped(el) || !shown(el)) continue;
    if (el.closest("[data-ds-off]")) continue; // reported once for the region, below
    if (!fromSystem(el)) add("components", "A7", "P12.5", el, el.matches("[role=button]") ? "an element acting as a button: use a <button>, which the design system styles" : "not a design system component: no rule of the component stylesheet styles it");
  }
  // A region that opted out keeps the browser's look. Reported once, on the outermost such region with controls in it.
  for (const region of root.querySelectorAll("[data-ds-off]")) {
    if (skipped(region) || region.parentElement?.closest("[data-ds-off]") || !region.querySelector(CONTROLS)) continue;
    add("components", "A7", "P12.5", region, "a region opted out of the design system (data-ds-off): its controls keep the browser's look");
  }
  // A button named by aria-label is drawn as an icon button. One with words of its own as well loses its edge, and
  // what a screen reader says may differ from what is shown (WCAG 2.5.3). More words go in visually hidden text.
  for (const button of root.querySelectorAll("button[aria-label]:not([role]), a.button[aria-label]")) {
    if (skipped(button) || !shown(button) || button.closest("[data-ds-off], thead, .list")) continue;
    const copy = button.cloneNode(true);
    copy.querySelectorAll("svg, .visually-hidden").forEach((node) => node.remove());
    if (copy.textContent.trim()) add("components", "A7", "P12.8", button, "a button with visible text and an aria-label is drawn as an icon button: give the extra words as visually hidden text inside it");
  }
  // A select without the arrow that says it opens. The native arrow is taken away by the component's styles, and
  // the set's own is drawn as the select's background. Found on the second app, where a page left the icon out and
  // the box read as a text box: the arrow was a separate element then.
  for (const select of root.querySelectorAll("select:not([multiple], [size])")) {
    if (skipped(select) || !shown(select) || select.closest("[data-ds-off]") || !fromSystem(select)) continue;
    const image = getComputedStyle(select).backgroundImage;
    if (!image.includes("url(")) add("components", "I7", "P12.1", select, `a select with no arrow: something took away its background, or it reads as a text box (background-image: ${image.slice(0, 60)})`);
  }
  // A cell editor that is empty and has no placeholder shows nothing: its box shows only under the pointer, so an
  // empty cell can't be told from a cell that can't be edited. Found on the third app's entry lengths.
  for (const input of root.querySelectorAll("tbody :is(td, th) > :is(input:not([type]), input:is([type=text], [type=number], [type=email], [type=url], [type=tel], [type=search]))")) {
    if (skipped(input) || !shown(input) || input.closest("[data-ds-off]") || input.value || input.placeholder || input === document.activeElement) continue;
    add("components", "J10", "P8.3", input, "an empty cell editor shows nothing at rest: give it placeholder=\"–\", the dash a table shows for a missing value");
  }
  // A form that saves by itself, with no way to send it when scripts are off. Found on the first app, whose
  // autosave forms had no button at all.
  for (const form of root.querySelectorAll("form[data-ds-autosave]")) {
    if (skipped(form)) continue;
    const submits = [...form.elements].some((el) => el.matches("button:not([type=button], [type=reset]), input[type=submit]"));
    if (!submits) add("components", "M4", "P12.5", form, "an autosave form with no submit button: with scripts off it can't be saved. Add a button with data-ds-autosave-save");
  }
}

const TARGETS = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=tab], [role=separator][tabindex], [tabindex]:not([tabindex='-1'])";

// The layer a target is pressed in. An open menu or dialog covers the page under it, and a bar that
// stays put while the page scrolls meets the page's content at one scroll position only. Neither shares
// a press with what is under it.
function layerOf(el) {
  const top = el.closest(":popover-open, dialog:modal");
  if (top) return top;
  for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
    const position = getComputedStyle(node).position;
    if (position === "fixed" || position === "sticky") return node;
  }
  return null;
}

function checkTargets(root, add) {
  const targets = [];
  for (const el of root.querySelectorAll(TARGETS)) {
    if (skipped(el) || !shown(el) || el.matches(":disabled")) continue;
    // A link in a line of text is exempt (WCAG 2.5.8): its size is the line's.
    if (el.matches("a") && getComputedStyle(el).display === "inline" && el.parentElement && ownText(el.parentElement)) continue;
    // A focusable scrolling region is not a target.
    if (el.matches("[tabindex]") && !el.matches("a, button, input, select, textarea, summary, [role]")) continue;
    // A checkbox or radio's target is its label.
    const area = el.matches("input[type=checkbox], input[type=radio]") ? el.closest("label") ?? el : el;
    const r = area.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) continue; // hidden until focused, as a skip link is
    // A splitter between panes is a thin line under a mouse, as in desktop tools: a wider one would take
    // presses from the scrollbar and rows beside it, and the arrow keys do the same job (P1.4). It still
    // needs 8 px across, and the full 24 px under a coarse pointer.
    if (el.matches("[role=separator]") && !matchMedia("(pointer: coarse)").matches) {
      if (Math.min(r.width, r.height) < 8 - 0.01) add("targets", "L3", "P5.1", el, `splitter is ${Math.round(Math.min(r.width, r.height))} px across, needs 8`);
      continue;
    }
    targets.push({ el, area, r, layer: layerOf(el) });
  }
  for (const { el, area, r, layer } of targets) {
    if (r.width >= 24 - 0.01 && r.height >= 24 - 0.01) continue;
    // A smaller target passes when it has the room: grown to 24 px around its centre, it meets no other target (P5.1).
    const growX = Math.max(0, 24 - r.width) / 2, growY = Math.max(0, 24 - r.height) / 2;
    const box = { left: r.left - growX, right: r.right + growX, top: r.top - growY, bottom: r.bottom + growY };
    const crowded = targets.find((other) => other.el !== el && other.layer === layer && !area.contains(other.el) && !other.area.contains(el) &&
      other.r.left < box.right - 0.01 && other.r.right > box.left + 0.01 && other.r.top < box.bottom - 0.01 && other.r.bottom > box.top + 0.01);
    if (crowded) add("targets", "L3", "P5.1", el, `target is ${Math.round(r.width)} by ${Math.round(r.height)} px and ${nameOf(crowded.el)} is within its 24 px: it needs 24 by 24 px, or 24 px clear around its centre`);
  }
}

function checkOverflow(root, add) {
  const page = document.documentElement;
  // The window's width is the page's: on a phone the browser widens innerWidth to take in what overflows, so a
  // page that overflows would be measured against its own width and pass.
  const edge = page.clientWidth;
  if (page.scrollWidth > edge + 1) {
    const culprits = [...root.querySelectorAll("*")].filter((el) => {
      if (skipped(el) || !shown(el)) return false;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.right <= edge + 1) return false;
      for (let up = el.parentElement; up && up !== page; up = up.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(up).overflowX)) return false;
      return true;
    });
    // Report the innermost: an ancestor is wide only because its child is.
    const inner = culprits.filter((el) => !culprits.some((other) => other !== el && el.contains(other)));
    for (const el of inner.slice(0, 5)) add("overflow", "L5", "P1.6", el, `reaches ${Math.round(el.getBoundingClientRect().right - edge)} px past the window's edge`);
    if (!inner.length) add("overflow", "L5", "P1.6", page, `the page is ${page.scrollWidth - edge} px wider than the window`);
  }
  for (const el of root.querySelectorAll("*")) {
    if (!ownText(el) || skipped(el) || !shown(el)) continue;
    const s = getComputedStyle(el);
    if (!/hidden|clip/.test(s.overflowX) || s.textOverflow === "ellipsis" || el.clientWidth <= 1) continue;
    if (el.scrollWidth > el.clientWidth + 1) add("overflow", "E11", "P1.6", el, `text is clipped: ${el.scrollWidth - el.clientWidth} px of it is cut off with no ellipsis`);
  }
  // A region that scrolls sideways and that the keyboard can't reach: what is past its edge is out of reach
  // without a pointer (P1.4). A table's or a drawing's region takes tabindex="0", a role and a name.
  for (const el of root.querySelectorAll("*")) {
    if (el === page || el === document.body || skipped(el) || !shown(el)) continue;
    if (el.scrollWidth <= el.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowX)) continue;
    if (el.matches("input, textarea, select, [contenteditable]")) continue;
    if (el.tabIndex >= 0 || el.querySelector("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])")) continue;
    add("overflow", "L5", "P1.4", el, `scrolls sideways by ${el.scrollWidth - el.clientWidth} px and the keyboard can't reach it: give it tabindex="0", a role and a name`);
  }
  // A table that scrolls sideways with its rows' actions past the edge: the user doesn't know they are there
  // (L10). A cell editor may wait there: a table edited cell by cell scrolls to the cell (P6.4).
  for (const el of root.querySelectorAll("*")) {
    if (el === page || el === document.body || skipped(el) || !shown(el)) continue;
    if (el.scrollWidth <= el.clientWidth + 1 || !/auto|scroll/.test(getComputedStyle(el).overflowX)) continue;
    const edge = el.getBoundingClientRect().right;
    // Buttons, and links drawn as buttons: a link in a cell's text is read with the text, by scrolling to it
    const out = [...el.querySelectorAll("tbody :is(button, a.button, [role=button])")].filter((c) => shown(c) && !c.closest("[popover]") && c.getBoundingClientRect().left >= edge - 1);
    if (!out.length) continue;
    const rows = new Set(out.map((c) => c.closest("tr"))).size;
    add("overflow", "L10", "P1.6", el, `${out.length} actions in ${rows} rows are past the edge until the table is scrolled sideways, such as ${nameOf(out[0])}. Put a row's actions in one menu in its last cell, which stays in view, or show fewer columns at this width`);
  }
  // A table that scrolls with its rows' actions kept at the edge and more of it under them, with nothing to say so:
  // a word is cut at the edge as if it ended there (L11). The design system's table.js marks the region, and the
  // stylesheet fades what passes under.
  for (const el of root.querySelectorAll("*")) {
    if (el === page || el === document.body || skipped(el) || !shown(el) || !el.querySelector(":scope > table")) continue;
    if (el.scrollWidth - el.clientWidth - Math.abs(el.scrollLeft) <= 1 || !/auto|scroll/.test(getComputedStyle(el).overflowX)) continue;
    // A body row's last cell: every header cell is sticky too, held at the top
    const kept = [...el.querySelectorAll(":scope > table > tbody > tr > :last-child")].find((c) => shown(c) && getComputedStyle(c).position === "sticky");
    if (!kept || getComputedStyle(kept, "::before").content !== "none") continue;
    add("overflow", "L11", "P1.6", el, `what scrolls under the rows' actions at the edge is cut off with no sign that it goes on: load the design system's table.js, which fades it`);
  }
  // A text box narrower than what is in it: the value is cut off until the user scrolls inside the box.
  for (const el of root.querySelectorAll("input")) {
    if (!/^(text|search|url|tel|email|)$/.test(el.getAttribute("type") ?? "") || skipped(el) || !shown(el) || el === document.activeElement) continue;
    if (el.value && el.scrollWidth > el.clientWidth + 1) add("overflow", "E11", "P10.4", el, `the value is cut off: ${el.scrollWidth - el.clientWidth} px of it doesn't fit. Make the box as wide as the answer, or use one that wraps`);
  }
  // A select narrower than its chosen option: the words are cut off beside the arrow, or gone. Found in a table
  // cell, where a select as wide as its cell had room for its arrow alone.
  const measure = document.createElement("canvas").getContext("2d");
  for (const el of root.querySelectorAll("select:not([multiple], [size])")) {
    if (skipped(el) || !shown(el)) continue;
    const text = el.selectedOptions[0]?.textContent.trim();
    if (!text) continue;
    const s = getComputedStyle(el);
    measure.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const room = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    const need = measure.measureText(text).width;
    if (need > room + 1) add("overflow", "E11", "P10.4", el, `the chosen option is cut off: "${text.slice(0, 40)}" needs ${Math.ceil(need)} px, and the select has ${Math.max(0, Math.floor(room))} px beside its arrow`);
  }
  // A word broken in the middle: the box is too narrow for it, and a rule that lets words break anywhere
  // hid that (E10). Only where such a rule is on, since elsewhere a word can't break.
  for (const el of root.querySelectorAll("*")) {
    if (!ownText(el) || skipped(el) || !shown(el)) continue;
    const s = getComputedStyle(el);
    if (s.overflowWrap === "normal" && s.wordBreak === "normal") continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let reported = false;
    for (let node = walker.nextNode(); node && !reported; node = walker.nextNode()) {
      if (node.parentElement !== el) continue;
      for (const match of node.data.matchAll(/[\p{L}\p{N}]{2,}/gu)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
        if (tops.size > 1) {
          add("overflow", "E10", "P1.6", el, `the word "${match[0]}" is broken across ${tops.size} lines: its box is too narrow for it`);
          reported = true;
          break;
        }
      }
    }
  }
  // A column squeezed until its text breaks after a word or two, such as a row's name pressed by the columns
  // beside it: the eye reads down instead of across (L6). Narrower than 8 em, where three lines of text hold a
  // dozen letters each. Once a table, with how many of its cells are squeezed.
  for (const table of root.querySelectorAll("table")) {
    if (skipped(table) || !shown(table)) continue;
    const squeezed = [];
    for (const cell of table.querySelectorAll(":scope > tbody > tr > :is(th, td)")) {
      if (!shown(cell)) continue;
      const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const words = node.data.trim().split(/\s+/).filter(Boolean);
        const parent = node.parentElement;
        if (words.length < 3 || parent.closest(".visually-hidden, [hidden], svg") || !shown(parent)) continue;
        // The text wraps within its block: the cell, or a block inside it
        let block = parent;
        while (block !== cell && getComputedStyle(block).display === "inline") block = block.parentElement;
        const s = getComputedStyle(block);
        const room = block.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
        if (room >= 8 * parseFloat(getComputedStyle(parent).fontSize)) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size;
        if (lines >= 3) {
          squeezed.push({ cell, text: node.data.trim().replace(/\s+/g, " "), lines, room });
          break;
        }
      }
    }
    if (!squeezed.length) continue;
    const [first] = squeezed;
    const more = squeezed.length > 1 ? `, and so are ${squeezed.length - 1} more cells of this table` : "";
    add("overflow", "L6", "P8.6", first.cell, `the column is squeezed to ${Math.round(first.room)} px: "${first.text.slice(0, 40)}" breaks into ${first.lines} lines of a word or two${more}. Give the column room, or let the columns beside it wrap`);
  }
}

function accessibleName(el) {
  const labelled = (el.getAttribute("aria-labelledby") || "").split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
  if (labelled) return labelled;
  const label = (el.getAttribute("aria-label") || "").trim();
  if (label) return label;
  if (el.matches("input, select, textarea, progress, meter")) {
    const byFor = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null;
    const wrap = el.closest("label");
    const text = (byFor ?? wrap)?.textContent.trim();
    if (text) return text;
    if (el.matches("input[type=submit], input[type=button], input[type=reset]")) return el.value.trim();
    return (el.getAttribute("title") || "").trim();
  }
  const alt = [...el.querySelectorAll("img[alt]")].map((img) => img.alt).join(" ");
  return (el.textContent + " " + alt).trim() || (el.getAttribute("title") || "").trim();
}

function checkNames(root, add) {
  if (!document.documentElement.lang) add("names", "A7", "P1.2", document.documentElement, "the page sets no language: add lang to the html element");
  for (const el of root.querySelectorAll("button, a[href], summary, [role=button], [role=menuitem], [role=tab], input:not([type=hidden]), select, textarea, progress, meter")) {
    if (skipped(el) || !shown(el)) continue;
    if (!accessibleName(el)) add("names", "A7", "P9.1", el, el.matches("input, select, textarea, progress, meter") ? "a field with no label" : "a control with no name");
  }
  for (const img of root.querySelectorAll("img:not([alt])")) if (!skipped(img) && shown(img)) add("names", "A7", "P1.2", img, "an image with no alt attribute");
  // Headings: a level may not be skipped on the way down. Dialogs and popovers start their own outline.
  let last = 0;
  for (const h of root.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
    if (skipped(h) || !shown(h) || h.closest("dialog, [popover]")) continue;
    const level = Number(h.tagName[1]);
    if (last && level > last + 1) add("names", "D5", "P1.9", h, `a level ${level} heading follows a level ${last} heading: a level is skipped`);
    last = level;
  }
  const ids = new Map();
  for (const el of document.querySelectorAll("[id]")) ids.set(el.id, (ids.get(el.id) ?? 0) + 1);
  for (const [id, count] of ids) if (count > 1 && id) add("names", "A7", "P1.2", document.getElementById(id), `the id "${id}" is on ${count} elements`);
}

function checkType(root, add) {
  const rootStyle = getComputedStyle(document.documentElement);
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;font-size:var(--ds-text-size-caption)";
  // The probe is restyled for each element and measured at once. Under reduced motion the safety net gives every
  // element a 0.01 ms transition of every property, so the first reading after a change would be the old size.
  // Found on the third app, whose visual tests asked for reduced motion: every paragraph was counted in caption
  // characters.
  probe.style.setProperty("transition-property", "none", "important");
  document.body.append(probe);
  const caption = parseFloat(getComputedStyle(probe).fontSize) || 12;
  const measure = parseFloat(rootStyle.getPropertyValue("--ds-text-measure-max")) || 80;
  // One property at a time: the font shorthand reads as empty when kerning or ligatures are set, as they always are
  // here, and the probe would keep the caption size and count small characters.
  const FONT = ["fontFamily", "fontSize", "fontWeight", "fontStyle", "fontStretch", "letterSpacing", "fontFeatureSettings", "fontVariantNumeric"];
  // A character's width, measured once for each font. A restyled probe makes the browser lay the whole page out again
  // at the next measurement, so measuring it for every paragraph took 11 s on the reference page's 6,000 elements
  // on a busy machine, past the test's limit. Found during Mapmaker's first slice.
  const widths = new Map();
  const charWidth = (s) => {
    const key = FONT.map((property) => s[property]).join("|");
    if (!widths.has(key)) {
      for (const property of FONT) probe.style[property] = s[property];
      probe.textContent = "0".repeat(20);
      widths.set(key, probe.getBoundingClientRect().width / 20);
    }
    return widths.get(key);
  };
  for (const el of root.querySelectorAll("*")) {
    if (!ownText(el) || el.closest("svg") || skipped(el) || !shown(el) || !hasBox(el)) continue;
    const s = getComputedStyle(el);
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.nodeValue).join(" ").replace(/\s+/g, " ").trim();
    if (s.textTransform === "uppercase" && /\S\s+\S/.test(text)) add("type", "E6", "P8.8", el, "several words set in capitals");
    const size = parseFloat(s.fontSize);
    if (size > 0 && size < caption - 0.01 && !el.closest("sub, sup")) add("type", "E4", "P8.5", el, `text at ${size} px, smaller than the caption size of ${caption} px`);
    // Running text long enough to wrap, wider than the measure: a paragraph or list item, and a block of small
    // print, a caption or a field's error, which run as wide as their form when nothing holds them in. Found on
    // the third app, whose registration hint ran 140 characters wide.
    if (el.matches("p, li, dd, blockquote, small, figcaption, strong") && s.display !== "inline" && text.length > 160 && !el.closest(LITERAL_TEXT)) {
      const ch = charWidth(s);
      const width = el.getBoundingClientRect().width - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (ch > 0 && width / ch > measure + 2) add("type", "E3", "P8.6", el, `a line of prose is about ${Math.round(width / ch)} characters wide, the most is ${measure} (${Math.round(width)} px of text at ${ch.toFixed(2)} px a character, ${s.fontSize} type)`);
    }
  }
  // Labels in a drawing: a drawing fitted to a narrow window takes its text down with it. The size that counts is the
  // one on the screen, which is the text's own size times the drawing's scale. Found on the first app's map, whose
  // place names came out at 6 px in a 500 px window.
  for (const el of root.querySelectorAll("svg text")) {
    if (skipped(el) || !shown(el) || !el.textContent.trim()) continue;
    const m = el.getScreenCTM?.();
    if (!m) continue;
    const size = parseFloat(getComputedStyle(el).fontSize) * Math.hypot(m.a, m.b);
    if (size > 0 && size < caption - 0.01) {
      add("type", "E4", "P8.5", el, `a label in a drawing is ${size.toFixed(1)} px on the screen, smaller than the caption size of ${caption} px. Draw it at its own size and let its region scroll`);
      break; // one finding says it for the drawing
    }
  }
  probe.remove();
}

// Blocks that touch. Something always separates two blocks of a page: space, or space and a rule (P7.1). A heading
// set right on a form, or a line of text right under a button, reads as one thing or as a mistake. Found by eye on
// the first app's sign-in pages, where a page heading sat on the form below it.
function checkSpacing(root, add) {
  const px = (v) => parseFloat(v) || 0;
  const alphaOf = (css) => rgba(css)[3];
  const KEY = "h1, h2, h3, h4, h5, h6, form, table, fieldset";
  const FIELD = "div:has(> label[for]), fieldset";
  // A rule on the touching side alone is a divider, and a divider separates. A border all round is a box.
  const divider = (s, side) => px(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && alphaOf(s[`border${side}Color`]) > 0 &&
    px(s.borderLeftWidth) === 0 && px(s.borderRightWidth) === 0;
  const visibleEdge = (s, side) => (px(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && alphaOf(s[`border${side}Color`]) > 0) || alphaOf(s.backgroundColor) > 0;
  const hasContent = (el) => el.innerText?.trim() || el.querySelector?.("img, svg, input:not([type=hidden]), select, textarea, button");
  for (const parent of [root, ...root.querySelectorAll("*")]) {
    if (parent.children.length < 2 || skipped(parent) || !shown(parent) || parent.matches("table, thead, tbody, tfoot, tr")) continue;
    const children = [...parent.children].filter((el) => shown(el) && !/^(absolute|fixed)$/.test(getComputedStyle(el).position) &&
      !/^(inline|inline-block|inline-flex|contents|none)$/.test(getComputedStyle(el).display) && hasContent(el));
    for (let i = 1; i < children.length; i++) {
      const a = children[i - 1], b = children[i];
      // Two fields, one above the other: the second label must sit further from the control above it than from
      // its own, or the eye pairs it with the wrong one. Found on the second app, where fields under one legend
      // were 4 px apart, as far as a label is from its control.
      if (a.matches(FIELD) && b.matches(FIELD)) {
        const gap = b.getBoundingClientRect().top - a.getBoundingClientRect().bottom;
        if (gap >= -0.5 && gap < 12 - 0.01 && a.getBoundingClientRect().width && b.getBoundingClientRect().width) {
          add("spacing", "C2", "P7.1", b, `${Math.round(gap)} px below ${nameOf(a)}: two fields as close together as a label and its own control`);
          continue;
        }
      }
      // Rows of one list, table or menu space themselves by their own height.
      if (a.tagName === b.tagName && a.className === b.className) continue;
      if (!(a.matches(KEY) || b.matches(KEY) || a.querySelector(CONTROLS) || b.querySelector(CONTROLS))) continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      if (rb.top < ra.bottom - 0.5 || ra.width === 0 || rb.width === 0) continue; // side by side, or overlapping on purpose
      if (ra.height === 0 || rb.height === 0) continue; // takes no room, such as an empty status line: nothing to keep apart
      // Padding separates only when it is inside nothing visible: padding inside a bordered or filled box is that box's own.
      const sa = getComputedStyle(a), sb = getComputedStyle(b);
      if (divider(sa, "Bottom") || divider(sb, "Top")) continue;
      const space = (rb.top - ra.bottom) + (visibleEdge(sa, "Bottom") ? 0 : px(sa.paddingBottom)) + (visibleEdge(sb, "Top") ? 0 : px(sb.paddingTop));
      if (space >= 4 - 0.01) continue;
      const heading = a.matches("h1, h2, h3, h4, h5, h6");
      add("spacing", heading ? "C4" : "C10", "P7.1", b, `${Math.round(space)} px below ${nameOf(a)}: nothing separates the two`);
    }
  }
  // A focus ring drawn inside a control keeps 4 px from what the control holds, or it reads as a line around
  // the words rather than around the control. Found in Mapmaker, the first app in compact density, where a menu
  // item's text sat 2 px from its ring.
  // Controls only: a region that scrolls draws its ring inside too, and its content runs to its edge.
  for (const el of root.querySelectorAll("button, a.button, summary, [role^='menuitem'], [role='option'], [role='tab']")) {
    if (skipped(el) || !shown(el) || el.closest("[data-ds-off]")) continue;
    const s = getComputedStyle(el);
    const inset = -px(s.outlineOffset);
    if (inset <= 0 || !el.innerText?.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(el);
    const content = range.getBoundingClientRect(), box = el.getBoundingClientRect();
    if (!content.width) continue;
    const room = Math.min(content.left - box.left, box.right - content.right) - inset;
    if (room < 4 - 0.5) add("spacing", "C11", "P7.1", el, `${Math.max(0, Math.round(room))} px between its content and the focus ring drawn inside it, which needs 4 px`);
  }
}

// The box a table shows: a table wider than its scrolling region is seen as wide as the region.
function seenBox(table) {
  const r = table.getBoundingClientRect();
  let left = r.left, right = r.right;
  for (let el = table.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    if (!/^(auto|scroll|hidden|clip)$/.test(getComputedStyle(el).overflowX)) continue;
    const b = el.getBoundingClientRect();
    left = Math.max(left, b.left); right = Math.min(right, b.right);
  }
  return { left, right, top: r.top, bottom: r.bottom };
}

function checkEdges(root, add) {
  // Tables that follow each other down a page start and end at the same edges (B16, P7.16). Tables count as
  // following each other with no more than a heading and a line or two between them.
  const NEAR = 200, SLACK = 8;
  const tables = [...root.querySelectorAll("table")]
    .filter((t) => !skipped(t) && shown(t) && t.rows.length > 0 && !t.closest("dialog, [popover], [role=dialog], [role=menu], td, th"))
    .map((t) => ({ table: t, ...seenBox(t) }))
    .filter((b) => b.right - b.left > 0)
    .sort((a, b) => a.top - b.top);
  const done = new Set();
  for (const first of tables) {
    if (done.has(first)) continue;
    const run = [first];
    for (const next of tables) {
      const last = run.at(-1);
      if (next === last || done.has(next) || run.includes(next)) continue;
      if (Math.abs(next.left - first.left) <= 1 && next.top >= last.bottom && next.top - last.bottom <= NEAR) run.push(next);
    }
    for (const b of run) done.add(b);
    if (run.length < 2) continue;
    const widest = Math.max(...run.map((b) => b.right));
    const edges = new Set(run.map((b) => Math.round(b.right)));
    const short = run.filter((b) => widest - b.right > SLACK);
    if (short.length === 0) continue;
    add("edges", "B16", "P7.16", short[0].table, `${run.length} tables follow each other here and end at ${edges.size} different edges, from ${Math.round(Math.min(...run.map((b) => b.right)))} to ${Math.round(widest)} px: give them one width`);
  }
}

// Columns side by side start on one line (B3, P7.16). When two columns of a split sit beside each other, start
// within a few pixels of each other, and each opens with a heading of the same level with no text before it in its
// column, the two headings are level. Found on an info page whose side column's heading sat 15 px above the first
// name of the sheet beside it. A column may start a little higher or lower than its neighbour, so that its heading
// is level: a heading centred on its section's action sits lower in its header.
function checkColumns(root, add) {
  const opening = (col) => {
    const h = [...col.querySelectorAll("h1, h2, h3, h4, h5, h6")].find((x) => shown(x) && !skipped(x));
    // A column that opens with a box, such as an error summary or a note, starts at the box's edge: the heading
    // inside it sits in from the edge by the box's padding.
    if (!h || h.closest("[data-ds-error-summary], [role=note], [role=alert]")) return null;
    const walker = document.createTreeWalker(col, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (h.contains(node) || h.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING) break;
      if (node.data.trim() && shown(node.parentElement) && !node.parentElement.closest(".visually-hidden, [hidden]")) return null;
    }
    return h;
  };
  for (const split of root.querySelectorAll(".split")) {
    if (skipped(split) || !shown(split)) continue;
    const cols = [...split.children].filter((c) => shown(c) && !skipped(c)).map((col) => ({ col, box: col.getBoundingClientRect(), h: opening(col) }));
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) {
      const a = cols[i], b = cols[j];
      if (!a.h || !b.h || a.h.tagName !== b.h.tagName) continue;
      const beside = a.box.right <= b.box.left + 1 || b.box.right <= a.box.left + 1;
      if (!beside || Math.abs(a.box.top - b.box.top) > 24) continue;
      const splitTop = split.getBoundingClientRect().top;
      const at = (c) => c.h.getBoundingClientRect().top - splitTop;
      const quote = (h) => `"${h.textContent.trim().replace(/\s+/g, " ").slice(0, 40)}"`;
      if (Math.abs(at(a) - at(b)) > 1) add("edges", "B3", "P7.16", b.h, `two columns side by side open with headings that are not level: ${quote(a.h)} sits ${Math.round(at(a))} px below the top of the split and ${quote(b.h)} ${Math.round(at(b))} px, ${Math.round(Math.abs(at(a) - at(b)))} px apart. Start the columns on one line: beside a sheet, the side column takes the sheet's first rule, or none when the sheet opens the page.`);
    }
  }
}

function checkBalance(root, add) {
  // Two ways a page leaves its window lopsided (D2). What counts as content is what is drawn: the letters of a
  // text, not its block, and a control, a picture, a rule or a fill.
  // - A long page in an extra-large window whose content stays in less than half its width (P7.16). Below
  //   1600 px a column of text or a form at its measure is about half the window, and the layout has no
  //   second column to offer (P7.13).
  // - A short page, from the expanded width class, whose content huddles at the start edge of the window: a
  //   small form in the top corner of an empty window (P13.1). Found on the sign-in pages of two apps. A page
  //   of one short task centres its column (class="task"). A page with the navigation beside it is not one:
  //   the navigation holds the start edge, and the content reads as part of the app's frame.
  // The window's own width: a phone widens innerWidth to take in a page that overflows (see checkOverflow).
  const windowWidth = document.documentElement.clientWidth;
  if (windowWidth < 840) return;
  const px = (v) => parseFloat(v) || 0;
  const alphaOf = (css) => rgba(css)[3];
  for (const area of root.querySelectorAll("main, [role=main]")) {
    if (skipped(area) || !shown(area)) continue;
    const box = area.getBoundingClientRect(), style = getComputedStyle(area);
    const left = box.left + px(style.paddingLeft), right = box.right - px(style.paddingRight);
    const short = box.height <= window.innerHeight;
    if (right - left < 600 || (!short && windowWidth < 1600)) continue;
    if (short && [...document.querySelectorAll("nav, [role=navigation], aside")].some((n) => {
      if (n.contains(area) || area.contains(n) || !shown(n)) return false;
      const r = n.getBoundingClientRect();
      return r.width > 0 && r.right <= box.left + 1 && r.bottom > box.top && r.top < box.bottom;
    })) continue; // the navigation sits beside it and holds the start edge
    let end = left, start = right;
    const reach = (r) => { if (r.width > 0 && r.height > 0 && r.left < right) { end = Math.max(end, Math.min(r.right, right)); start = Math.min(start, Math.max(r.left, left)); } };
    const walker = document.createTreeWalker(area, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node = walker.nextNode(); node && (short || end < right - 1); node = walker.nextNode()) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.data.trim() || !shown(node.parentElement) || skipped(node.parentElement) || node.parentElement.closest(".visually-hidden, [hidden]")) continue;
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) reach(r);
        continue;
      }
      if (!shown(node) || skipped(node)) continue;
      const s = getComputedStyle(node);
      const drawn = node.matches("img, svg, canvas, video, input:not([type=hidden]), select, textarea, button, progress, meter, hr") ||
        alphaOf(s.backgroundColor) > 0 ||
        ["Top", "Bottom"].some((side) => px(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== "none" && alphaOf(s[`border${side}Color`]) > 0);
      if (drawn) reach(node.getBoundingClientRect());
    }
    const width = right - left, filled = (end - left) / width;
    if (short) {
      // Its middle, across, sits in the first third of the area, and it takes less than half of it.
      const middle = ((start + end) / 2 - left) / width;
      if (end > start && middle < 1 / 3 && (end - start) / width < 0.5) add("balance", "D2", "P13.1", area, `a short page sits in the window's start corner: what it shows runs from ${Math.round((start - left) / width * 100)}% to ${Math.round(filled * 100)}% of the main area's ${Math.round(width)} px, and the rest is empty. Centre a page of one short task with class="task", or give the content the width`);
      continue;
    }
    if (filled < 0.5) add("balance", "D2", "P7.16", area, `the page is ${Math.round(box.height)} px tall, and what it shows ends at ${Math.round(filled * 100)}% of the main area's ${Math.round(right - left)} px: use the width, with a side column or two columns, or the page stays long and lopsided`);
  }
}

function checkEffects(root, add) {
  // Nothing moves at rest (H3): an animation that never ends, outside a process in flight.
  for (const animation of document.getAnimations?.() ?? []) {
    const el = animation.effect?.target;
    if (!el || !root.contains(el) || skipped(el) || !shown(el)) continue;
    const endless = animation.effect.getComputedTiming().iterations === Infinity && animation.playState === "running";
    if (endless && !el.closest("[aria-busy='true'], progress, .htmx-request, [role=progressbar]")) add("effects", "H3", "P13.11", el, "moves at rest: an animation that never ends, with no process in flight");
  }
  // A gradient that fills an area is decoration (F11). A mask, or a bar that shows progress, is not. Nor is
  // a control's sheen: one colour fading in and out on something that can be pressed, which with the small
  // shadow shows that it stands up from the page (P13.11, owner decision 2026-12-14).
  for (const el of root.querySelectorAll("*")) {
    if (skipped(el) || !shown(el) || el.matches("progress") || el.closest("svg")) continue;
    const image = getComputedStyle(el).backgroundImage;
    if (!/gradient\(/.test(image)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) continue;
    const pressable = el.matches(PRESSABLE);
    const decorates = imageLayers(image).some((layer) => {
      const stops = layer.match(/rgba?\([^)]*\)|color\([^)]*\)|oklch\([^)]*\)|#[0-9a-f]{3,8}/gi) ?? [];
      if (new Set(stops).size <= 1) return false; // one colour: a flat layer, as a button's hover tint is
      return !(pressable && new Set(stops.map(withoutAlpha)).size === 1);
    });
    if (decorates) add("effects", "F11", "P13.11", el, `a gradient fills this area, ${Math.round(r.width)} by ${Math.round(r.height)} px (${image.replace(/\s+/g, " ").slice(0, 90)})`);
  }
}

const PRESSABLE = "button, select, label, a[href], input, [role=button]";

// The layers of a background-image, split at the commas between them, not those inside a colour.
function imageLayers(image) {
  const layers = [];
  let depth = 0, start = 0;
  for (let i = 0; i < image.length; i++) {
    if (image[i] === "(") depth++;
    else if (image[i] === ")") depth--;
    else if (image[i] === "," && depth === 0) { layers.push(image.slice(start, i)); start = i + 1; }
  }
  return [...layers, image.slice(start)].map((l) => l.trim());
}

// A colour without its alpha, so that one colour fading out compares equal to itself.
const withoutAlpha = (c) => c.replace(/\s*\/\s*[\d.]+%?\s*\)$/, ")").replace(/^rgba\((\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+)\s*,\s*[\d.]+\s*\)$/, "rgb($1)");

// An icon that draws nothing: its <use> names a symbol the sprite doesn't have, or the sprite isn't there.
// The control it sits in then looks empty (I1). The sprite is read once and the symbol looked up in it:
// asking the browser what the icon measures depends on when it is asked.
const sprites = new Map(); // address → the ids in it, or null when it can't be read from here
function symbolsIn(address) {
  if (sprites.has(address)) return sprites.get(address);
  let ids = null;
  try {
    const request = new XMLHttpRequest();
    request.open("GET", address, false); // the audit answers at once, so it waits for the file
    request.send();
    ids = request.status >= 200 && request.status < 300 ? new Set([...request.responseText.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])) : new Set();
  } catch { /* another origin, or a page opened as a file: it can't be checked from here */ }
  sprites.set(address, ids);
  return ids;
}
function checkIcons(root, add) {
  for (const use of root.querySelectorAll("svg use")) {
    const svg = use.ownerSVGElement;
    if (!svg || skipped(svg) || !shown(svg)) continue;
    const [file, id] = (use.getAttribute("href") ?? use.getAttribute("xlink:href") ?? "").split("#");
    if (!id) continue;
    const ids = file ? symbolsIn(new URL(file, document.baseURI).href) : null;
    const found = file ? ids === null || ids.has(id) : Boolean(document.getElementById(id));
    if (!found) add("icons", "I1", "P13.3", svg, `the icon draws nothing: "${id}" is not in ${file ? "the sprite" : "the page"}`);
  }
}

// A bar that stays in the window while the page scrolls must stay on top of the page (G10). Sampled at
// six points: what is drawn there is the bar, or something else that stays in the window, or an open
// menu or dialog. A table's sticky header in a scrolling region, or a selected row, must pass under it.
function sticksToWindow(el) {
  const position = getComputedStyle(el).position;
  if (position === "fixed") return true;
  if (position !== "sticky") return false;
  for (let up = el.parentElement; up && up !== document.documentElement; up = up.parentElement) {
    const s = getComputedStyle(up);
    if (/auto|scroll|hidden/.test(s.overflowX + s.overflowY)) return false; // it sticks inside that box, not to the window
  }
  return true;
}
function checkLayers(root, add) {
  const inWindowBar = (node) => { for (let up = node; up && up !== document.documentElement; up = up.parentElement) if (sticksToWindow(up)) return true; return false; };
  for (const el of root.querySelectorAll("*")) {
    if (skipped(el) || !shown(el) || !sticksToWindow(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    let covering = null;
    for (const fx of [0.1, 0.5, 0.9]) for (const fy of [0.25, 0.75]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) continue;
      const top = document.elementFromPoint(x, y);
      if (!top || el.contains(top) || top.contains(el) || top.closest(":popover-open, dialog") || inWindowBar(top)) continue;
      covering = top;
    }
    if (covering) add("layers", "G10", "P13.1", el, `${nameOf(covering)} is drawn over this bar: the bar needs a higher z-index than what scrolls under it (the bar's z-index is ${getComputedStyle(el).zIndex}, the other's ${getComputedStyle(covering).zIndex}, position ${getComputedStyle(covering).position})`);
  }
}

// One primary button in a view (D4). A view is the page, an open dialog or menu, or a part the caller
// names with `views`, such as each example on a page of examples or each pane of a tool.
function checkHierarchy(root, add, { views = "" } = {}) {
  const seen = new Map();
  for (const el of root.querySelectorAll(":is(button, a, input).primary")) {
    if (skipped(el) || !shown(el)) continue;
    const view = el.closest([":popover-open", "dialog", views].filter(Boolean).join(", ")) ?? root;
    if (seen.has(view)) add("hierarchy", "D4", "P13.5", el, `a second primary button in one view, after ${nameOf(seen.get(view))}: one action leads, the others are plain buttons`);
    else seen.set(view, el);
  }
}

const RUN = { edges: (root, add) => { checkEdges(root, add); checkColumns(root, add); }, balance: checkBalance, layers: checkLayers, icons: checkIcons, hierarchy: checkHierarchy, spacing: checkSpacing, loaded: checkLoaded, grid: checkGrid, boxes: checkBoxes, copy: checkCopy, contrast: checkContrast, tokens: checkTokens, components: checkComponents, targets: checkTargets, overflow: checkOverflow, names: checkNames, type: checkType, effects: checkEffects };

/**
 * Audits the page as it is drawn now. Run it once the page has finished loading its fonts and data,
 * and again for each state worth checking: a menu open, a form with errors, a narrow window.
 */
export function audit({ root = document.body, checks = {}, allow = [], views = "" } = {}) {
  componentRules = null; // the stylesheets may have changed since the last run
  reserved = null;
  const findings = [];
  const allowed = [];
  const make = (check, id, rule, element, message) => {
    const entry = { check, id, rule, element: element ? nameOf(element) : "", message };
    Object.defineProperty(entry, "node", { value: element, enumerable: false }); // for a test in the page. Left out of JSON.
    return entry;
  };
  const add = (check, id, rule, element, message) => {
    const entry = make(check, id, rule, element, message);
    const pass = allow.find((a) => (!a.check || a.check === check) && (!a.selector || element.matches?.(a.selector) || element.closest?.(a.selector)) && (!a.message || message.includes(a.message)));
    if (pass) allowed.push({ ...entry, reason: pass.reason ?? "" });
    else findings.push(entry);
  };
  for (const a of allow) if (!a.reason) findings.push({ check: "allow", id: "", rule: "", element: a.selector ?? "", message: `an allowed exception for "${a.check ?? "every check"}" has no reason` });
  for (const el of root.querySelectorAll(`[${SKIP}]`)) {
    const reason = el.getAttribute(SKIP).trim();
    if (!reason) findings.push(make("allow", "", "", el, `${SKIP} needs a reason`));
    else allowed.push({ ...make("skip", "", "", el, "left out of the audit"), reason });
  }
  for (const [name, run] of Object.entries(RUN)) {
    if (checks[name] === false) continue;
    try { run(root, add, { views }); } catch (error) { findings.push({ check: name, id: "", rule: "", element: "", message: `the check failed to run: ${error.message}` }); }
  }
  const summary = {};
  for (const f of findings) summary[f.check] = (summary[f.check] ?? 0) + 1;
  return { ok: findings.length === 0, findings, allowed, summary };
}

/** Findings as lines of text, most common check first, at most `limit` a check. */
export function report(result, limit = 8) {
  const lines = [];
  for (const [check, count] of Object.entries(result.summary).sort((a, b) => b[1] - a[1])) {
    lines.push(`${check}: ${count} (${CHECKS[check] ?? ""})`);
    const of = result.findings.filter((f) => f.check === check);
    for (const f of of.slice(0, limit)) lines.push(`  ${f.id ? f.id + " " : ""}${f.rule ? f.rule + " " : ""}${f.element}: ${f.message}`);
    if (of.length > limit) lines.push(`  and ${of.length - limit} more`);
  }
  return lines.join("\n");
}

if (typeof globalThis !== "undefined") globalThis.dsAudit = { audit, report, offGrid, restraint, copyFaults, CHECKS };

// A page of this repository opened with ?restraint=1 writes what restraint() found to <pre id="restraint">.
if (typeof document !== "undefined" && new URLSearchParams(location.search).has("restraint")) {
  const run = () => setTimeout(() => {
    const out = Object.assign(document.createElement("pre"), { id: "restraint", hidden: true });
    out.textContent = JSON.stringify(restraint());
    document.body.append(out);
  }, 1500); // after the page has drawn what it generates
  if (document.readyState === "complete") run();
  else addEventListener("load", run);
}
