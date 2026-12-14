#!/usr/bin/env node
// Checks visible copy against the punctuation and voice rules (P9.13, P9.15, P13.6, P13.13). No dependencies.
//
// Reads   the HTML files given, or docs/*.html, docs/examples/*.html and palette-editor/*.html
// Checks  text and the attributes people read or hear (aria-label, title, alt, placeholder, data-ds-tooltip):
//         - no em dash, and no spaced en dash used the same way (an en dash in a range, 8–64, is fine)
//         - no semicolon
//         - no centre dot as a separator
//         - no emoji
//         - no marketing verbs and adjectives
//         - no straight quotes: an apostrophe is ’ and quotes are “ ” (P13.6)
//         In scripts, which often build the page's text: no em dash and no centre dot. (A semicolon there is code.)
//         <code>, <pre>, <kbd> and <samp> are skipped: they show literal text.
//
// It can't judge copy that explains the obvious, leaks the system's internals, or tags the normal state:
// those are for review (P9.12, P9.14, P13.12).
//
// Usage:  node scripts/check-copy.mjs [file.html ...]     exit 1 if anything is found

import { readFile, readdir } from "node:fs/promises";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { COPY_RULES, SCRIPT_COPY_RULES, COPY_ATTRIBUTES } from "../audit/audit.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
// The reference page (generated from the READMEs, so this checks their prose too) and the example screens.
const htmlIn = async (dir) => (await readdir(join(ROOT, dir))).filter((f) => f.endsWith(".html")).sort().map((f) => join(ROOT, dir, f));
const files = args.length ? args : [...(await htmlIn("docs")), ...(await htmlIn("docs/examples")), ...(await htmlIn("palette-editor"))];

// The rules themselves live in the audit, which applies them to a rendered page.
const RULES = COPY_RULES;
const SCRIPT_RULES = SCRIPT_COPY_RULES;
const COPY_ATTRS = new RegExp(`\\s(${COPY_ATTRIBUTES.join("|")})="([^"]*)"`, "g");

const blank = (s) => s.replace(/[^\n]/g, " ");
// Entities end in a semicolon that isn't punctuation: swap each for a same-length stand-in.
const entities = (s) => s.replace(/&(#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);/gi, (m) => "e".repeat(m.length));

const problems = [];
for (const file of files) {
  const src = await readFile(file, "utf8");
  const name = relative(ROOT, file);
  const report = (index, found, msg) => problems.push(`${name}:${src.slice(0, index).split("\n").length}: "${found.trim() || found}" ${msg}`);
  const scan = (text, rules) => {
    for (const [re, msg] of rules) for (const m of text.matchAll(re)) report(m.index, m[0], msg);
  };

  // Scripts: strip JS comments, then look for the two characters that are never code.
  let scripts = blank(src);
  for (const m of src.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const start = m.index + m[0].indexOf(">") + 1;
    const body = m[1].replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (c, lead) => lead + blank(c.slice(lead.length)));
    scripts = scripts.slice(0, start) + body + scripts.slice(start + body.length);
  }
  scan(scripts, SCRIPT_RULES);

  // Markup: drop what isn't copy, keeping every character's position.
  let html = src
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/<(script|style|code|pre|kbd|samp)\b[^>]*>[\s\S]*?<\/\1>/gi, blank);
  html = entities(html);
  // Attributes that are copy.
  let attrs = blank(html);
  for (const m of html.matchAll(COPY_ATTRS)) {
    const start = m.index + m[0].length - 1 - m[2].length;
    attrs = attrs.slice(0, start) + m[2] + attrs.slice(start + m[2].length);
  }
  scan(attrs, RULES);
  scan(html.replace(/<[^>]*>/g, blank), RULES);
}

if (problems.length) {
  for (const p of problems) console.error("  ✗ " + p);
  console.error(`${problems.length} problem${problems.length === 1 ? "" : "s"} in visible copy.`);
  process.exit(1);
}
console.log(`Copy: ${files.length} pages, no em dashes, semicolons, centre dots, emoji, marketing voice or straight quotes in visible copy.`);
