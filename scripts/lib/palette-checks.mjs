// Checks on the palette that the token build and the palette editor share. Pure: no file access.
//
//   distanceProblems(palette, themes)    each accent's and complement's marks against danger's and warning's,
//                                         in OKLab (P7.4). scripts/build-tokens.mjs runs it on the shipped
//                                         tokens, so this is the one definition of the rule.
//   contrastProblems(palette, accent, themes, contrastConfig)
//                                         the pairs of tokens/contrast.json for one accent, in each theme. The
//                                         editor uses it for feedback while the owner edits. The build checks
//                                         the same pairs on the full token set and stays the authority.
//   suggestComplement(cfg, accentHue, themes)
//                                         a partner hue far enough from danger and warning, as near the opposite
//                                         hue as that allows
//
// `palette` has the shape scripts/lib/palette.mjs returns: { accents: { name: { accent, complement, neutral } },
// status: { name: Ramp } }, where a step holds at least { components: [L, C, H] }.

import { oklchToRgb8, contrast, over, rgb8ToOklabL, deltaEOK } from "./color.mjs";
import { chromaticRamp } from "./palette.mjs";

// An accent marks what can be done and its complement what things are, so neither may be taken for a colour
// that warns of something unexpected or dangerous. Each mark of the accent and of the complement, as the
// themes map it to a palette step, keeps MIN_DISTANCE in OKLab (lightness, chroma and hue together) from each
// mark of a PROTECTED_RAMPS status, in both themes. Info, success and highlight warn of nothing, so they are not
// protected (owner decisions 2026-12-14).
export const MIN_DISTANCE = 0.06; // three times the 0.02 that CSS Color 4 treats as just noticeable
export const STATUS_RAMPS = ["danger", "warning", "success", "info", "highlight"];
export const PROTECTED_RAMPS = ["danger", "warning"];
export const MARKS = {
  accent: ["accent.fg", "accent.solid", "focus.ring", "selected.indicator"],
  complement: ["complement.fg", "complement.solid"],
};
export const STATUS_MARKS = ["fg", "solid", "border"];

export const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };

// The palette step a role points at in a theme: { ramp, step }, or null when it isn't one step of a ramp.
function paletteStep(flat, name, seen = []) {
  const v = flat[name];
  const target = typeof v === "string" && v.match(/^\{([^{}]+)\}$/)?.[1];
  if (!target || seen.includes(target)) return null;
  const m = target.match(/^palette\.([a-z0-9-]+)\.(\d+)$/);
  return m ? { ramp: m[1], step: m[2] } : paletteStep(flat, target, [...seen, name]);
}

// Every (mark, status mark) pair to compare, per theme: [{ theme, ramp, mark, step, status, statusMark, statusStep }].
function markPairs(themes, ramps = Object.keys(MARKS)) {
  const out = [];
  for (const [theme, file] of Object.entries(themes)) {
    const flat = flattenColors(file.color, ["color"], {});
    for (const ramp of ramps) {
      for (const mark of MARKS[ramp]) {
        const own = paletteStep(flat, `color.${mark}`);
        if (!own || own.ramp !== ramp) continue;
        for (const status of PROTECTED_RAMPS) {
          for (const statusMark of STATUS_MARKS) {
            const other = paletteStep(flat, `color.${status}.${statusMark}`);
            if (other?.ramp === status) out.push({ theme, ramp, mark, step: own.step, status, statusMark, statusStep: other.step });
          }
        }
      }
    }
  }
  return out;
}

const MARK_WORDS = { fg: "text", solid: "fill", border: "border", "focus.ring": "focus ring", "selected.indicator": "selection line" };
const describeMark = (mark) => MARK_WORDS[mark.replace(/^(accent|complement)\./, "")] ?? mark;

/**
 * Problems: [{ message, accent, ramp, step }], with the number of pairs compared and the nearest pair.
 * themes: { light: <theme/light.tokens.json>, dark: <theme/dark.tokens.json> }
 */
export function distanceProblems(palette, themes, { min = MIN_DISTANCE } = {}) {
  const problems = [];
  const pairs = markPairs(themes);
  let nearest = null;
  for (const [accent, ramps] of Object.entries(palette.accents)) {
    for (const p of pairs) {
      const own = ramps[p.ramp]?.[p.step], other = palette.status[p.status]?.[p.statusStep];
      if (!own || !other) continue;
      const d = deltaEOK(own.components, other.components);
      if (!nearest || d < nearest.d) nearest = { d, accent, ...p, words: `${accent}'s ${p.ramp} ${describeMark(p.mark)} against ${p.status}'s ${describeMark(p.statusMark)} in ${p.theme}` };
      if (d < min) {
        problems.push({ accent, ramp: p.ramp, step: p.step, theme: p.theme, status: p.status, distance: d,
          colors: { a: oklchToRgb8(...own.components), b: oklchToRgb8(...other.components) },
          message: `distance ${accent}: the ${p.ramp}'s ${describeMark(p.mark)} in ${p.theme} (step ${p.step}) is ΔE ${d.toFixed(3)} from ${p.status}'s ${describeMark(p.statusMark)} (step ${p.statusStep}), needs ${min} (P7.4)` });
      }
    }
  }
  return { problems, pairs: pairs.length * Object.keys(palette.accents).length, nearest };
}

// ---------------------------------------------------------------- contrast

const ALIAS = /^\{([^{}]+)\}$/;

/** Flatten a theme file's colour group into { "color.bg.canvas": value }. */
function flattenColors(node, path, out) {
  if (node && typeof node === "object" && "$value" in node) {
    out[path.join(".")] = node.$value;
    return out;
  }
  for (const [k, v] of Object.entries(node ?? {})) if (!k.startsWith("$")) flattenColors(v, [...path, k], out);
  return out;
}

function colorSet(palette, accent, theme) {
  const set = flattenColors(theme.color, ["color"], {});
  for (const [ramp, steps] of Object.entries({ ...palette.accents[accent], ...palette.status })) {
    for (const [step, { components }] of Object.entries(steps)) set[`palette.${ramp}.${step}`] = { colorSpace: "oklch", components };
  }
  return set;
}

function resolveColor(set, name, seen = []) {
  if (seen.includes(name)) throw new Error(`alias cycle: ${[...seen, name].join(" → ")}`);
  const v = set[name];
  if (v === undefined) throw new Error(`${name} is not defined`);
  if (typeof v === "string" && ALIAS.test(v)) return resolveColor(set, v.match(ALIAS)[1], [...seen, name]);
  const c = v.components.map((x) => (x === "none" ? 0 : x));
  const rgb = v.colorSpace === "srgb" ? c.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255)) : oklchToRgb8(...c);
  return { rgb, alpha: v.alpha ?? 1 };
}

/** A background written a+b means b composited over a, as in tokens/contrast.json. */
function backgroundOf(set, expr) {
  let rgb;
  for (const [i, name] of expr.split("+").entries()) {
    const { rgb: c, alpha } = resolveColor(set, name);
    if (i === 0 && alpha < 1) throw new Error(`${name} is translucent, so it can't be the bottom layer of ${expr}`);
    rgb = i === 0 ? c : over(c, alpha, rgb);
  }
  return rgb;
}

/**
 * Problems: [{ message, theme, fg, bg, ratio, min, rule }] for one accent in each theme, plus the tightest
 * ratio of every pair, so the editor can show how close a pass is.
 * themes: { light: <theme/light.tokens.json>, dark: <theme/dark.tokens.json> }
 */
export function contrastProblems(palette, accent, themes, contrastConfig) {
  const problems = [], pairs = [];
  for (const [themeName, theme] of Object.entries(themes)) {
    const set = colorSet(palette, accent, theme);
    for (const pair of contrastConfig.pairs) {
      for (const fg of pair.fg) {
        for (const bg of pair.bg) {
          const bgRgb = backgroundOf(set, bg);
          const f = resolveColor(set, fg);
          const fgRgb = f.alpha < 1 ? over(f.rgb, f.alpha, bgRgb) : f.rgb;
          const ratio = contrast(fgRgb, bgRgb);
          pairs.push({ theme: themeName, fg, bg, ratio, min: pair.min, rule: pair.rule });
          if (ratio < pair.min) {
            problems.push({ theme: themeName, fg, bg, ratio, min: pair.min, rule: pair.rule, colors: { text: fgRgb, bg: bgRgb },
              message: `contrast ${themeName}/${accent}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1, needs ${pair.min}:1 (${pair.rule})` });
          }
        }
      }
    }
    for (const group of contrastConfig.lightnessSteps.groups) {
      const ls = group.tokens.map((n) => [n, rgb8ToOklabL(backgroundOf(set, n))]);
      const report = (a, b, d) => problems.push({ theme: themeName, fg: a, bg: b, min: group.minDelta, rule: group.rule,
        colors: { a: backgroundOf(set, a), b: backgroundOf(set, b) },
        message: `lightness ${themeName}/${accent}: ${a} and ${b} differ by ${d.toFixed(3)} in OKLCH L, needs ${group.minDelta} (${group.rule})` });
      if (group.from) {
        const l = rgb8ToOklabL(backgroundOf(set, group.from));
        for (const [name, other] of ls) if (Math.abs(l - other) < group.minDelta) report(group.from, name, Math.abs(l - other));
        continue;
      }
      for (let i = 0; i < ls.length; i++) {
        for (let j = i + 1; j < ls.length; j++) {
          const d = Math.abs(ls[i][1] - ls[j][1]);
          if (d < group.minDelta) report(ls[i][0], ls[j][0], d);
        }
      }
    }
  }
  return { problems, pairs };
}

// ---------------------------------------------------------------- complement

/** The drift a partner of this hue starts from: rose and magenta turn toward red as they darken, cyans a little. */
export function defaultDrift(hue) {
  if (hue >= 300 || hue < 20) return [-10, 8];
  if (hue >= 180 && hue < 230) return [-8, 6];
  return [-6, 2];
}

/**
 * The hue nearest the accent's opposite whose complement keeps MIN_DISTANCE from danger and warning, with
 * `margin` to spare so a suggestion is never borderline. It runs the same pairs as distanceProblems.
 * Returns a complement object for the config, or null.
 */
export function suggestComplement(cfg, accentHue, themes, { peak = 0.2, margin = 0.01 } = {}) {
  const pairs = markPairs(themes, ["complement"]);
  const status = Object.fromEntries(PROTECTED_RAMPS.filter((s) => cfg.status[s]).map((s) => [s, chromaticRamp(cfg, cfg.status[s])]));
  const opposite = (accentHue + 180) % 360;
  for (let d = 0; d <= 180; d++) {
    for (const hue of d ? [(opposite + d) % 360, (opposite - d + 360) % 360] : [opposite]) {
      const candidate = { hue, peak, drift: defaultDrift(hue) };
      const ramp = chromaticRamp(cfg, candidate);
      const clear = pairs.every((p) => !status[p.status] || deltaEOK(ramp[p.step].components, status[p.status][p.statusStep].components) >= MIN_DISTANCE + margin);
      if (clear) return candidate;
    }
  }
  return null;
}
