// The reference page's own script: the switches, the demos' wiring and the live token values.
// The components' behaviour comes from components/all.js. Nothing here is needed to use them.

import "../components/all.js";
import { announce } from "../components/status.js";

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const TITLE = document.title;
const stored = (key) => { try { return localStorage.getItem("ds-reference-" + key); } catch { return null; } };
const store = (key, value) => { try { localStorage.setItem("ds-reference-" + key, value); } catch {} };

// ---------- page switches: ?theme=, ?density=, ?accent= and ?motion=reduced set them too
const state = {
  theme: params.get("theme") || stored("theme") || "light",
  density: params.get("density") || stored("density") || "comfortable",
  accent: params.get("accent") || stored("accent") || document.getElementById("accent").value,
  motion: params.get("motion") || stored("motion") || "full",
};
function apply() {
  root.dataset.theme = state.theme;
  root.dataset.density = state.density;
  if (state.motion === "reduced") root.dataset.motion = "reduced"; else delete root.dataset.motion;
  const accent = document.getElementById("accent-css");
  const href = `../dist/accents/${state.accent}.css`;
  if (!accent.getAttribute("href").endsWith(`/${state.accent}.css`)) { accent.addEventListener("load", renderTokens, { once: true }); accent.href = href; }
  document.getElementById("accent").value = state.accent;
  document.getElementById("reduced").checked = state.motion === "reduced";
  for (const group of document.querySelectorAll("[data-switch]"))
    for (const b of group.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.v === state[group.dataset.switch]));
  requestAnimationFrame(renderTokens);
}
const set = (key, value) => { state[key] = value; store(key, value); apply(); };
for (const group of document.querySelectorAll("[data-switch]"))
  group.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) set(group.dataset.switch, b.dataset.v); });
document.getElementById("accent").addEventListener("change", (e) => set("accent", e.target.value));
document.getElementById("reduced").addEventListener("change", (e) => set("motion", e.target.checked ? "reduced" : "full"));

// The contents list and anchors keep clear of the header and the status line, whatever their height.
const header = document.querySelector(".ref-header"), statusLine = document.querySelector(".ref-status");
const measure = () => {
  root.style.setProperty("--ref-header-size", `${Math.round(header.getBoundingClientRect().height)}px`);
  root.style.setProperty("--ref-status-size", `${Math.round(statusLine.getBoundingClientRect().height)}px`);
};
new ResizeObserver(measure).observe(header);
new ResizeObserver(measure).observe(statusLine);

// Where the reader is, in the contents list (P7.7).
const links = new Map([...document.querySelectorAll(".ref-contents a")].map((a) => [a.hash.slice(1), a]));
const headings = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
let ticking = false;
function mark() {
  ticking = false;
  const line = header.getBoundingClientRect().height + 32;
  let current = headings[0];
  for (const h of headings) if (h.getBoundingClientRect().top <= line) current = h;
  for (const [id, a] of links) if (id === current?.id) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current");
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(mark); } }, { passive: true });

// ---------- demos
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.getAttribute("aria-disabled") === "true") return void e.preventDefault();
  if (b.dataset.demo === "toggle") b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  if (b.dataset.demo === "check") b.setAttribute("aria-checked", String(b.getAttribute("aria-checked") !== "true"));
  if (b.dataset.demo === "tool") for (const t of b.parentElement.querySelectorAll("[data-demo=tool]")) t.setAttribute("aria-pressed", String(t === b));
  if (b.dataset.demo === "busy" && b.getAttribute("aria-busy") !== "true") {
    b.setAttribute("aria-busy", "true");
    setTimeout(() => { b.removeAttribute("aria-busy"); announce(`${b.textContent.trim()}: done.`, { tone: "success" }); }, 2500);
  }
  if ("announce" in b.dataset) announce(b.dataset.announce, { level: b.dataset.level, tone: b.dataset.tone });
});

// ---------- the slider demo: the value in words follows the thumb
for (const [id, unit] of [["x-range-level", " %"], ["x-range-warmth", " K"]]) {
  const input = document.getElementById(id);
  input?.addEventListener("input", () => { document.getElementById(`${id}-value`).textContent = input.value + unit; });
}

// ---------- the form demo. This page plays the server: it validates on submit and shows the form again.
const $ = (id) => document.getElementById(id);
$("c-tracks").indeterminate = true;
const demo = $("demo-form");
const RULES = [
  ["demo-title", (f) => (f.title.value.trim() ? "" : "Enter an entry title")],
  ["demo-comp-demo", (f) => (f.competition.value ? "" : "Select a competition")],
  ["demo-duration", (f) => {
    const v = f.duration.value.trim();
    if (!/^[0-9]+$/.test(v)) return "Enter the running time in seconds, like 180";
    return Number(v) < 10 || Number(v) > 480 ? "Running time must be between 10 and 480 seconds" : "";
  }],
  ["demo-country", (f) => (f.country.value ? "" : "Choose a country")],
];
function renderDemo(errors) {
  for (const el of demo.querySelectorAll(":is(div, fieldset) > strong")) { el.hidden = true; el.querySelector("span").replaceChildren(); }
  for (const c of demo.querySelectorAll("[aria-invalid]")) { c.removeAttribute("aria-invalid"); delete c.dataset.dsLiveError; }
  demo.querySelector("[data-ds-error-summary]")?.remove();
  document.title = errors.length ? `Error: ${TITLE}` : TITLE;
  if (!errors.length) return void announce("Entry saved", { tone: "success" });
  const summary = document.createElement("div");
  summary.setAttribute("data-ds-error-summary", "");
  summary.tabIndex = -1;
  summary.setAttribute("aria-labelledby", "demo-errors-title");
  summary.innerHTML = `<h2 id="demo-errors-title"><svg class="icon" aria-hidden="true"><use href="../dist/icons.svg#alert-circle"/></svg>The entry wasn’t saved</h2><ul></ul>`;
  for (const [id, message] of errors) {
    const control = $(id);
    const error = control.closest("div:has(> label[for]), fieldset").querySelector(":scope > strong");
    const prefix = Object.assign(document.createElement("span"), { className: "visually-hidden", textContent: "Error: " });
    error.querySelector("span").replaceChildren(prefix, message);
    error.hidden = false;
    if (control.type !== "radio") control.setAttribute("aria-invalid", "true");
    const li = document.createElement("li");
    li.append(Object.assign(document.createElement("a"), { href: "#" + id, textContent: message }));
    summary.querySelector("ul").append(li);
  }
  demo.prepend(summary);
}
demo.addEventListener("submit", (e) => {
  e.preventDefault();
  const button = demo.querySelector("[type=submit]");
  if (button.getAttribute("aria-busy") === "true") return;
  button.setAttribute("aria-busy", "true");
  setTimeout(() => {
    button.removeAttribute("aria-busy");
    renderDemo(RULES.map(([id, rule]) => [id, rule(demo.elements)]).filter(([, message]) => message));
  }, 300);
});
demo.addEventListener("reset", () => setTimeout(() => { renderDemo([]); announce(""); }));

// ---------- live token values
const probe = Object.assign(document.createElement("span"), { hidden: true });
probe.setAttribute("data-ds-audit-skip", "a hidden probe that reads the colour of a token");
document.body.append(probe);
function rgbOf(cssColor) {
  probe.style.color = cssColor;
  return getComputedStyle(probe).color.match(/[\d.]+/g).map(Number).slice(0, 3);
}
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const tokenValue = (name) => getComputedStyle(root).getPropertyValue(name).trim();

const ROLES = [
  "bg-canvas", "bg-surface", "bg-raised", "bg-sunken", "bg-input",
  "fg-default", "fg-muted", "fg-disabled", "border-control", "border-button", "border-divider",
  "accent-fg", "accent-solid", "accent-on-solid", "accent-subtle", "focus-ring",
  "complement-fg", "complement-solid", "complement-on-solid", "complement-subtle",
  "selected-bg", "selected-indicator", "highlight-bg",
  "danger-fg", "danger-bg", "danger-border", "danger-solid",
  "warning-fg", "warning-bg", "warning-border", "warning-solid",
  "success-fg", "success-bg", "success-border", "success-solid",
  "info-fg", "info-bg", "info-border", "info-solid",
];
const TYPE = [
  ["heading-1", "Invoices for December"],
  ["heading-2", "Payment details"],
  ["heading-3", "Billing address"],
  ["help", "Long help reads at 18 px, and the measure stays under 66 characters."],
  ["prose", "Paragraphs never go below 16 px. Äiti söi jäätelöä, ÅÄÖ åäö, 0123456789."],
  ["ui", "Labels, controls and table cells. Il1| O0 rn m are glyphs that must stay apart."],
  ["caption", "Captions: 12 px in light, 13 px and heavier in dark."],
];
const SPACE = ["gap-inline", "gap-related", "gap-group", "gap-section", "pad-panel", "control-height", "target-min", "target-gap"];
const NEUTRAL_STEPS = ["0", "50", "100", "150", "200", "300", "400", "500", "600", "700", "800", "850", "900", "925", "950", "975"];
const COLOUR_STEPS = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
// Window-width classes (P7.13). The em values are the breakpoints in dist/tokens.json divided by 16.
const CLASSES = [
  ["Compact", "under 600 px", null, "1"],
  ["Medium", "600–839 px", "37.5em", "1, or 2 for low-density content"],
  ["Expanded", "840–1199 px", "52.5em", "2"],
  ["Large", "1200–1599 px", "75em", "2"],
  ["Extra-large", "1600 px and up", "100em", "2, at most 3"],
];

function renderTokens() {
  const canvas = rgbOf(tokenValue("--ds-color-bg-canvas"));
  document.getElementById("roles").innerHTML = ROLES.map((role) => {
    const value = tokenValue(`--ds-color-${role}`);
    return `<div class="ref-role"><span class="ref-chip" style="background:var(--ds-color-${role})"></span>` +
      `<span><span class="ref-role__name">color.${role.replace("-", ".")}</span><span class="caption">${value}, ${ratio(rgbOf(value), canvas).toFixed(2)}:1</span></span></div>`;
  }).join("");

  document.getElementById("type").innerHTML = TYPE.map(([name, sample]) => {
    const heading = name.startsWith("heading");
    const style = `font-size:var(--ds-text-size-${name}); line-height:var(--ds-text-line-${name});` +
      (heading ? ` font-family:var(--ds-text-family-${name}); font-weight:var(--ds-text-weight-heading);` : name === "caption" ? " font-weight:var(--ds-text-weight-caption);" : "");
    return `<div class="ref-line"><span class="caption ref-line__name">${name}, ${parseFloat(tokenValue(`--ds-text-size-${name}`)) * 16} px</span><span style="${style}">${sample}</span></div>`;
  }).join("");

  document.getElementById("space").innerHTML = SPACE.map((name) =>
    `<div class="ref-line"><span class="caption ref-line__name">${name.replace("-", ".")}</span><span class="ref-bar" style="inline-size:var(--ds-${name})"></span></div>`).join("");

  const ramp = (name, steps) => `<div class="ref-ramp"><span class="ref-ramp__label">${name}</span>` +
    steps.map((step) => `<span title="${name} ${step}: ${tokenValue(`--ds-palette-${name}-${step}`)}" style="background:var(--ds-palette-${name}-${step})"></span>`).join("") + `</div>`;
  document.getElementById("palette").innerHTML = ramp("neutral", NEUTRAL_STEPS) +
    ["accent", "complement", "danger", "warning", "success", "info", "highlight"].map((name) => ramp(name, COLOUR_STEPS)).join("");
  renderLayout();
}
function renderLayout() {
  const current = CLASSES.filter(([, , em]) => !em || matchMedia(`(min-width: ${em})`).matches).pop();
  document.getElementById("classes").innerHTML = CLASSES.map((c) =>
    `<tr${c === current ? ' aria-current="true"' : ""}><td>${c[0]}${c === current ? " (this window)" : ""}</td><td>${c[1]}</td>` +
    `<td>${c[2] ? `<code>(min-width: ${c[2]})</code>` : "the base set"}</td><td>${c[3]}</td></tr>`).join("");
  document.getElementById("layout-values").textContent =
    `Window ${innerWidth} px, layout.margin ${tokenValue("--ds-layout-margin")}, layout.spacer ${tokenValue("--ds-layout-spacer")}, pane.width.fixed ${tokenValue("--ds-pane-width-fixed")}`;
}
for (const [, , em] of CLASSES) if (em) matchMedia(`(min-width: ${em})`).addEventListener("change", renderLayout);
addEventListener("resize", renderLayout);
document.getElementById("move").addEventListener("click", () => document.getElementById("track").toggleAttribute("data-moved"));

apply();
measure();
mark();
document.fonts.ready.then(renderTokens);

// ?focus=<id> moves keyboard focus to an element, to show its focus ring and tooltip.
if (params.get("focus")) document.getElementById(params.get("focus"))?.focus();
// ?show=errors sends the demo form empty. ?show=list types into the combobox.
// Autosave: this page has no server, so a change "saves" after a moment, or fails when the box is ticked.
document.getElementById("x-autosave")?.addEventListener("change", (event) => {
  const field = event.target;
  if (!field.matches("input:not([type])")) return;
  field.dispatchEvent(new CustomEvent("ds:saving", { bubbles: true }));
  const down = document.getElementById("x-autosave-down").checked;
  setTimeout(() => field.dispatchEvent(new CustomEvent(down ? "ds:save-failed" : "ds:saved", { bubbles: true, detail: down ? { message: "" } : undefined })), 200);
});

// Autosave that sends itself: the box points the form at an address that doesn't exist.
document.getElementById("x-send-down")?.addEventListener("change", (event) => {
  document.getElementById("x-autosave-send").setAttribute("action", event.target.checked ? "media/missing" : "media/saved.txt");
});
document.getElementById("x-reorder-down")?.addEventListener("change", (event) => {
  document.getElementById("x-set-order").setAttribute("action", event.target.checked ? "media/missing" : "media/saved.txt");
});
// Refresh: this page has no server to say when, so the button does.
document.getElementById("x-refresh-go")?.addEventListener("click", () => {
  document.getElementById("x-refresh").dispatchEvent(new CustomEvent("ds:refresh", { bubbles: true }));
});

// Edit in place: this page has no server, so leaving the box "formats" the text here, after a moment.
{
  const notes = document.getElementById("x-inplace-notes"), view = document.getElementById("x-inplace-view");
  const format = (text) => text.split(/\n{2,}/).map((part) => {
    const p = document.createElement("p");
    p.textContent = part;
    p.innerHTML = p.innerHTML.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\[\[(.+?)\]\]/g, '<a href="#edit-in-place-and-completion">$1</a>');
    return p;
  });
  notes?.addEventListener("change", () => setTimeout(() => view.replaceChildren(...format(notes.value)), 200));
  // The second one saves and formats as it is typed, naming each room it mentions.
  const live = document.getElementById("x-live-notes"), liveView = document.getElementById("x-live-view");
  const rooms = Object.fromEntries([...document.querySelectorAll("#x-live-rooms [data-ds-insert]")].map((r) => [r.dataset.dsInsert, r.textContent]));
  live?.addEventListener("input", () => liveView.replaceChildren(...format(live.value.replace(/\[\[\d+\]\]/g, (m) => (rooms[m] ? `[[${rooms[m]}]]` : m)))));
  // A button of the field's own: it opens the text box if need be, and starts a mention at the caret.
  document.getElementById("x-live-mention")?.addEventListener("click", () => {
    if (live.hidden) live.closest("[data-ds-inplace]").querySelector("[data-ds-inplace-edit]").click();
    live.focus();
    // A mention starts a word.
    const text = (live.selectionStart && !/\s/.test(live.value[live.selectionStart - 1]) ? " " : "") + "[[";
    if (!document.execCommand("insertText", false, text)) {
      live.setRangeText(text, live.selectionStart, live.selectionEnd, "end");
      live.dispatchEvent(new Event("input", { bubbles: true }));
    }
  });
  const names = ["Silvia", "Orrin", "Maud", "Teodor"];
  document.getElementById("x-inplace-random")?.addEventListener("click", () => {
    const name = document.getElementById("x-inplace-name");
    name.value = names[(names.indexOf(name.value) + 1) % names.length];
  });
}

if (params.get("show") === "errors") demo.requestSubmit(demo.querySelector("[type=submit]"));
if (params.get("show") === "list") setTimeout(() => { const c = $("f-country"); c.focus(); c.value = "un"; c.dispatchEvent(new Event("input", { bubbles: true })); }, 100);

// ---------- self-test: open with ?test=1 and read the JSON in #json
if (params.has("test")) {
  const fail = (e) => { document.getElementById("json").textContent = JSON.stringify({ error: String(e && e.stack || e) }); };
  import("./reference.test.js").then((m) => m.runTests({ state, $ })).catch(fail);
}
