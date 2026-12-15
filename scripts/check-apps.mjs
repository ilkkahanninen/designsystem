#!/usr/bin/env node
// Runs the checks of every app that uses the design system against this working copy, before a
// change here is published. An app's own run only covers the app being worked on. This one is the
// second look at the others (integrations/README.md, step 6).
//
//   node scripts/check-apps.mjs                every app in apps.local.json, side by side
//   node scripts/check-apps.mjs name           the apps whose name holds that text
//   node scripts/check-apps.mjs --serial       one app at a time
//   node scripts/check-apps.mjs --all-screens  the visual tests' report-only screens too
//   node scripts/check-apps.mjs --list         what would run
//   node scripts/check-apps.mjs --if-changed   only the apps the last passing run doesn't cover:
//       a run started in the background earlier in the slice usually covers them all already
//   node scripts/check-apps.mjs --checked [name]
//       whether each app as it would be committed now, with the design system commit it pins, is
//       exactly what a passing run here checked. If so, the app needs no second run against its
//       pinned copy. Ask it after moving the pin and before committing the app.
//
// apps.local.json is yours and is not committed: it names folders on this machine. Copy
// integrations/apps.example.json to start. Each app has a name, a folder and the command that runs
// its checks against a working copy. {ds} in the command is replaced by this folder's full path,
// and the same path is in the environment as DESIGN_SYSTEM.
//
// The visual tests run only their enforced screens: DS_SCREENS=enforced is in the environment, and
// audit/runner.mjs and each app's own suite honour it. A report-only screen can't fail the run, so
// running it here only costs time. --all-screens runs them too.
//
// The apps run side by side: each builds in its own folder, starts its server on a port of its own
// choosing and uses a database of its own. An app whose checks can't share the machine with another
// says "serial": true in apps.local.json and runs after the others.
//
// The apps run against a copy of the design system taken when the run starts, so the work here can
// go on while they run (integrations/README.md, step 6). An app's own folder is not copied: its files
// are read again when it ends, and an app whose files changed while it ran is not recorded as checked.
//
// After a run, .check-apps.json (not committed) records what passed: the design system's working
// copy and each app's files, by their content. --checked compares an app, as it would be committed now, against it.
// The design system's markdown is not part of it, nor this script: no app's check reads them.

import { spawn, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, writeFileSync, createWriteStream, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = join(ROOT, "apps.local.json");
const RECORD = join(ROOT, ".check-apps.json");
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const only = args.find((a) => !a.startsWith("--")) ?? "";

/** What is wrong with the config, one line for each fault. */
export function configFaults(config) {
  const faults = [];
  if (!config || !Array.isArray(config.apps)) return ['"apps" is not a list'];
  const seen = new Set();
  config.apps.forEach((app, i) => {
    const at = `apps[${i}]`;
    for (const key of ["name", "dir", "run"]) {
      if (typeof app?.[key] !== "string" || !app[key].trim()) faults.push(`${at}: "${key}" is missing`);
    }
    if (app?.timeoutMinutes !== undefined && !(app.timeoutMinutes > 0)) faults.push(`${at}: "timeoutMinutes" is not a number above 0`);
    if (app?.serial !== undefined && typeof app.serial !== "boolean") faults.push(`${at}: "serial" is not true or false`);
    if (seen.has(app?.name)) faults.push(`${at}: the name "${app.name}" is used twice`);
    seen.add(app?.name);
  });
  return faults;
}

const dirOf = (app) => (isAbsolute(app.dir) ? app.dir : resolve(ROOT, app.dir));
// A fresh index doesn't know a submodule from a repository put in by hand, so git's advice on that is turned off.
const git = (dir, gitArgs, env = {}) => execFileSync("git", ["-c", "advice.addEmbeddedRepo=false", "-C", dir, ...gitArgs],
  { encoding: "utf8", env: { ...process.env, ...env }, maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] }).trim();

/** The files of a working folder as git would commit them now, untracked ones included, through an index of its own. */
function workingIndex(dir, fn) {
  const scratch = mkdtempSync(join(tmpdir(), "ds-index-"));
  const env = { GIT_INDEX_FILE: join(scratch, "index") };
  try {
    git(dir, ["add", "-A"], env);
    return fn(env);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

// Files by content, as git would commit them now (working) or as a commit holds them (committed).
// An app's submodules are left out: the design system it pins is compared on its own. The design
// system's markdown is left out too, and this script: no app's check reads them, a log is often
// written while the apps run, and a change to the script needn't run every app again.
const digest = (entries) => createHash("sha256").update(entries.sort().join("\n")).digest("hex").slice(0, 16);
const keepEntry = (mode, path, skipMarkdown) => mode !== "160000"
  && !(skipMarkdown && (path.endsWith(".md") || path === "scripts/check-apps.mjs"));
const working = (dir, skipMarkdown = false) => workingIndex(dir, (env) => digest(git(dir, ["ls-files", "-s"], env).split("\n").filter(Boolean)
  .map((l) => { const [meta, path] = l.split("\t"); const [mode, sha] = meta.split(" "); return [mode, sha, path]; })
  .filter(([mode, , path]) => keepEntry(mode, path, skipMarkdown)).map((e) => e.join(" "))));
const committed = (dir, commit, skipMarkdown = false) => digest(git(dir, ["ls-tree", "-r", commit]).split("\n").filter(Boolean)
  .map((l) => { const [meta, path] = l.split("\t"); const [mode, , sha] = meta.split(" "); return [mode, sha, path]; })
  .filter(([mode, , path]) => keepEntry(mode, path, skipMarkdown)).map((e) => e.join(" ")));

/** The design system's working copy by content, leaving out markdown. */
export const designSystemFiles = () => working(ROOT, true);

/** A copy of the design system's working files, as git would commit them now, in a folder of its own. */
function snapshot() {
  const into = mkdtempSync(join(tmpdir(), "ds-snapshot-"));
  workingIndex(ROOT, (env) => git(ROOT, ["checkout-index", "-a", `--prefix=${into}/`], env));
  return into;
}

/** The design system commit an app pins as it would be committed now, if one of its submodules is a commit of this
 *  repository. The working copy, not the last commit: the proof is asked for before the app is committed. */
function pinnedCommit(dir) {
  const gitlinks = workingIndex(dir, (env) => git(dir, ["ls-files", "-s"], env)).split("\n").filter((l) => l.startsWith("160000 "));
  for (const line of gitlinks) {
    const commit = line.split(" ")[1];
    try {
      git(ROOT, ["cat-file", "-e", `${commit}^{commit}`]);
      return commit;
    } catch {
      // another submodule, or a commit this working copy hasn't fetched
    }
  }
  return null;
}

function run(app, logFile, allScreens, ds) {
  const dir = dirOf(app);
  if (!existsSync(dir)) return Promise.resolve({ ok: false, why: `no folder at ${dir}` });
  const command = app.run.replaceAll("{ds}", ds);
  const limit = (app.timeoutMinutes ?? 20) * 60_000;
  const env = { ...process.env, DESIGN_SYSTEM: ds };
  if (allScreens) delete env.DS_SCREENS;
  else env.DS_SCREENS = "enforced";
  return new Promise((done) => {
    const log = createWriteStream(logFile);
    const child = spawn(command, { cwd: dir, shell: true, env, stdio: ["ignore", "pipe", "pipe"] });
    child.stdout.pipe(log, { end: false });
    child.stderr.pipe(log, { end: false });
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      done({ ok: false, why: `no result after ${app.timeoutMinutes ?? 20} minutes` });
    }, limit);
    child.on("error", (err) => {
      clearTimeout(timer);
      done({ ok: false, why: err.message });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      log.end();
      done(code === 0 ? { ok: true } : { ok: false, why: `exit ${code}` });
    });
  });
}

const tail = (file, lines) => {
  try {
    return readFileSync(file, "utf8").trimEnd().split("\n").slice(-lines).join("\n");
  } catch {
    return "";
  }
};

const readRecord = () => {
  try {
    return JSON.parse(readFileSync(RECORD, "utf8"));
  } catch {
    return null;
  }
};

/** --checked: whether each app, as it would be committed now, is what a passing run checked. */
function checked(apps) {
  const record = readRecord();
  if (!record) {
    console.log("No run is recorded yet: run node scripts/check-apps.mjs first.");
    return 1;
  }
  let missing = 0;
  for (const app of apps) {
    const dir = dirOf(app);
    const seen = record.apps?.[app.name];
    const why = (() => {
      if (seen?.changedWhileRunning) return "its files changed while the recorded run was under way";
      if (!seen?.ok) return "it didn't pass in the recorded run";
      const commit = pinnedCommit(dir);
      if (!commit) return "it pins no design system commit this working copy has";
      if (committed(ROOT, commit, true) !== record.designSystem) return `it pins ${commit.slice(0, 7)}, which differs from the design system that was checked`;
      if (working(dir) !== seen.files) return "its files differ from the ones that were checked";
      return "";
    })();
    if (why) missing++;
    console.log(`${app.name}: ${why ? `run its checks against the pin: ${why}` : `checked in the run of ${seen.at ?? record.at}, so no second run is needed`}`);
  }
  return missing ? 1 : 0;
}

async function main() {
  if (!existsSync(CONFIG)) {
    console.log("No apps.local.json, so no app was checked. Copy integrations/apps.example.json to apps.local.json and name your apps in it.");
    return 0;
  }
  let config;
  try {
    config = JSON.parse(readFileSync(CONFIG, "utf8"));
  } catch (err) {
    console.error(`apps.local.json does not parse: ${err.message}`);
    return 1;
  }
  const faults = configFaults(config);
  if (faults.length) {
    console.error(`apps.local.json:\n  ${faults.join("\n  ")}`);
    return 1;
  }
  const apps = config.apps.filter((a) => a.name.includes(only));
  if (!apps.length) {
    console.error(`No app's name holds "${only}".`);
    return 1;
  }
  if (flag("--checked")) return checked(apps);
  if (flag("--list")) {
    for (const app of apps) console.log(`${app.name}: in ${app.dir}, ${app.serial ? "on its own, " : ""}${app.run.replaceAll("{ds}", "<a copy of the design system>")}`);
    return 0;
  }
  const allScreens = flag("--all-screens");
  // What is checked, taken before anything runs. The design system is copied, so a change made here
  // while the apps run is not seen by them. An app's files are read again when it ends.
  const designSystem = designSystemFiles();
  const files = Object.fromEntries(apps.filter((a) => existsSync(dirOf(a))).map((a) => [a.name, working(dirOf(a))]));
  const previous = readRecord();
  const covered = (app) => previous?.designSystem === designSystem && previous.apps?.[app.name]?.ok
    && !previous.apps[app.name].changedWhileRunning && previous.apps[app.name].files === files[app.name];
  const toRun = flag("--if-changed") ? apps.filter((a) => !covered(a)) : apps;
  for (const app of apps.filter((a) => !toRun.includes(a))) console.log(`${app.name} … already checked in the run of ${previous.apps[app.name].at ?? previous.at}`);
  if (!toRun.length) {
    console.log(`All ${apps.length} apps were checked against this working copy.`);
    return 0;
  }
  const ds = snapshot();
  const logs = mkdtempSync(join(tmpdir(), "ds-apps-"));
  const results = {};
  const changed = new Set();
  const one = async (app) => {
    const logFile = join(logs, `${app.name.replace(/[^\w.-]+/g, "_")}.log`);
    const started = Date.now();
    const result = await run(app, logFile, allScreens, ds);
    const took = `${Math.round((Date.now() - started) / 1000)} s`;
    results[app.name] = result;
    if (files[app.name] && working(dirOf(app)) !== files[app.name]) {
      changed.add(app.name);
      console.log(`${app.name}: its files changed while it ran, so this run doesn't count for them. Run it again before committing.`);
    }
    if (result.ok) console.log(`${app.name} … ok (${took})`);
    else {
      console.log(`${app.name} … FAIL (${result.why}, ${took})\n  log: ${logFile}`);
      const end = tail(logFile, 12);
      if (end) console.log(end.split("\n").map((l) => `  | ${l.slice(0, 200)}`).join("\n"));
    }
  };
  const serial = flag("--serial");
  const together = serial ? [] : toRun.filter((a) => !a.serial);
  const apart = serial ? toRun : toRun.filter((a) => a.serial);
  console.log(`${allScreens ? "Every screen" : "Enforced screens only"}, ${together.length > 1 ? `${together.length} apps side by side` : "one app at a time"}.`);
  try {
    await Promise.all(together.map(one));
    for (const app of apart) await one(app);
  } finally {
    rmSync(ds, { recursive: true, force: true });
  }
  const failed = toRun.filter((a) => !results[a.name]?.ok).length;
  // A run of some apps keeps what an earlier run found for the others, as long as the design system is the same.
  const kept = previous?.designSystem === designSystem
    ? Object.fromEntries(Object.entries(previous.apps ?? {}).map(([name, seen]) => [name, { at: previous.at, ...seen }])) : {};
  const at = new Date().toISOString();
  writeFileSync(RECORD, JSON.stringify({
    about: "What scripts/check-apps.mjs last checked. Not committed. See --checked.",
    at,
    designSystem,
    apps: { ...kept, ...Object.fromEntries(toRun.map((a) => [a.name, {
      at, ok: Boolean(results[a.name]?.ok), files: files[a.name] ?? null, ...(changed.has(a.name) ? { changedWhileRunning: true } : {}),
    }])) },
  }, null, 2) + "\n");
  const apps_ = (n) => (n === 1 ? "1 app" : `${n} apps`);
  if (failed) console.log(`${failed} of ${apps_(toRun.length)} fail against this working copy.`);
  else if (changed.size) console.log(`Every app passed, but ${[...changed].join(" and ")} changed while running.`);
  else console.log(toRun.length === 1 ? `${toRun[0].name} passes against this working copy.` : `All ${toRun.length} apps pass against this working copy.`);
  return failed || changed.size ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
