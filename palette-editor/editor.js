// The palette editor. It edits tokens/palette.config.json through scripts/palette-editor.mjs, computes the
// ramps with the same library as the token build, checks them as the build does while the owner edits, and
// shows the result on the design system's own components.
//
// Opened without that server, as by the test runner's plain file server, it reads the file and can't save.
// With ?test=1 it runs its self-test and writes the results to #json.

import { generatePalette, chromaticRamp, paletteCss, validateConfig, DEFAULT_ACCENT, ACCENT_NAME } from "../scripts/lib/palette.mjs";
import { contrastProblems, distanceProblems, suggestComplement, defaultDrift } from "../scripts/lib/palette-checks.mjs";
import { contrast, oklchToRgb8, rgb8ToHex } from "../scripts/lib/color.mjs";
import { announce } from "../components/status.js";
import { formatShortcut } from "../components/keys.js";

const params = new URLSearchParams(location.search);
const TEST = params.has("test");
const DRAFT_KEY = TEST ? "palette-editor:test-draft" : "palette-editor:draft";
const API = "/api/palette";
const ICONS = "../dist/icons.svg";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const icon = (name) => `<svg class="ds-icon" aria-hidden="true"><use href="${ICONS}#${name}"/></svg>`;
const getJson = async (url) => { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };

const state = {
  config: null, // the palette being edited
  saved: null, // the file's version, as JSON
  mtime: null, // the file's time when it was read or saved, for the server's check that nothing else wrote it
  writable: false,
  committed: null, // the last undo point, as JSON
  undo: [],
  redo: [],
  palette: null,
  checks: { shape: [], distance: [], contrast: [] },
  route: { kind: "accent", name: DEFAULT_ACCENT },
  build: null, // the last save's build result
  draft: null, // unsaved changes from an earlier visit, offered back
  announcedCount: null,
};
const themes = {};
let contrastConfig = null;

// ---------------------------------------------------------------- the config

const getPath = (obj, path) => path.split(".").reduce((o, k) => o?.[k], obj);
function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  let o = obj;
  keys.forEach((k, i) => { o = o[k] ??= /^\d+$/.test(keys[i + 1] ?? last) ? [] : {}; });
  if (value === undefined) delete o[last];
  else o[last] = value;
}

const json = () => JSON.stringify(state.config);
const dirty = () => json() !== state.saved;

/** An undo point: called when an edit is finished, such as on a slider's release. */
function commit() {
  const now = json();
  if (now === state.committed) return;
  state.undo.push(state.committed);
  state.redo = [];
  state.committed = now;
  keepDraft();
  updateHistory();
}

function restore(snapshot) {
  state.committed = snapshot;
  state.config = JSON.parse(snapshot);
  keepDraft();
  updateHistory();
  const { kind, name } = state.route;
  const gone = (kind === "accent" && !state.config.accents[name]);
  if (gone) location.hash = `#palette/accent/${DEFAULT_ACCENT}`;
  recompute();
  renderLists();
  if (!gone) renderDetail();
  refresh();
}

function undo() {
  if (!state.undo.length) return;
  state.redo.push(state.committed);
  restore(state.undo.pop());
}
function redo() {
  if (!state.redo.length) return;
  state.undo.push(state.committed);
  restore(state.redo.pop());
}

function updateHistory() {
  $("#undo").disabled = state.undo.length === 0;
  $("#redo").disabled = state.redo.length === 0;
  const unsaved = dirty();
  $("#dirty").hidden = !unsaved;
  document.title = `${unsaved ? "Unsaved changes: " : ""}Palette editor`;
}

function keepDraft() {
  try {
    if (dirty()) localStorage.setItem(DRAFT_KEY, JSON.stringify({ config: state.config, mtime: state.mtime }));
    else localStorage.removeItem(DRAFT_KEY);
  } catch {}
}

// ---------------------------------------------------------------- colours and checks

function recompute() {
  const shape = validateConfig(state.config);
  if (shape.length) {
    state.checks = { shape, distance: [], contrast: [] };
    return; // keep the last palette that could be drawn
  }
  state.palette = generatePalette(state.config);
  const contrastFound = [];
  for (const accent of Object.keys(state.config.accents)) {
    for (const p of contrastProblems(state.palette, accent, themes, contrastConfig).problems) contrastFound.push({ ...p, accent });
  }
  state.checks = { shape: [], distance: distanceProblems(state.palette, themes).problems, contrast: contrastFound };
}

function problemsFor(route) {
  const { shape, distance, contrast: found } = state.checks;
  if (shape.length) return shape.map((message) => ({ message }));
  if (route.kind === "accent") return [...distance.filter((p) => p.accent === route.name), ...found.filter((p) => p.accent === route.name)];
  if (route.kind === "status") {
    const mine = new RegExp(`(^|\\+)color\\.${route.name}\\.`);
    return [...distance.filter((p) => p.status === route.name), ...found.filter((p) => mine.test(p.fg) || mine.test(p.bg))];
  }
  return [...distance, ...found];
}

/** A check's message in the editor's words: the theme and accent first, token names without "color.". */
const describe = (p) => p.message
  .replace(/^(contrast|lightness) (light|dark)\/([\w-]+): /, (_, kind, theme, accent) => `${cap(theme)} theme, ${accent}: `)
  .replace(/^distance ([\w-]+): the /, (_, accent) => `${cap(accent)}: the `)
  .replaceAll("'", "’")
  .replaceAll("color.", "");

const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
const rgbOf = (step) => oklchToRgb8(...step.components);
const inkOn = (step) => (contrast(rgbOf(step), WHITE) >= contrast(rgbOf(step), BLACK) ? "#ffffff" : "#000000");
const hueScale = () => `linear-gradient(to right, ${Array.from({ length: 13 }, (_, i) => `${rgb8ToHex(oklchToRgb8(0.72, 0.12, i * 30))} ${(i / 12 * 100).toFixed(1)}%`).join(", ")})`;

// ---------------------------------------------------------------- the list of ramps

function strip(ramp, mini = false) {
  return `<span class="pe-strip${mini ? " pe-strip--mini" : ""}" aria-hidden="true">${Object.entries(ramp).map(([step, s]) =>
    `<span class="pe-swatch" style="--swatch: ${s.hex}; --swatch-ink: ${inkOn(s)}">${mini ? "" : step}</span>`).join("")}</span>`;
}

function renderLists() {
  const current = state.route;
  $("#accent-list").innerHTML = Object.keys(state.config.accents).map((name) => `
    <li><a class="ds-list__item" href="#palette/accent/${esc(name)}" data-route="accent/${esc(name)}"${current.kind === "accent" && current.name === name ? ' aria-current="true"' : ""}>
      <span>${esc(cap(name))}</span><span class="ds-list__meta" data-meta></span><span data-mini></span></a></li>`).join("");
  $("#status-list").innerHTML = Object.keys(state.config.status).map((name) => `
    <li><a class="ds-list__item" href="#palette/status/${esc(name)}" data-route="status/${esc(name)}"${current.kind === "status" && current.name === name ? ' aria-current="true"' : ""}>
      <span>${esc(cap(name))}</span><span class="ds-list__meta" data-meta></span><span data-mini></span></a></li>`).join("");
  const advanced = $('[data-route="advanced"]');
  if (current.kind === "advanced") advanced.setAttribute("aria-current", "true");
  else advanced.removeAttribute("aria-current");
}

function refreshLists() {
  for (const item of $$("#accent-list .ds-list__item, #status-list .ds-list__item")) {
    const [kind, name] = item.dataset.route.split("/");
    const problems = problemsFor({ kind, name }).length;
    const ramp = kind === "accent" ? state.config.accents[name] : state.config.status[name];
    const meta = problems ? plural(problems, "problem", "problems")
      : kind === "accent" ? `Hue ${Math.round(ramp.hue)}°, complement ${Math.round(ramp.complement.hue)}°` : `Hue ${Math.round(ramp.hue)}°`;
    item.querySelector("[data-meta]").textContent = meta;
    const colours = kind === "accent" ? state.palette.accents[name]?.accent : state.palette.status[name];
    if (colours) item.querySelector("[data-mini]").innerHTML = strip(colours, true);
  }
  const all = problemsFor({ kind: "advanced" }).length;
  $("#advanced-meta").textContent = all ? `${plural(all, "problem", "problems")} in every ramp` : "Lightness, chroma curve and gamut";
}

// ---------------------------------------------------------------- the ramp being edited

const RANGES = {
  hue: { min: 0, max: 360, step: 1, format: (v) => `${Math.round(v)}°` },
  peak: { min: 0, max: 0.4, step: 0.001, format: (v) => v.toFixed(3) },
  drift: { min: -40, max: 40, step: 1, format: (v) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}°` },
  strength: { min: 0, max: 1.5, step: 0.01, format: (v) => v.toFixed(2) },
};

function range(id, label, path, kind, { scale = false, disabled = false } = {}) {
  const r = RANGES[kind];
  const value = getPath(state.config, path) ?? 0;
  return `<div class="ds-field">
    <label class="ds-field__label" for="${id}">${label}</label>
    <div class="ds-field__row">
      <input class="ds-range" type="range" id="${id}" min="${r.min}" max="${r.max}" step="${r.step}" value="${value}" data-path="${esc(path)}" data-kind="${kind}"${scale ? ` style="--range-scale: ${hueScale()}"` : ""}${disabled ? " disabled" : ""}>
      <output class="ds-range__value" for="${id}">${r.format(Number(value))}</output>
    </div>
  </div>`;
}

function stepsTable(id, label, source, rampPath) {
  const editable = Boolean(rampPath);
  const steps = Object.keys(source === "neutral" ? state.config.lightness.neutral : state.config.lightness.chromatic);
  const num = (cell, input) => `<td class="ds-table__num"${input ? "" : ` data-cell="${cell}"`}>${input ?? ""}</td>`;
  const field = (step, kind, name) => `<input class="ds-table__input" inputmode="decimal" autocomplete="off" size="6" aria-label="${name} of ${label} step ${step}" data-nudge="${kind}" data-ramp="${esc(rampPath)}" data-step="${step}">`;
  return `<details class="ds-panel" data-ds-key="palette-editor-steps-${source}">
    <summary class="ds-panel__summary">${icon("chevron-right")}<h3 class="ds-panel__title">Steps of the ${label}</h3></summary>
    <div class="ds-panel__body">
      <div class="ds-table-scroll" role="region" aria-labelledby="${id}-caption" tabindex="0">
        <table class="ds-table ds-table--fit" data-source="${source}">
          <caption class="ds-visually-hidden" id="${id}-caption">Steps of the ${label}</caption>
          <thead><tr>
            <th scope="col">Step</th><th scope="col">Colour</th><th scope="col" class="ds-table__num">Lightness</th>
            <th scope="col" class="ds-table__num">Chroma</th><th scope="col" class="ds-table__num">Hue</th><th scope="col">Hex</th>
            <th scope="col" class="ds-table__num">On white</th><th scope="col" class="ds-table__num">On black</th><th scope="col">Note</th>
            ${editable ? '<th scope="col" class="ds-table__actions"><span class="ds-visually-hidden">Actions</span></th>' : ""}
          </tr></thead>
          <tbody>${steps.map((step) => `<tr data-step="${step}">
            <th scope="row">${step}</th><td><span class="pe-chip" data-cell="chip"></span></td>${num("l")}
            ${editable ? num(null, field(step, "chroma", "Chroma")) + num(null, field(step, "hue", "Hue")) : num("c") + num("h")}
            <td data-cell="hex"></td>${num("white")}${num("black")}<td data-cell="note"></td>
            ${editable ? '<td class="ds-table__actions" data-cell="actions"></td>' : ""}</tr>`).join("")}
          </tbody>
        </table>
      </div>
    </div>
  </details>`;
}

function rampSection(id, title, base, { suggest = false } = {}) {
  return `<section class="ds-panel" aria-labelledby="${id}-title">
    <h3 class="ds-panel__title" id="${id}-title">${title}</h3>
    <div class="ds-panel__body pe-stack">
      <div class="pe-fields">
        ${range(`${id}-hue`, "Hue", `${base}.hue`, "hue", { scale: true })}
        ${range(`${id}-peak`, "Peak chroma", `${base}.peak`, "peak")}
        ${range(`${id}-drift-light`, "Hue turn at the lightest step", `${base}.drift.0`, "drift")}
        ${range(`${id}-drift-dark`, "Hue turn at the darkest step", `${base}.drift.1`, "drift")}
      </div>
      ${suggest ? `<p class="pe-row"><button type="button" class="ds-button" id="suggest">Suggest a complement</button></p>` : ""}
      <div data-strip="${id}"></div>
    </div>
  </section>
  ${stepsTable(id, title.toLowerCase(), id, base)}`;
}

// The checks come last in a detail, after every control, so a result that comes and goes as a slider
// moves never pushes the slider (P6.11). The status line says when the count changes.
function checksSection() {
  return `<section class="ds-panel" aria-labelledby="checks-title">
    <h3 class="ds-panel__title" id="checks-title">Checks</h3>
    <div class="ds-panel__body"><div data-problems></div></div>
  </section>`;
}

function renderDetail() {
  const { kind, name } = state.route;
  const title = $("#detail-title"), body = $("#detail-body"), actions = $("#detail-actions");
  actions.innerHTML = "";
  if (kind === "accent") {
    const base = `accents.${name}`;
    const own = getPath(state.config, `${base}.neutral.hue`) !== undefined;
    title.textContent = cap(name);
    if (name !== DEFAULT_ACCENT) actions.innerHTML = `<button type="button" class="ds-button" id="remove-accent">Remove accent</button>`;
    body.innerHTML = `<div class="pe-stack">
      <div class="ds-field">
        <label class="ds-field__label" for="accent-name">Name</label>
        <p class="ds-field__hint" id="accent-name-hint">${name === DEFAULT_ACCENT ? "The default accent keeps its name: the build writes it into tokens.css" : "It names the accent’s stylesheet, as in dist/accents/" + esc(name) + ".css"}</p>
        <p class="ds-field__error" id="accent-name-error" hidden>${icon("alert-circle")}<span></span></p>
        <input class="ds-input ds-input--chars-20" id="accent-name" value="${esc(name)}" autocomplete="off" aria-describedby="accent-name-hint accent-name-error"${name === DEFAULT_ACCENT ? " readonly" : ""}>
      </div>
      ${rampSection("accent", "Accent", base)}
      ${rampSection("complement", "Complement", `${base}.complement`, { suggest: true })}
      <section class="ds-panel" aria-labelledby="neutral-title">
        <h3 class="ds-panel__title" id="neutral-title">Neutrals</h3>
        <div class="ds-panel__body pe-stack">
          <label class="ds-choice"><input type="checkbox" id="own-neutral-hue"${own ? " checked" : ""}><span>Give the neutrals a hue of their own</span></label>
          <div class="pe-fields">
            ${range("neutral-hue", "Hue of the neutrals", `${base}.neutral.hue`, "hue", { scale: true, disabled: !own })}
            ${range("neutral-strength", "Strength of the tint", `${base}.neutral.strength`, "strength")}
          </div>
          <div data-strip="neutral"></div>
        </div>
      </section>
      ${stepsTable("neutral", "neutrals", "neutral", null)}
      ${checksSection()}
    </div>`;
    if (!own) $("#neutral-hue").value = getPath(state.config, `${base}.hue`);
    if (getPath(state.config, `${base}.neutral.strength`) === undefined) { $("#neutral-strength").value = 1; $("#neutral-strength").nextElementSibling.textContent = "1.00"; }
  } else if (kind === "status") {
    title.textContent = cap(name);
    body.innerHTML = `<div class="pe-stack">
      <p class="ds-prose">Status colours are the same in every app, so a change here shows in all of them.</p>
      ${rampSection("status", cap(name), `status.${name}`)}
      ${checksSection()}
    </div>`;
  } else {
    title.textContent = "Steps and chroma";
    const c = state.config;
    const cell = (path, label) => `<input class="ds-table__input" inputmode="decimal" autocomplete="off" size="6" aria-label="${label}" data-path="${path}" data-number value="${getPath(c, path)}">`;
    body.innerHTML = `<div class="pe-stack">
      <p class="ds-prose">These apply to every ramp. A step’s lightness sets its contrast in every hue, so a change here moves every check.</p>
      <section class="ds-panel" aria-labelledby="chromatic-title">
        <h3 class="ds-panel__title" id="chromatic-title">Colour steps</h3>
        <div class="ds-panel__body">
          <div class="ds-table-scroll" role="region" aria-labelledby="chromatic-title" tabindex="0">
            <table class="ds-table ds-table--fit">
              <thead><tr><th scope="col">Step</th><th scope="col" class="ds-table__num">Lightness</th><th scope="col" class="ds-table__num">Chroma curve</th></tr></thead>
              <tbody>${Object.keys(c.lightness.chromatic).map((s) => `<tr><th scope="row">${s}</th>
                <td class="ds-table__num">${cell(`lightness.chromatic.${s}`, `Lightness of step ${s}`)}</td>
                <td class="ds-table__num">${cell(`chromaCurve.${s}`, `Chroma curve at step ${s}`)}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </div>
      </section>
      <section class="ds-panel" aria-labelledby="neutral-steps-title">
        <h3 class="ds-panel__title" id="neutral-steps-title">Neutral steps</h3>
        <div class="ds-panel__body">
          <div class="ds-table-scroll" role="region" aria-labelledby="neutral-steps-title" tabindex="0">
            <table class="ds-table ds-table--fit">
              <thead><tr><th scope="col">Step</th><th scope="col" class="ds-table__num">Lightness</th></tr></thead>
              <tbody>${Object.keys(c.lightness.neutral).map((s) => `<tr><th scope="row">${s}</th>
                <td class="ds-table__num">${cell(`lightness.neutral.${s}`, `Lightness of neutral step ${s}`)}</td></tr>`).join("")}</tbody>
            </table>
          </div>
        </div>
      </section>
      <section class="ds-panel" aria-labelledby="tint-title">
        <h3 class="ds-panel__title" id="tint-title">Neutral tint and gamut</h3>
        <div class="ds-panel__body pe-fields">
          ${[["neutralChroma.min", "Least tint of the neutrals", "Chroma at the lightest and darkest steps"],
             ["neutralChroma.max", "Most tint of the neutrals", "Chroma at the middle steps"],
             ["gamutHeadroom", "Share of the gamut used", "0.5 to 1. Chroma stops this far inside what sRGB can show"]].map(([path, label, hint], i) => `
            <div class="ds-field">
              <label class="ds-field__label" for="adv-${i}">${label}</label>
              <p class="ds-field__hint" id="adv-${i}-hint">${hint}</p>
              <input class="ds-input ds-input--chars-5" id="adv-${i}" inputmode="decimal" autocomplete="off" data-path="${path}" data-number value="${getPath(c, path)}" aria-describedby="adv-${i}-hint">
            </div>`).join("")}
        </div>
      </section>
      ${checksSection()}
    </div>`;
  }
  refresh();
}

/** Brings every part of the detail that shows a colour or a check up to date, without rebuilding a control. */
function refreshDetail() {
  const body = $("#detail-body");
  const { kind, name } = state.route;
  // Controls follow the config, except the one being used (P2.2).
  for (const control of $$("[data-path]", body)) {
    if (control === document.activeElement || control.disabled) continue;
    const value = getPath(state.config, control.dataset.path);
    if (value === undefined) continue;
    control.value = value;
    if (control.matches(".ds-range")) control.nextElementSibling.textContent = RANGES[control.dataset.kind].format(Number(value));
  }
  const own = $("#own-neutral-hue");
  if (own && own !== document.activeElement) {
    own.checked = getPath(state.config, `accents.${name}.neutral.hue`) !== undefined;
    $("#neutral-hue").disabled = !own.checked;
    if (!own.checked) { $("#neutral-hue").value = state.config.accents[name].hue; $("#neutral-hue").nextElementSibling.textContent = RANGES.hue.format(state.config.accents[name].hue); }
  }
  const ramps = kind === "accent" ? state.palette.accents[name] : kind === "status" ? { status: state.palette.status[name] } : {};
  for (const holder of $$("[data-strip]", body)) holder.innerHTML = ramps[holder.dataset.strip] ? strip(ramps[holder.dataset.strip]) : "";
  for (const table of $$("table[data-source]", body)) fillTable(table, ramps[table.dataset.source]);

  const problems = problemsFor(state.route);
  const box = $("[data-problems]", body);
  if (box) {
    // Scrolled to the end, a list that got shorter would pull everything above it down. So while a
    // control here has focus, the list keeps the tallest height it had, until focus leaves the detail.
    if (body.contains(document.activeElement)) box.style.minBlockSize = `${Math.max(box.offsetHeight, parseFloat(box.style.minBlockSize) || 0)}px`;
    const shown = problems.slice(0, 12);
    box.innerHTML = problems.length ? `<div class="ds-note" data-tone="danger">${icon("alert-circle")}<div class="ds-note__body">
      <p>${state.checks.shape.length ? "The palette can’t be drawn until these are fixed:" : `${plural(problems.length, "check fails", "checks fail")} here. The build refuses the palette until each passes.`}</p>
      <ul>${shown.map((p) => `<li class="pe-problem">${clash(p)}<span>${esc(describe(p))}</span></li>`).join("")}${problems.length > shown.length ? `<li class="pe-problem"><span class="pe-clash"></span><span>And ${problems.length - shown.length} more</span></li>` : ""}</ul></div></div>` : `<p>Every check passes in both themes.</p>`;
  }
}

// The colours a failed check is about, beside its words: text on its background for a contrast check, the
// two colours side by side for a distance or lightness check. The words name them, so these are hidden from
// assistive technology.
function clash(p) {
  const c = p.colors;
  if (!c) return `<span class="pe-clash"></span>`;
  if (c.text) return `<span class="pe-clash pe-clash--text" aria-hidden="true" style="--swatch: ${rgb8ToHex(c.bg)}; --swatch-ink: ${rgb8ToHex(c.text)}">Aa</span>`;
  return `<span class="pe-clash" aria-hidden="true"><span class="pe-chip" style="--swatch: ${rgb8ToHex(c.a)}"></span><span class="pe-chip" style="--swatch: ${rgb8ToHex(c.b)}"></span></span>`;
}

function fillTable(table, ramp) {
  if (!ramp) return;
  for (const row of table.tBodies[0].rows) {
    const s = ramp[row.dataset.step];
    if (!s) continue;
    const [L, C, H] = s.components;
    const cell = (name) => row.querySelector(`[data-cell="${name}"]`);
    cell("chip").style.setProperty("--swatch", s.hex);
    cell("l").textContent = L.toFixed(3);
    if (cell("c")) { cell("c").textContent = C.toFixed(3); cell("h").textContent = H.toFixed(1); }
    for (const input of row.querySelectorAll("[data-nudge]")) {
      if (input !== document.activeElement) input.value = input.dataset.nudge === "chroma" ? C.toFixed(3) : H.toFixed(1);
    }
    cell("hex").textContent = s.hex;
    cell("white").textContent = `${contrast(rgbOf(s), WHITE).toFixed(2)}:1`;
    cell("black").textContent = `${contrast(rgbOf(s), BLACK).toFixed(2)}:1`;
    cell("note").textContent = [s.nudged && "Nudged", s.clipped && "At the gamut’s edge"].filter(Boolean).join(", ");
    const actions = cell("actions");
    if (actions && actions.dataset.nudged !== String(s.nudged)) {
      actions.dataset.nudged = String(s.nudged);
      actions.innerHTML = s.nudged ? `<button type="button" class="ds-button" data-reset-step="${row.dataset.step}" aria-label="Reset step ${row.dataset.step}">Reset</button>` : "";
    }
  }
}

// ---------------------------------------------------------------- one refresh for every edit

let checksTimer = 0;
function refresh() {
  if (!state.palette) return;
  refreshLists();
  refreshDetail();
  updateQuick();
  updatePreview();
  updateHistory();
  clearTimeout(checksTimer);
  checksTimer = setTimeout(announceChecks, TEST ? 0 : 600);
}

function problemCount() {
  const { shape, distance, contrast: found } = state.checks;
  return shape.length + new Set([...distance, ...found].map((p) => p.message)).size;
}

function announceChecks() {
  const n = problemCount();
  if (n === state.announcedCount) return;
  const first = state.announcedCount === null;
  state.announcedCount = n;
  if (n) announce(`${plural(n, "check fails", "checks fail")}. They’re listed under Checks, at the end of the page.`, { tone: "warning" });
  else if (!first) announce("Every check passes", { tone: "success" });
}

// ---------------------------------------------------------------- editing

function onInput(event) {
  const control = event.target;
  if (control.matches(".ds-range[data-path]")) {
    setPath(state.config, control.dataset.path, Number(control.value));
    control.nextElementSibling.textContent = RANGES[control.dataset.kind].format(Number(control.value));
    recompute();
    refresh();
  }
}

function onChange(event) {
  const control = event.target;
  if (control.matches(".ds-range[data-path]")) return commit();
  if (control.matches("[data-path][data-number]")) {
    const value = Number(control.value.replace(",", ".").trim());
    if (control.value.trim() === "" || !Number.isFinite(value)) {
      announce("Enter a number, such as 0.75", { tone: "warning" });
      control.value = getPath(state.config, control.dataset.path);
      return;
    }
    setPath(state.config, control.dataset.path, value);
    recompute();
    commit();
    refresh();
    return;
  }
  if (control.matches("[data-nudge]")) return nudge(control);
  if (control.id === "own-neutral-hue") {
    const base = `accents.${state.route.name}`;
    setPath(state.config, `${base}.neutral.hue`, control.checked ? Number($("#neutral-hue").value) : undefined);
    if (state.config.accents[state.route.name].neutral && !Object.keys(state.config.accents[state.route.name].neutral).length) delete state.config.accents[state.route.name].neutral;
    $("#neutral-hue").disabled = !control.checked;
    recompute();
    commit();
    refresh();
    return;
  }
  if (control.id === "accent-name") rename(control);
}

/** A step's chroma or hue set by hand. The value the formula gives removes the nudge again. */
function nudge(input) {
  const kind = input.dataset.nudge, step = input.dataset.step;
  const ramp = getPath(state.config, input.dataset.ramp);
  const max = kind === "chroma" ? 0.4 : 360;
  const value = Number(input.value.replace(",", ".").trim());
  if (input.value.trim() === "" || !Number.isFinite(value) || value < 0 || value > max) {
    announce(`${cap(kind)} must be a number from 0 to ${max}`, { tone: "warning" });
    refreshDetail();
    return;
  }
  const others = structuredClone(ramp.steps ?? {});
  if (others[step]) delete others[step][kind];
  const formula = chromaticRamp(state.config, { ...ramp, steps: others })[step].components;
  const same = kind === "chroma" ? Math.abs(formula[1] - value) < 0.0005 : Math.abs(formula[2] - value) < 0.05;
  ramp.steps = others;
  if (!same) (ramp.steps[step] ??= {})[kind] = value;
  for (const [s, n] of Object.entries(ramp.steps)) if (!Object.keys(n).length) delete ramp.steps[s];
  if (!Object.keys(ramp.steps).length) delete ramp.steps;
  recompute();
  commit();
  refresh();
}

function resetStep(button) {
  const row = button.closest("tr");
  const input = row.querySelector("[data-nudge]");
  const ramp = getPath(state.config, input.dataset.ramp);
  delete ramp.steps?.[row.dataset.step];
  if (ramp.steps && !Object.keys(ramp.steps).length) delete ramp.steps;
  recompute();
  commit();
  refresh();
  input.focus(); // the button is gone, so the focus goes to the row's first field
  announce(`Step ${row.dataset.step} follows the formula again`, { tone: "success" });
}

function fieldError(input, message) {
  const error = document.getElementById(`${input.id}-error`);
  error.hidden = !message;
  error.querySelector("span").textContent = message ?? "";
  if (message) input.setAttribute("aria-invalid", "true");
  else input.removeAttribute("aria-invalid");
}

function nameProblem(name, current = null) {
  if (!ACCENT_NAME.test(name)) return "Use lowercase letters, digits and dashes, starting with a letter";
  if (name !== current && state.config.accents[name]) return `There is already an accent called ${name}`;
  return null;
}

function rename(input) {
  const from = state.route.name, to = input.value.trim();
  if (to === from) return fieldError(input, null);
  const problem = nameProblem(to, from);
  fieldError(input, problem);
  if (problem) return;
  state.config.accents = Object.fromEntries(Object.entries(state.config.accents).map(([k, v]) => [k === from ? to : k, v]));
  state.route = { kind: "accent", name: to };
  for (const el of $$("[data-path], [data-ramp]", $("#detail-body"))) {
    for (const attr of ["path", "ramp"]) if (el.dataset[attr]?.startsWith(`accents.${from}`)) el.dataset[attr] = `accents.${to}${el.dataset[attr].slice(`accents.${from}`.length)}`;
  }
  history.replaceState(null, "", `#palette/accent/${to}`);
  $("#detail-title").textContent = cap(to);
  recompute();
  commit();
  renderLists();
  refresh();
  announce(`Renamed the accent ${from} to ${to}`, { tone: "success" });
}

function suggest() {
  const accent = state.config.accents[state.route.name];
  const next = suggestComplement(state.config, accent.hue, themes, { peak: accent.complement.peak });
  if (!next) return announce("No hue keeps clear of the status colours and this accent", { tone: "warning" });
  accent.complement = { ...accent.complement, ...next, steps: undefined };
  delete accent.complement.steps;
  recompute();
  commit();
  refresh();
  announce(`The complement is at ${next.hue}°. ${formatShortcut("Mod+Z")} undoes it.`, { tone: "success" });
}

/** A new accent's drift: warm hues turn yellow in their tints and red in their shades. */
const accentDrift = (hue) => (hue >= 20 && hue < 100 ? [24, -10] : defaultDrift(hue));

function addAccent(event) {
  const name = $("#new-name"), hue = $("#new-hue");
  const nameError = nameProblem(name.value.trim());
  const h = Number(hue.value.replace(",", ".").trim());
  const hueError = hue.value.trim() === "" || !Number.isFinite(h) || h < 0 || h > 360 ? "Enter a hue from 0 to 360" : null;
  fieldError(name, nameError);
  fieldError(hue, hueError);
  if (nameError || hueError) {
    event.preventDefault();
    (nameError ? name : hue).focus();
    return;
  }
  const n = name.value.trim();
  state.config.accents[n] = {
    hue: h, peak: 0.17, drift: accentDrift(h),
    complement: suggestComplement(state.config, h, themes) ?? { hue: (h + 180) % 360, peak: 0.2, drift: defaultDrift((h + 180) % 360) },
  };
  recompute();
  commit();
  name.value = "";
  location.hash = `#palette/accent/${n}`;
  announce(`Added the accent ${n}. ${formatShortcut("Mod+Z")} removes it again.`, { tone: "success" });
}

function removeAccent() {
  const name = state.route.name;
  delete state.config.accents[name];
  recompute();
  commit();
  location.hash = `#palette/accent/${DEFAULT_ACCENT}`;
  announce(`Removed the accent ${name}. ${formatShortcut("Mod+Z")} brings it back.`, { tone: "success" });
}

// ---------------------------------------------------------------- saving

async function save(force = false) {
  const button = $("#save");
  // A number typed and not yet left counts: Mod+S from a text box saves what it shows.
  const typing = document.activeElement;
  if (typing?.matches?.("input[data-path][data-number], input[data-nudge], #accent-name")) typing.dispatchEvent(new Event("change", { bubbles: true }));
  if (!state.writable) {
    announce("This page can’t save. Start the editor with node scripts/palette-editor.mjs", { tone: "warning" });
    return;
  }
  const shape = validateConfig(state.config);
  if (shape.length) return announce(`The palette can’t be saved yet: ${shape[0]}`, { level: "alert" });
  if (button.getAttribute("aria-busy") === "true") return;
  button.setAttribute("aria-busy", "true");
  try {
    const response = await fetch(API, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ config: state.config, baseMtime: state.mtime, force }) });
    const answer = await response.json();
    if (response.status === 409) return conflict(answer);
    if (!response.ok) return announce(`The palette wasn’t saved: ${(answer.errors ?? [response.statusText]).join(" ")}`, { level: "alert" });
    // The save's result is the news now: the checks' own count, due a moment after the last edit, would
    // replace it in the status line.
    clearTimeout(checksTimer);
    state.announcedCount = problemCount();
    state.saved = json();
    state.mtime = answer.mtime;
    state.build = answer.build;
    state.draft = null;
    keepDraft();
    updateHistory();
    renderFileNote();
    if (answer.build.ok) announce("Saved. The tokens are rebuilt and every check passes.", { tone: "success" });
    else announce(`Saved, but the build found ${plural(answer.build.errors.length, "problem", "problems")}, so dist/ is unchanged`, { level: "alert" });
  } catch {
    announce("The editor’s server can’t be reached. Your changes are kept on this device.", { level: "alert" });
  } finally {
    button.removeAttribute("aria-busy");
  }
}

function conflict(answer) {
  const dialog = $("#conflict-dialog");
  dialog.addEventListener("close", () => {
    if (dialog.returnValue === "overwrite") save(true);
    else if (dialog.returnValue === "load") {
      // Loading the file's version is an edit like any other, so undo brings the user's version back (P2).
      state.config = answer.config;
      state.saved = JSON.stringify(answer.config);
      state.mtime = answer.mtime;
      commit();
      restore(state.committed);
      announce(`Loaded the file’s version. ${formatShortcut("Mod+Z")} brings yours back.`, { tone: "success" });
    }
  }, { once: true });
  dialog.showModal();
}

function renderFileNote() {
  const holder = $("#file-note");
  const note = (tone, iconName, html) => `<div class="ds-note" data-tone="${tone}">${icon(iconName)}<div class="ds-note__body">${html}</div></div>`;
  if (state.build && !state.build.ok) {
    const errors = state.build.errors.slice(0, 3);
    holder.innerHTML = note("danger", "alert-circle", `<p>The last save’s build found ${plural(state.build.errors.length, "problem", "problems")}, so the stylesheets in dist/ weren’t rebuilt. The palette file has your changes. Fix the problems and save again.</p>
      <ul>${errors.map((e) => `<li>${esc(e)}</li>`).join("")}${state.build.errors.length > errors.length ? `<li>And ${state.build.errors.length - errors.length} more</li>` : ""}</ul>`);
  } else if (state.draft) {
    holder.innerHTML = note("info", "info-circle", `<p>Changes from your last visit weren’t saved. They are kept on this device.</p>
      <p class="pe-row"><button type="button" class="ds-button" id="restore-draft">Restore them</button><button type="button" class="ds-button" id="discard-draft">Discard them</button></p>`);
  } else if (!state.writable) {
    holder.innerHTML = note("info", "info-circle", `<p id="read-only">This page can only read the palette. To save, start the editor with <code>node scripts/palette-editor.mjs</code>.</p>`);
  } else holder.innerHTML = "";
  const saveButton = $("#save");
  if (state.writable) { saveButton.removeAttribute("aria-disabled"); saveButton.removeAttribute("aria-describedby"); }
  else { saveButton.setAttribute("aria-disabled", "true"); if ($("#read-only")) saveButton.setAttribute("aria-describedby", "read-only"); }
}

// ---------------------------------------------------------------- preview

const SCREENS = {
  components: (t, d) => `preview.html?theme=${t}&density=${d}`,
  page: (t, d) => `../docs/examples/page.html?view=overview&theme=${t}&density=${d}`,
  tool: (t, d) => `../docs/examples/tools.html?theme=${t}&density=${d}`,
  layout: (t, d) => `../docs/examples/layout.html?section=songs&song=3&shell=tool&theme=${t}&density=${d}`,
};

function renderAccentChoice() {
  const select = $("#preview-accent");
  const current = select.value || (state.route.kind === "accent" ? state.route.name : DEFAULT_ACCENT);
  select.innerHTML = Object.keys(state.config.accents).map((a) => `<option value="${esc(a)}"${a === current ? " selected" : ""}>${esc(cap(a))}</option>`).join("");
  if (!state.config.accents[select.value]) select.value = DEFAULT_ACCENT;
}

function renderFrames() {
  const screen = $("#preview-screen").value, theme = $("#preview-theme").value, density = $("#preview-density").value;
  const frames = $("#frames");
  const themesShown = theme === "both" ? ["light", "dark"] : [theme];
  frames.classList.toggle("pe-frames--pair", themesShown.length === 2);
  frames.innerHTML = themesShown.map((t) => `<div class="pe-frame">
    <p class="ds-caption" id="frame-${t}">${cap(t)} theme</p>
    <iframe src="${SCREENS[screen](t, density)}" title="${cap(screen === "components" ? "the components" : $("#preview-screen").selectedOptions[0].text.toLowerCase())} in the ${t} theme" data-theme="${t}"></iframe>
  </div>`).join("");
  for (const frame of $$("iframe", frames)) frame.addEventListener("load", () => inject(frame));
}

function inject(frame, accent = $("#preview-accent").value) {
  const doc = frame.contentDocument;
  if (!doc?.head || !state.palette?.accents[accent]) return;
  const style = doc.getElementById("palette-preview") ?? Object.assign(doc.createElement("style"), { id: "palette-preview" });
  style.textContent = `:root {\n${paletteCss(state.palette, accent)}\n}`;
  doc.head.append(style); // last, so it wins over the stylesheets
}

// ---------------------------------------------------------------- quick preview

/** The accent the quick preview shows: the one being edited, else the one chosen for the preview. */
function quickAccent() {
  if (state.route.kind === "accent" && state.config.accents[state.route.name]) return state.route.name;
  const chosen = $("#preview-accent").value;
  return state.config.accents[chosen] ? chosen : DEFAULT_ACCENT;
}

const quickShown = () => !$("#quick").hidden && $("#quick").offsetParent !== null;

function updateQuick() {
  const frame = $("#quick-frame");
  if (!quickShown() || !state.palette) return;
  const accent = quickAccent();
  inject(frame, accent);
  $("#quick-accent").textContent = `${cap(accent)} accent`;
  frame.title = `Quick preview of the ${accent} accent in the light and dark themes`;
}

const fitted = new WeakSet();
/** The frame is as tall as its page, which changes with the pane's width and as the fonts arrive. */
function fitQuick() {
  const frame = $("#quick-frame");
  const doc = frame.contentDocument;
  if (!doc?.body || doc.URL === "about:blank" || fitted.has(doc)) return;
  fitted.add(doc);
  const fit = () => { frame.style.blockSize = `${Math.ceil(doc.documentElement.scrollHeight)}px`; };
  new frame.contentWindow.ResizeObserver(fit).observe(doc.body);
  fit();
}

let previewFrame = 0;
function updatePreview() {
  if ($("#preview-view").hidden) return;
  cancelAnimationFrame(previewFrame);
  previewFrame = requestAnimationFrame(() => { for (const frame of $$("#frames iframe")) inject(frame); });
}

// ---------------------------------------------------------------- routes

function route({ focus = false } = {}) {
  const [view = "palette", kind, ...rest] = location.hash.slice(1).split("/");
  const name = rest.join("/");
  const preview = view === "preview";
  $("#palette-view").hidden = preview;
  $("#preview-view").hidden = !preview;
  for (const item of $$(".ds-nav__item")) {
    if (item.dataset.view === (preview ? "preview" : "palette")) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  if (preview) {
    renderAccentChoice();
    if (!$("#frames iframe")) renderFrames();
    else updatePreview();
    return;
  }
  if (kind === "list") { $("#palette-view").dataset.dsView = "list"; return; }
  let next = state.route;
  if (kind === "accent" && state.config.accents[name]) next = { kind, name };
  else if (kind === "status" && state.config.status[name]) next = { kind, name };
  else if (kind === "advanced") next = { kind };
  if (next.kind === "accent" && !state.config.accents[next.name]) next = { kind: "accent", name: DEFAULT_ACCENT };
  state.route = next;
  $("#palette-view").dataset.dsView = "detail";
  renderLists();
  renderDetail();
  if (focus) { $("#detail-title").tabIndex = -1; $("#detail-title").focus({ preventScroll: true }); }
}

// ---------------------------------------------------------------- start

function wire() {
  // Focus has left the controls, so the checks may take their own height again.
  $("#detail-body").addEventListener("focusout", (event) => {
    const box = $("#detail-body [data-problems]");
    if (box && !$("#detail-body").contains(event.relatedTarget)) box.style.minBlockSize = "";
  });
  document.addEventListener("input", onInput);
  document.addEventListener("change", onChange);
  $("#undo").addEventListener("click", undo);
  $("#redo").addEventListener("click", redo);
  $("#save").addEventListener("click", () => save());
  $("#add-accent-form").addEventListener("submit", addAccent);
  $("#add-accent-dialog").addEventListener("close", () => { fieldError($("#new-name"), null); fieldError($("#new-hue"), null); });
  document.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.matches("[data-reset-step]")) resetStep(target);
    else if (target.id === "suggest") suggest();
    else if (target.id === "remove-accent") removeAccent();
    else if (target.id === "restore-draft") {
      state.config = state.draft.config;
      state.draft = null;
      commit();
      restore(state.committed);
      renderFileNote();
      announce(`Restored your unsaved changes. ${formatShortcut("Mod+Z")} undoes it.`, { tone: "success" });
    } else if (target.id === "discard-draft") {
      state.draft = null;
      keepDraft();
      renderFileNote();
      announce("Discarded the changes from your last visit", { tone: "success" });
    }
  });
  addEventListener("hashchange", () => route({ focus: true }));
  for (const id of ["preview-screen", "preview-theme", "preview-density"]) $(`#${id}`).addEventListener("change", renderFrames);
  $("#preview-accent").addEventListener("change", () => { updatePreview(); updateQuick(); });
  $("#quick-frame").addEventListener("load", () => { fitQuick(); updateQuick(); });
  $("#quick").addEventListener("ds:pane-toggle", updateQuick);
  matchMedia("(min-width: 75em)").addEventListener("change", updateQuick); // the pane comes back with the room for it
  addEventListener("beforeunload", (event) => { if (dirty()) event.preventDefault(); });
}

async function start() {
  [themes.light, themes.dark, contrastConfig] = await Promise.all(["../tokens/theme/light.tokens.json", "../tokens/theme/dark.tokens.json", "../tokens/contrast.json"].map(getJson));
  let file;
  try {
    file = await getJson(API);
    state.writable = true;
  } catch {
    file = { config: await getJson("../tokens/palette.config.json"), mtime: null };
  }
  state.config = file.config;
  state.saved = state.committed = JSON.stringify(file.config);
  state.mtime = file.mtime;
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
    if (draft && JSON.stringify(draft.config) !== state.saved) state.draft = draft;
    else localStorage.removeItem(DRAFT_KEY);
  } catch {}
  wire();
  recompute();
  renderFileNote();
  route();
  if ($("#quick-frame").contentDocument?.readyState === "complete") { fitQuick(); updateQuick(); } // loaded before the listener was there
  announceChecks();
}

start().then(() => { if (TEST) runTests(); }).catch((error) => {
  announce(`The palette couldn’t be loaded: ${error.message}`, { level: "alert" });
  if (TEST) $("#json").textContent = JSON.stringify({ error: String(error.stack || error) });
});

// ---------------------------------------------------------------- self-test

async function runTests() {
  const { audit, report: auditReport, restraint, offGrid, describe: describeGrid } = await import("../audit/audit.js");
  const results = [];
  const report = () => { $("#json").textContent = JSON.stringify({ where: `${innerWidth} px`, passed: results.filter((r) => r.pass).length, failed: results.filter((r) => !r.pass).length, results }); };
  const check = (name, pass, detail = "") => { results.push({ name, pass: Boolean(pass), detail: String(detail) }); report(); };
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  const go = async (hash) => { location.hash = hash; await wait(50); };
  const set = (el, value, events = ["input", "change"]) => { el.value = value; for (const e of events) el.dispatchEvent(new Event(e, { bubbles: true })); };
  const baseline = problemCount(); // the file may already fail checks: edits are measured against it
  const swatch = (holder) => getComputedStyle($(".pe-swatch", holder)).getPropertyValue("--swatch").trim();
  try {
    await document.fonts.ready;
    const original = state.saved;
    check("every accent and status colour of the file is listed", $$("#accent-list li").length === Object.keys(state.config.accents).length && $$("#status-list li").length === 5);
    check("without the editor's server the page only reads, and says how to save", !state.writable && $("#save").getAttribute("aria-disabled") === "true" && $("#read-only"));

    await go(`#palette/accent/${DEFAULT_ACCENT}`);
    const hue = $("#accent-hue");
    check("the detail shows the accent's own values", $("#detail-title").textContent === "Azure" && Number(hue.value) === state.config.accents.azure.hue);
    {
      // The sliders take one column, or two from the pane's medium width: the count follows the
      // breakpoint, not the room the margins leave.
      const pane = $("#detail"), cs = getComputedStyle(pane);
      const width = pane.clientWidth - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd);
      const want = width >= 37.5 * parseFloat(cs.fontSize) ? 2 : 1;
      const counts = $$("#detail .pe-fields").map((f) => getComputedStyle(f).gridTemplateColumns.split(" ").length);
      check("the sliders take one column, or two from the pane's medium width", counts.length && counts.every((n) => n === want), `${Math.round(width)} px wide: ${counts.join(", ")} columns`);
    }
    const before = swatch($('[data-strip="accent"]'));
    const hueTop = hue.getBoundingClientRect().top;
    set(hue, 200);
    check("the slider stays where it is when its edit marks the palette unsaved (P6.11)", hue.getBoundingClientRect().top === hueTop, `${hueTop} then ${hue.getBoundingClientRect().top}`);
    check("moving the hue redraws the ramp at once", swatch($('[data-strip="accent"]')) !== before, swatch($('[data-strip="accent"]')));
    const quick = $("#quick-frame");
    const roomForQuick = matchMedia("(min-width: 75em)").matches;
    const quickToken = (step = "600", ramp = "accent") => getComputedStyle(quick.contentDocument.documentElement).getPropertyValue(`--ds-palette-${ramp}-${step}`).trim().toLowerCase();
    if (roomForQuick) {
      for (let i = 0; i < 50 && !quick.contentDocument?.getElementById("palette-preview"); i++) await wait(100);
      check("the quick preview follows the edit at once", quickToken() === state.palette.accents.azure.accent["600"].hex, quickToken());
      check("its frame is as tall as its page, so the pane scrolls and the frame doesn't", Math.abs(quick.getBoundingClientRect().height - quick.contentDocument.documentElement.scrollHeight) <= 2, `${quick.getBoundingClientRect().height} and ${quick.contentDocument.documentElement.scrollHeight}`);
    } else {
      check("without room for three panes the quick preview is left out, with its toggle", $("#quick").offsetParent === null && $("[data-ds-pane-toggle]").offsetParent === null);
    }
    check("and marks the palette unsaved, with undo ready", !$("#dirty").hidden && !$("#undo").disabled);
    $("#undo").click();
    check("undo puts the hue back", Number($("#accent-hue").value) === 243 && state.committed === original && $("#dirty").hidden);
    $("#redo").click();
    check("redo moves it again", Number($("#accent-hue").value) === 200);
    $("#undo").click();

    {
      // Neutrals with no tint fail checks. The checks are listed after the controls, so the slider that
      // made them fail doesn't move, and the list keeps its height while the slider has focus (P6.11).
      const strength = $("#neutral-strength");
      strength.focus();
      const top = strength.getBoundingClientRect().top, listed = () => $("#detail-body [data-problems]").getBoundingClientRect().height;
      const passing = listed();
      set(strength, 0, ["input"]);
      check("a slider that makes checks fail stays where it is, and the checks list where (P6.11)", problemsFor(state.route).length > 0 && strength.getBoundingClientRect().top === top && $("[data-problems] .ds-note"), `${problemsFor(state.route).length} problems, ${top} then ${strength.getBoundingClientRect().top}`);
      const failing = listed();
      {
        const failure = problemsFor(state.route).find((p) => p.colors?.text), sample = $("[data-problems] .pe-clash--text");
        check("a failed contrast check shows its text on its background", failure && sample && sample.style.getPropertyValue("--swatch") === rgb8ToHex(failure.colors.bg) && sample.style.getPropertyValue("--swatch-ink") === rgb8ToHex(failure.colors.text), failure?.message);
      }
      set(strength, 1, ["input", "change"]);
      check("putting it back leaves the list its height while the slider has focus", problemsFor(state.route).length === 0 && listed() === failing && failing > passing, `${passing}, ${failing}, ${listed()}`);
      strength.blur();
      check("and gives the room back when focus leaves", listed() === passing, `${passing} then ${listed()}`);
      $("#undo").click();
    }

    {
      // An accent on warning's hue fails the distance check. Each failure shows the two colours it is about.
      set($("#accent-hue"), state.config.status.warning.hue);
      const failure = state.checks.distance.find((p) => p.accent === "azure" && p.ramp === "accent");
      const chips = $$("[data-problems] .pe-problem .pe-chip").slice(0, 2).map((c) => c.style.getPropertyValue("--swatch"));
      check("a failed distance check shows the two colours side by side", failure && chips.length === 2 && chips[0] === rgb8ToHex(failure.colors.a) && chips[1] === rgb8ToHex(failure.colors.b), chips.join(", "));
      $("#undo").click();
    }

    const chroma = $('table[data-source="accent"] tr[data-step="600"] [data-nudge="chroma"]');
    set(chroma, "0.05", ["change"]);
    check("a step's chroma can be nudged by hand", state.config.accents.azure.steps?.["600"]?.chroma === 0.05 && $('table[data-source="accent"] tr[data-step="600"] [data-reset-step]'));
    $('table[data-source="accent"] tr[data-step="600"] [data-reset-step]').click();
    check("and reset to the formula", state.config.accents.azure.steps === undefined);

    $("#add-accent").click();
    await wait(50);
    set($("#new-name"), "Cyan blue", []);
    $("#add-accent-form").requestSubmit();
    check("a name that can't name a stylesheet is refused at its field", $("#add-accent-dialog").open && !$("#new-name-error").hidden);
    set($("#new-name"), "cyan", []);
    set($("#new-hue"), "200", []);
    $("#add-accent-form").requestSubmit();
    await wait(50);
    const added = state.config.accents.cyan;
    check("an accent is added with a complement far enough from danger and warning", added && added.complement.hue === suggestComplement(state.config, 200, themes).hue && !state.checks.distance.some((p) => p.accent === "cyan" && p.ramp === "complement"), added && JSON.stringify(added.complement));
    check("and opens for editing", $("#detail-title").textContent === "Cyan" && $('#accent-list [aria-current="true"]')?.dataset.route === "accent/cyan");
    if (roomForQuick) check("the quick preview shows the accent being edited", quickToken("500", "complement") === state.palette.accents.cyan.complement["500"].hex && $("#quick-accent").textContent === "Cyan accent", $("#quick-accent").textContent);
    $("#remove-accent").click();
    await wait(50);
    check("removing an accent can be undone", !state.config.accents.cyan && !$("#undo").disabled);

    if (roomForQuick) {
      const toggle = $("[data-ds-pane-toggle]");
      toggle.click();
      await wait(50);
      check("the quick preview can be put away", $("#quick").hidden && toggle.getAttribute("aria-expanded") === "false");
      toggle.click();
      await wait(50);
      check("and brought back, showing the palette as it is now", !$("#quick").hidden && toggle.getAttribute("aria-expanded") === "true" && quickToken("500", "complement") === state.palette.accents.azure.complement["500"].hex);
    }

    await go("#palette/advanced");
    const step = $('[data-path="lightness.chromatic.300"]');
    set(step, "0.6", ["change"]);
    await wait(10);
    check("a darker step 300 fails the checks, and the list says where", (state.checks.shape.length > 0 || problemCount() > baseline) && /problem/.test($("#advanced-meta").textContent) && $("[data-problems] .ds-note"), problemCount());
    $("#undo").click();
    check("undo brings the checks back to where they were", problemCount() === baseline, `${problemCount()}, was ${baseline}`);

    await go("#preview");
    const frame = $("#frames iframe");
    if (frame.contentDocument?.readyState !== "complete" || !frame.contentDocument.getElementById("palette-preview")) {
      await new Promise((done) => { frame.addEventListener("load", done, { once: true }); setTimeout(done, 5000); });
    }
    await wait(50);
    const frameToken = (f) => getComputedStyle(f.contentDocument.documentElement).getPropertyValue("--ds-palette-accent-600").trim().toLowerCase();
    check("the preview shows light and dark side by side or one under the other", $$("#frames iframe").length === 2);
    check("the preview takes the edited palette", frameToken(frame) === state.palette.accents.azure.accent["600"].hex, frameToken(frame));
    await go(`#palette/accent/${DEFAULT_ACCENT}`);
    set($("#accent-hue"), 300);
    await go("#preview");
    await wait(50);
    check("and follows an edit without a reload", frameToken(frame) === state.palette.accents.azure.accent["600"].hex && frameToken(frame) !== generatePalette(JSON.parse(original)).accents.azure.accent["600"].hex, frameToken(frame));
    const previewAudit = audit();
    check("the audit finds nothing on the preview view", previewAudit.ok, auditReport(previewAudit, 4));
    await go(`#palette/accent/${DEFAULT_ACCENT}`);
    $("#undo").click();

    for (const panel of $$("#detail-body details")) panel.open = true;
    await wait(400); // the chevrons turn as their panels open
    const found = restraint();
    check("no box sits inside another box", found.nested.length === 0, found.nested.slice(0, 3).join(", "));
    check("no row of identical boxes", found.rows.length === 0, found.rows.join(", "));
    check("no line on one edge of a rounded shape", found.fingernails.length === 0, found.fingernails.slice(0, 4).join(", "));
    const offPixel = offGrid();
    check("every box sits on whole pixels down the page (P13.1)", offPixel.length === 0, `${offPixel.length}: ${describeGrid(offPixel)}`);
    const audited = audit();
    check("the audit finds nothing on the palette view", audited.ok, auditReport(audited, 4));
    check("the test leaves the palette as the file has it", state.committed === original && !dirty());
  } catch (error) {
    check("the self-test ran to the end", false, error.stack || error);
  }
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
  results.push({ name: "all tests ran", pass: true, detail: "" });
  report();
}
