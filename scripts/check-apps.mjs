#!/usr/bin/env node
// Runs the checks of every app that uses the design system against this working copy, before a
// change here is published. An app's own run only covers the app being worked on. This one is the
// second look at the others (integrations/README.md, step 6).
//
//   node scripts/check-apps.mjs            every app in apps.local.json
//   node scripts/check-apps.mjs name       the apps whose name holds that text
//   node scripts/check-apps.mjs --list     what would run
//
// apps.local.json is yours and is not committed: it names folders on this machine. Copy
// integrations/apps.example.json to start. Each app has a name, a folder and the command that runs
// its checks against a working copy. {ds} in the command is replaced by this folder's full path,
// and the same path is in the environment as DESIGN_SYSTEM.

import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, createWriteStream } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = join(ROOT, "apps.local.json");
const args = process.argv.slice(2);
const list = args.includes("--list");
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
    if (seen.has(app?.name)) faults.push(`${at}: the name "${app.name}" is used twice`);
    seen.add(app?.name);
  });
  return faults;
}

function run(app, logFile) {
  const dir = isAbsolute(app.dir) ? app.dir : resolve(ROOT, app.dir);
  if (!existsSync(dir)) return Promise.resolve({ ok: false, why: `no folder at ${dir}` });
  const command = app.run.replaceAll("{ds}", ROOT);
  const limit = (app.timeoutMinutes ?? 20) * 60_000;
  return new Promise((done) => {
    const log = createWriteStream(logFile);
    const child = spawn(command, { cwd: dir, shell: true, env: { ...process.env, DESIGN_SYSTEM: ROOT }, stdio: ["ignore", "pipe", "pipe"] });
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
  if (list) {
    for (const app of apps) console.log(`${app.name}: in ${app.dir}, ${app.run.replaceAll("{ds}", ROOT)}`);
    return 0;
  }
  const logs = mkdtempSync(join(tmpdir(), "ds-apps-"));
  let failed = 0;
  // One at a time: two builds at once in one app's folder, or two apps on one port, spoil each other.
  for (const app of apps) {
    const logFile = join(logs, `${app.name.replace(/[^\w.-]+/g, "_")}.log`);
    const started = Date.now();
    process.stdout.write(`${app.name} … `);
    const result = await run(app, logFile);
    const took = `${Math.round((Date.now() - started) / 1000)} s`;
    if (result.ok) console.log(`ok (${took})`);
    else {
      failed++;
      console.log(`FAIL (${result.why}, ${took})\n  log: ${logFile}`);
      const end = tail(logFile, 12);
      if (end) console.log(end.split("\n").map((l) => `  | ${l.slice(0, 200)}`).join("\n"));
    }
  }
  console.log(failed ? `${failed} of ${apps.length} apps fail against this working copy.` : `All ${apps.length} apps pass against this working copy.`);
  return failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
