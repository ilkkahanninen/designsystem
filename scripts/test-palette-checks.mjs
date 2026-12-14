#!/usr/bin/env node
// Checks that the palette editor's live checks (scripts/lib/palette-checks.mjs) find exactly what the token
// build finds, on today's config and on configs with planted faults. The build stays the authority on save;
// this keeps the editor from showing a pass the build would refuse, or a fault it would accept.
//
// It copies the repository's files (tracked, and new ones git doesn't ignore) to a temporary folder, and for each case writes the config there,
// runs gen-palette and build-tokens --check, and compares the build's contrast, lightness and distance errors with
// the library's. No dependencies.
//
// Usage:  node scripts/test-palette-checks.mjs

import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, cpSync, rmSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { generatePalette } from "./lib/palette.mjs";
import { contrastProblems, distanceProblems, suggestComplement } from "./lib/palette-checks.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
const base = read("tokens/palette.config.json");
const themes = { light: read("tokens/theme/light.tokens.json"), dark: read("tokens/theme/dark.tokens.json") };
const contrastConfig = read("tokens/contrast.json");

function libraryErrors(cfg) {
  const palette = generatePalette(cfg);
  const found = new Set(distanceProblems(palette, themes).problems.map((p) => p.message));
  for (const accent of Object.keys(cfg.accents)) {
    for (const p of contrastProblems(palette, accent, themes, contrastConfig).problems) found.add(p.message);
  }
  return found;
}

const copy = mkdtempSync(join(tmpdir(), "palette-checks-"));
for (const f of execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter((f) => f && existsSync(join(ROOT, f)))) { // a tracked file may be deleted in the working tree
  mkdirSync(dirname(join(copy, f)), { recursive: true });
  cpSync(join(ROOT, f), join(copy, f));
}

function buildErrors(cfg) {
  writeFileSync(join(copy, "tokens/palette.config.json"), JSON.stringify(cfg, null, 2) + "\n");
  execFileSync(process.execPath, ["scripts/gen-palette.mjs"], { cwd: copy, stdio: "ignore" });
  const run = spawnSync(process.execPath, ["scripts/build-tokens.mjs", "--check"], { cwd: copy, encoding: "utf8" });
  return new Set(run.stderr.split("\n").map((l) => l.match(/^\s*✗ ((?:contrast|lightness|distance)\b.*)$/)?.[1]).filter(Boolean));
}

const variant = (change) => { const c = structuredClone(base); change(c); return c; };
// How many distance errors one accent's ramp has, so a case can expect a fault without depending on the
// rest of the palette passing.
const distances = (found, accent, ramp) => [...found].filter((m) => m.startsWith(`distance ${accent}: the ${ramp}'s `)).length;
const CASES = [
  ["today's config", base, () => true],
  ["a darker step 300, so accent.fg in dark fails", variant((c) => { c.lightness.chromatic["300"] = 0.6; }), (f) => [...f].some((m) => m.startsWith("contrast"))],
  ["an accent at hue 110 with its suggested complement", variant((c) => {
    c.accents.lime = { hue: 110, peak: 0.2, drift: [0, 0], complement: suggestComplement(c, 110, themes) };
  }), (f) => distances(f, "lime", "complement") === 0],
  ["a complement on danger's hue", variant((c) => { c.accents.azure.complement.hue = c.status.danger.hue; }), (f) => distances(f, "azure", "complement") > 0],
  ["a nudged step: azure's complement text (700) on danger's hue", variant((c) => { c.accents.azure.complement.steps = { 700: { hue: c.status.danger.hue } }; }), (f) => distances(f, "azure", "complement") > 0],
  ["an accent on warning's hue", variant((c) => { c.accents.azure.hue = c.status.warning.hue; }), (f) => distances(f, "azure", "accent") > 0],
  ["a complement on info's hue, which is not protected", variant((c) => { c.accents.azure.complement.hue = c.status.info.hue; }), (f) => distances(f, "azure", "complement") === 0],
  ["a complement on success's hue, which is not protected", variant((c) => { c.accents.azure.complement.hue = c.status.success.hue; }), (f) => distances(f, "azure", "complement") === 0],
  ["a muted complement on danger's hue: chroma counts", variant((c) => { Object.assign(c.accents.azure.complement, { hue: c.status.danger.hue, peak: 0.06 }); }), () => true],
  ["neutrals with no tint", variant((c) => { c.neutralChroma = { min: 0, max: 0 }; }), () => true],
];

let failed = 0;
try {
  for (const [name, cfg, expect] of CASES) {
    const lib = libraryErrors(cfg), build = buildErrors(cfg);
    const onlyLib = [...lib].filter((m) => !build.has(m)), onlyBuild = [...build].filter((m) => !lib.has(m));
    const ok = onlyLib.length === 0 && onlyBuild.length === 0 && expect(build);
    if (!ok) failed++;
    console.log(`${ok ? "ok  " : "FAIL"} ${name}: the build found ${build.size}, the library ${lib.size}`);
    for (const m of onlyLib.slice(0, 5)) console.log(`       only the library: ${m}`);
    for (const m of onlyBuild.slice(0, 5)) console.log(`       only the build: ${m}`);
  }
  // Every suggestion passes the library's own check, with its margin to spare.
  const suggested = Object.entries(base.accents).map(([n, a]) => {
    const complement = suggestComplement(base, a.hue, themes);
    const tight = complement && distanceProblems(generatePalette(variant((c) => { c.accents[n].complement = complement; })), themes, { min: 0.07 })
      .problems.filter((p) => p.accent === n && p.ramp === "complement");
    if (!complement || tight.length) { failed++; console.log(`FAIL the suggestion for ${n} (${complement?.hue}) is nearer than 0.07 to danger or warning`); }
    return `${n} ${a.hue}→${complement?.hue}`;
  });
  console.log(`Suggested complements: ${suggested.join(", ")}`);
} finally {
  rmSync(copy, { recursive: true, force: true });
}
if (failed) {
  console.error(`${failed} case(s) differ.`);
  process.exit(1);
}
console.log(`All ${CASES.length} cases agree.`);
