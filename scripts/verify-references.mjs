#!/usr/bin/env node
// Checks research/references.json and the markdown that cites it.
//
//   node scripts/verify-references.mjs             full check (needs network)
//   node scripts/verify-references.mjs --offline   schema + citation checks only
//
// Offline checks: every entry has the required fields and allowed values, ids
// and DOIs are unique, every [id] cited in research/**/*.md exists, every entry
// is written up in a topic file, and every topic file has the required sections.
// Citations are checked in every markdown file in the repo (principles, docs, …).
// Network checks: each DOI is looked up on Crossref (title and year compared;
// DOIs Crossref doesn't hold are resolved via doi.org), each non-DOI URL must
// answer. Sites that refuse scripts (401/403/429) are reported as warnings.
// Exit code 1 if anything is an error.

import { readFile, readdir } from "node:fs/promises";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RESEARCH = join(ROOT, "research");
const OFFLINE = process.argv.includes("--offline");
const UA = "design-system-reference-checker/1.0";
const TIMEOUT_MS = 20000;
const CONCURRENCY = 6;

const LEVELS = new Set(["Normative", "A", "B", "C", "D"]);
const TYPES = new Set([
  "meta-analysis", "systematic-review", "narrative-review", "peer-reviewed-experiment", "peer-reviewed-field-study",
  "peer-reviewed-survey", "peer-reviewed-theory", "standard", "industry-study", "practitioner-article",
  "design-system-guidance", "platform-guideline", "book", "dataset-report",
]);
const ACCESS = new Set(["open", "abstract-only", "book"]);
const REQUIRED = ["id", "title", "authors", "year", "venue", "doi", "url", "type", "level", "access",
  "topics", "findings", "implication", "caveats", "verified_via", "verified_on"];
const TOPIC_SECTIONS = ["## What the evidence supports", "## Sources", "## Contested / thin evidence"];
const MIN_ENTRIES = 8;

const ID_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/;
const CITE_RE = /\[([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\]/g;
const ENTRY_HEADING_RE = /^#{3,4} \[([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\]/gm;
const looksLikeId = (s) => /\d{4}/.test(s);

const errors = [];
const warnings = [];
const notes = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

// Every markdown file in the repo cites by id, except the rubric's own examples.
const SKIP_DIRS = new Set([".git", "node_modules"]);
async function mdFiles(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) out.push(...(await mdFiles(p))); }
    else if (e.name.endsWith(".md") && p !== join(RESEARCH, "README.md")) out.push(p);
  }
  return out;
}

const norm = (s) => String(s ?? "")
  .normalize("NFKD").replace(/[̀-ͯ]/g, "")
  .replace(/<[^>]+>/g, " ").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function titlesMatch(a, b) {
  const x = norm(a), y = norm(b);
  if (!x || !y) return false;
  if (x === y || x.startsWith(y) || y.startsWith(x)) return true;
  const A = new Set(x.split(" ")), B = new Set(y.split(" "));
  const inter = [...A].filter((w) => B.has(w)).length;
  return inter / Math.min(A.size, B.size) >= 0.85;
}

async function fetchWithTimeout(url, opts = {}) {
  return fetch(url, {
    redirect: "follow",
    ...opts,
    headers: { "User-Agent": UA, Accept: "*/*", ...(opts.headers ?? {}) },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Crossref's public pool allows little concurrency: ask one at a time, and back off on 429/503.
async function crossref(doi) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetchWithTimeout(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, {
      headers: { Accept: "application/json" },
    });
    if (![429, 503].includes(res.status) || attempt === 5) return res;
    const wait = Number(res.headers.get("retry-after")) * 1000 || 2000 * 2 ** attempt;
    await sleep(Math.min(wait, 60000));
  }
}

async function checkDoi(entry) {
  const doi = entry.doi;
  try {
    const res = await crossref(doi);
    if (res.status === 404) {
      // Not a Crossref DOI (e.g. DataCite). Check that it resolves at all.
      const r = await fetchWithTimeout(`https://doi.org/${doi}`, { method: "HEAD", redirect: "manual" });
      if (r.status >= 300 && r.status < 400) notes.push(`${entry.id}: DOI not in Crossref but resolves via doi.org`);
      else err(`${entry.id}: DOI ${doi} not found (Crossref 404, doi.org ${r.status})`);
      return;
    }
    if (!res.ok) { warn(`${entry.id}: Crossref answered ${res.status} for ${doi}`); return; }
    const msg = (await res.json()).message;
    const crTitle = [...(msg.title ?? []), ...(msg.subtitle ?? [])];
    const full = crTitle.join(": ");
    if (!crTitle.some((t) => titlesMatch(t, entry.title)) && !titlesMatch(full, entry.title)) {
      err(`${entry.id}: title mismatch\n      ours:     ${entry.title}\n      crossref: ${full}`);
    }
    const years = ["issued", "published-print", "published-online", "published"]
      .map((k) => msg[k]?.["date-parts"]?.[0]?.[0]).filter(Boolean);
    if (years.length && !years.includes(entry.year)) {
      const d = Math.min(...years.map((y) => Math.abs(y - entry.year)));
      if (d > 1) err(`${entry.id}: year ${entry.year}, Crossref has ${[...new Set(years)].join("/")}`);
      else notes.push(`${entry.id}: year ${entry.year}, Crossref has ${[...new Set(years)].join("/")} (online-first vs print)`);
    }
  } catch (e) {
    warn(`${entry.id}: could not reach Crossref for ${doi} (${e.name === "TimeoutError" ? "timeout" : e.message})`);
  }
}

async function checkUrl(entry) {
  const url = entry.url;
  try {
    let res = await fetchWithTimeout(url, { method: "HEAD" });
    if (res.status === 405 || res.status === 501 || res.status === 403) res = await fetchWithTimeout(url);
    if (res.ok) return;
    if ([401, 403, 429].includes(res.status)) warn(`${entry.id}: ${url} refused the script (${res.status}); check by hand`);
    else err(`${entry.id}: ${url} answered ${res.status}`);
  } catch (e) {
    err(`${entry.id}: ${url} unreachable (${e.name === "TimeoutError" ? "timeout" : e.cause?.code ?? e.message})`);
  }
}

async function pool(items, fn, concurrency, pauseMs = 0) {
  let i = 0;
  const worker = async () => {
    while (i < items.length) {
      await fn(items[i++]);
      progress.done++;
      if (process.stderr.isTTY) process.stderr.write(`\r  network checks ${progress.done}/${progress.total}`);
      if (pauseMs) await sleep(pauseMs);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
}
const progress = { done: 0, total: 0 };

// ---- load
const refs = JSON.parse(await readFile(join(RESEARCH, "references.json"), "utf8"));
const byId = new Map();
const dois = new Map();

// ---- schema
for (const r of refs) {
  const id = r.id ?? "(no id)";
  for (const k of REQUIRED) if (!(k in r)) err(`${id}: missing field "${k}"`);
  if (!ID_RE.test(id) || !looksLikeId(id)) err(`${id}: id must look like surname-year`);
  if (byId.has(id)) err(`${id}: duplicate id`);
  byId.set(id, r);
  if (!LEVELS.has(r.level)) err(`${id}: level "${r.level}" not one of ${[...LEVELS].join(", ")}`);
  if (!TYPES.has(r.type)) err(`${id}: type "${r.type}" not allowed`);
  if (!ACCESS.has(r.access)) err(`${id}: access "${r.access}" not allowed`);
  if (!Number.isInteger(r.year)) err(`${id}: year must be an integer`);
  if (!Array.isArray(r.authors) || r.authors.length === 0) err(`${id}: authors must be a non-empty array`);
  if (!Array.isArray(r.topics) || r.topics.length === 0) err(`${id}: topics must be a non-empty array`);
  if (!r.url) err(`${id}: url is required`);
  if (r.doi) {
    if (/^https?:|^doi:/i.test(r.doi)) err(`${id}: doi must be bare (no prefix)`);
    const key = r.doi.toLowerCase();
    if (dois.has(key)) err(`${id}: same DOI as ${dois.get(key)}`);
    dois.set(key, id);
  }
}

// ---- markdown
const files = await mdFiles(ROOT);
const definedIn = new Map(); // id -> [files]
for (const f of files) {
  const rel = relative(ROOT, f);
  const text = await readFile(f, "utf8");
  for (const [, id] of text.matchAll(CITE_RE)) {
    if (looksLikeId(id) && !byId.has(id)) err(`${rel}: cites [${id}], which is not in references.json`);
  }
  if (!f.startsWith(join(RESEARCH, "topics"))) continue;
  const slug = f.split("/").pop().replace(/\.md$/, "");
  const entries = [...text.matchAll(ENTRY_HEADING_RE)].map((m) => m[1]);
  for (const id of entries) {
    definedIn.set(id, [...(definedIn.get(id) ?? []), rel]);
    const r = byId.get(id);
    if (r && Array.isArray(r.topics) && !r.topics.includes(slug)) warn(`${id}: written up in ${rel} but its topics don't list "${slug}"`);
  }
  for (const s of TOPIC_SECTIONS) if (!text.includes(s)) err(`${rel}: missing section "${s}"`);
  if (entries.length < MIN_ENTRIES) warn(`${rel}: ${entries.length} entries (target ≥ ${MIN_ENTRIES})`);
  const dupes = entries.filter((id, i) => entries.indexOf(id) !== i);
  if (dupes.length) err(`${rel}: entry written twice: ${[...new Set(dupes)].join(", ")}`);
}
for (const id of byId.keys()) if (!definedIn.has(id)) warn(`${id}: in references.json but not written up in any topic file`);

// ---- network
if (!OFFLINE) {
  const doiRefs = refs.filter((r) => r.doi);
  const urlRefs = refs.filter((r) => r.url && !(r.doi && /doi\.org\//i.test(r.url)));
  progress.total = doiRefs.length + urlRefs.length;
  await Promise.all([pool(doiRefs, checkDoi, 1, 150), pool(urlRefs, checkUrl, CONCURRENCY)]);
  if (process.stderr.isTTY) process.stderr.write("\n");
}

// ---- report
const counts = {};
for (const r of refs) counts[r.level] = (counts[r.level] ?? 0) + 1;
console.log(`${refs.length} references · ${files.length} markdown files · levels: ${
  [...LEVELS].map((l) => `${l} ${counts[l] ?? 0}`).join(", ")}${OFFLINE ? " · offline" : ""}`);
const section = (title, list) => {
  if (!list.length) return;
  console.log(`\n${title} (${list.length})`);
  for (const m of list) console.log(`  - ${m}`);
};
section("Errors", errors);
section("Warnings", warnings);
section("Notes", notes);
if (!errors.length) console.log("\nNo errors.");
process.exit(errors.length ? 1 : 0);
