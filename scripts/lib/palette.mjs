// The palette's ramps, computed from tokens/palette.config.json. Pure: no file access, so the token
// generator (scripts/gen-palette.mjs) and the palette editor (palette-editor/) compute the same colours.
//
//   generatePalette(cfg) → {
//     accents: { <name>: { accent: Ramp, complement: Ramp, neutral: Ramp } },
//     status:  { danger: Ramp, warning: Ramp, success: Ramp, info: Ramp, highlight: Ramp },
//   }
//   Ramp = { <step>: { components: [L, C, H], hex, clipped, nudged } }
//
// Ramps are built in OKLCH (P8.13): each step has a fixed lightness, so the same step has about the same
// contrast in every hue. `clipped` says the gamut cut the chroma the curve asked for, and `nudged` that the
// config overrides the step's chroma or hue (`steps: { "700": { "chroma": 0.11, "hue": 250 } }`).

import { maxChroma, oklchToRgb8, rgb8ToHex, roundOklch } from "./color.mjs";

function colorStep(cfg, L, C, H, nudged = false) {
  const cap = maxChroma(L, H) * cfg.gamutHeadroom;
  const components = roundOklch([L, Math.min(C, cap), H]);
  return { components, hex: rgb8ToHex(oklchToRgb8(...components)), clipped: C > cap + 1e-4, nudged };
}

// A ramp's hue turns a little with lightness, as a pigment's does: `drift: [light, dark]` is the turn in
// degrees at the lightest and the darkest step, growing in a straight line from step 500, which keeps the
// ramp's own hue. Warm ramps turn yellow as they lighten and red as they darken, so their dark steps don't
// go olive. Blue ramps turn toward cyan as they lighten, so their tints don't go lavender.
export function hueAt(cfg, hue, [light, dark] = [0, 0], L) {
  const ls = Object.values(cfg.lightness.chromatic);
  const mid = cfg.lightness.chromatic["500"], top = Math.max(...ls), bottom = Math.min(...ls);
  const turn = L >= mid ? light * (L - mid) / (top - mid) : dark * (mid - L) / (mid - bottom);
  return (hue + turn + 360) % 360;
}

/** One chromatic ramp: an accent, a complement or a status colour. */
export function chromaticRamp(cfg, { hue, peak, drift, chromaCurve = {}, steps = {} }) {
  const curve = { ...cfg.chromaCurve, ...chromaCurve };
  const ramp = {};
  for (const [step, L] of Object.entries(cfg.lightness.chromatic)) {
    const nudge = steps[step] ?? {};
    const C = nudge.chroma ?? peak * curve[step];
    const H = nudge.hue ?? hueAt(cfg, hue, drift, L);
    ramp[step] = colorStep(cfg, L, C, H, nudge.chroma !== undefined || nudge.hue !== undefined);
  }
  return ramp;
}

// `strength` scales the tint. A warm hue needs less of it, or its mid greys turn brown (P13.5).
export function neutralRamp(cfg, hue, strength = 1) {
  const { min, max } = cfg.neutralChroma;
  const ramp = {};
  for (const [step, L] of Object.entries(cfg.lightness.neutral)) {
    // Tint is strongest mid-ramp and fades toward white and black.
    ramp[step] = colorStep(cfg, L, strength * (min + (max - min) * Math.sin(Math.PI * L)), hue);
  }
  return ramp;
}

/** The ramps of one accent: its own, its complement's and the neutrals tinted with it. */
export function accentRamps(cfg, accent) {
  const { hue, neutral = {}, complement } = accent;
  return {
    accent: chromaticRamp(cfg, accent),
    complement: chromaticRamp(cfg, complement),
    neutral: neutralRamp(cfg, neutral.hue ?? hue, neutral.strength),
  };
}

export function generatePalette(cfg) {
  return {
    accents: Object.fromEntries(Object.entries(cfg.accents).map(([name, a]) => [name, accentRamps(cfg, a)])),
    status: Object.fromEntries(Object.entries(cfg.status).map(([name, s]) => [name, chromaticRamp(cfg, s)])),
  };
}

/** The palette's custom properties for one accent, as dist/ names them: what a page needs to show an edit. */
export function paletteCss(palette, accentName) {
  const lines = [];
  for (const [ramp, steps] of Object.entries({ ...palette.accents[accentName], ...palette.status })) {
    for (const [step, { hex }] of Object.entries(steps)) lines.push(`--ds-palette-${ramp}-${step}: ${hex};`);
  }
  return lines.join("\n");
}

// ---------------------------------------------------------------- shape

export const STATUS_NAMES = ["danger", "warning", "success", "info", "highlight"];
export const DEFAULT_ACCENT = "azure"; // scripts/build-tokens.mjs builds it into dist/tokens.css
export const ACCENT_NAME = /^[a-z][a-z0-9-]*$/;

/**
 * What is wrong with a config's shape, as sentences: [] when it can be generated. The steps themselves stay as
 * they are (the themes name them), and lightness falls from step to step. The colours are judged by the checks.
 */
export function validateConfig(cfg) {
  const errors = [];
  const num = (v, lo, hi, what) => {
    if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi) errors.push(`${what} must be a number from ${lo} to ${hi}.`);
  };
  const isObject = (v) => v && typeof v === "object" && !Array.isArray(v);
  if (!isObject(cfg)) return ["The palette must be a JSON object."];
  const chromatic = cfg.lightness?.chromatic, neutral = cfg.lightness?.neutral;
  if (!isObject(chromatic) || !isObject(neutral)) return ["lightness.chromatic and lightness.neutral are missing."];
  const steps = Object.keys(chromatic);
  for (const [group, ls] of [["chromatic", chromatic], ["neutral", neutral]]) {
    const values = Object.values(ls);
    values.forEach((v, i) => num(v, 0, 1, `lightness.${group}.${Object.keys(ls)[i]}`));
    if (values.some((v, i) => i > 0 && v >= values[i - 1])) errors.push(`lightness.${group} must fall from each step to the next.`);
  }
  if (!("500" in chromatic)) errors.push("lightness.chromatic needs step 500, which keeps each ramp's own hue.");
  if (!isObject(cfg.chromaCurve) || steps.some((s) => !(s in cfg.chromaCurve))) errors.push("chromaCurve needs a value for every chromatic step.");
  else for (const s of steps) num(cfg.chromaCurve[s], 0, 1.5, `chromaCurve.${s}`);
  num(cfg.neutralChroma?.min, 0, 0.1, "neutralChroma.min");
  num(cfg.neutralChroma?.max, 0, 0.1, "neutralChroma.max");
  if (cfg.neutralChroma?.min > cfg.neutralChroma?.max) errors.push("neutralChroma.min must not be above neutralChroma.max.");
  num(cfg.gamutHeadroom, 0.5, 1, "gamutHeadroom");

  const ramp = (r, what) => {
    if (!isObject(r)) return errors.push(`${what} is missing.`);
    num(r.hue, 0, 360, `${what}.hue`);
    num(r.peak, 0, 0.4, `${what}.peak`);
    if (r.drift !== undefined) {
      if (!Array.isArray(r.drift) || r.drift.length !== 2) errors.push(`${what}.drift must be [light, dark].`);
      else r.drift.forEach((d, i) => num(d, -60, 60, `${what}.drift[${i}]`));
    }
    for (const [s, v] of Object.entries(r.chromaCurve ?? {})) {
      if (!steps.includes(s)) errors.push(`${what}.chromaCurve has a step ${s} that the palette doesn't have.`);
      else num(v, 0, 1.5, `${what}.chromaCurve.${s}`);
    }
    for (const [s, nudge] of Object.entries(r.steps ?? {})) {
      if (!steps.includes(s)) errors.push(`${what}.steps has a step ${s} that the palette doesn't have.`);
      else if (!isObject(nudge)) errors.push(`${what}.steps.${s} must hold chroma, hue or both.`);
      else {
        if (nudge.chroma !== undefined) num(nudge.chroma, 0, 0.4, `${what}.steps.${s}.chroma`);
        if (nudge.hue !== undefined) num(nudge.hue, 0, 360, `${what}.steps.${s}.hue`);
      }
    }
  };
  if (!isObject(cfg.accents) || !cfg.accents[DEFAULT_ACCENT]) errors.push(`accents must include "${DEFAULT_ACCENT}", the default accent.`);
  for (const [name, a] of Object.entries(cfg.accents ?? {})) {
    if (!ACCENT_NAME.test(name)) errors.push(`"${name}" can't name an accent: use lowercase letters, digits and dashes, starting with a letter.`);
    ramp(a, `accents.${name}`);
    ramp(a?.complement, `accents.${name}.complement`);
    if (a?.neutral !== undefined) {
      if (!isObject(a.neutral)) errors.push(`accents.${name}.neutral must be an object.`);
      else {
        if (a.neutral.hue !== undefined) num(a.neutral.hue, 0, 360, `accents.${name}.neutral.hue`);
        if (a.neutral.strength !== undefined) num(a.neutral.strength, 0, 2, `accents.${name}.neutral.strength`);
      }
    }
  }
  const status = Object.keys(cfg.status ?? {});
  if (status.length !== STATUS_NAMES.length || STATUS_NAMES.some((s) => !status.includes(s))) errors.push(`status must have exactly ${STATUS_NAMES.join(", ")}.`);
  for (const s of status) ramp(cfg.status[s], `status.${s}`);
  return errors;
}
