#!/usr/bin/env node
// An app's visual test from a config file: it starts the app with its fixed content, opens every
// screen in headless Chrome at each width, runs the audit and writes the report. It exits with 1 when
// an enforced screen has a finding. An app writes its fixture and the config, and nothing else.
//
//   node <design system>/audit/visual.mjs visual.config.mjs           every screen
//   node <design system>/audit/visual.mjs visual.config.mjs login     the screens whose name holds "login"
//   DS_SCREENS=enforced node …                                         only the enforced screens
//
// The config is an ES module whose default export holds:
//
//   start     how to start the app, once for the whole run. Either
//               { command: "npm run serve -- --port {port}", ready: "/health", timeoutSeconds: 120 }
//             where {port} is a free port, also in the environment as PORT, and the run waits until
//             ready (a path, "/" if not given) answers. The command runs in the config's folder, or
//             in cwd. env adds to its environment, with {port} replaced there too. Its output goes to
//             server.log in the report's folder. Or
//               { files: "dist" }
//             a folder of static files, served as they are.
//             Without start, base names an app that is already running.
//   out       the report's folder, from the config's folder: index.html, findings.txt, the pictures
//   widths, timezone, init, allow, sessions, screens
//             as runScreens in runner.mjs takes them. A screen's before({ base }) and a session's
//             sign-in get the address the app answers at.
//
// Everything a screen needs is in the config: an app's own language doesn't matter, as long as its
// fixture can be started from a command. See integrations/README.md, step 3.

import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, existsSync } from "node:fs";
import { createServer as createHttpServer } from "node:http";
import { createServer } from "node:net";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { runScreens } from "./runner.mjs";
import { serveFile } from "../scripts/lib/serve.mjs";

const freePort = () => new Promise((done, fail) => {
  const probe = createServer().listen(0, "127.0.0.1", () => {
    const { port } = probe.address();
    probe.close(() => done(port));
  });
  probe.on("error", fail);
});

async function answers(url, seconds, stopped) {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    if (stopped()) throw new Error(`the app stopped before ${url} answered: see server.log`);
    try {
      const response = await fetch(url, { redirect: "manual" });
      if (response.status < 500) return;
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${url} didn't answer within ${seconds} s: see server.log`);
}

/** Starts the app as the config says. Returns its address and a way to stop it. */
async function start(config, folder, out) {
  if (!config.start) {
    if (!config.base) throw new Error("the config needs start, or base for an app that is already running");
    return { base: config.base.replace(/\/$/, ""), stop: async () => {} };
  }
  const port = await freePort();
  const base = `http://127.0.0.1:${port}`;
  if (config.start.files) {
    const root = resolve(folder, config.start.files);
    const server = createHttpServer((request, response) => serveFile(root, request, response));
    await new Promise((done) => server.listen(port, "127.0.0.1", done));
    return { base, stop: () => new Promise((done) => server.close(done)) };
  }
  const fill = (text) => String(text).replaceAll("{port}", String(port));
  const env = { ...process.env, PORT: String(port), ...Object.fromEntries(Object.entries(config.start.env ?? {}).map(([k, v]) => [k, fill(v)])) };
  const log = createWriteStream(join(out, "server.log"));
  // Its own process group, so that stopping it also stops what it started, such as a JVM under Gradle.
  const child = spawn(fill(config.start.command), { cwd: resolve(folder, config.start.cwd ?? "."), shell: true, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.pipe(log);
  child.stderr.pipe(log);
  let exited = false;
  child.on("exit", () => { exited = true; });
  const stop = async () => {
    if (exited) return;
    try { process.kill(-child.pid, "SIGTERM"); } catch {}
    await new Promise((done) => { child.on("exit", done); setTimeout(done, 10_000); });
    if (!exited) try { process.kill(-child.pid, "SIGKILL"); } catch {}
  };
  try {
    await answers(base + (config.start.ready ?? "/"), config.start.timeoutSeconds ?? 120, () => exited);
  } catch (error) {
    await stop();
    throw error;
  }
  return { base, stop };
}

async function main() {
  const [file, only = process.env.DS_SCREEN ?? ""] = process.argv.slice(2);
  if (!file) {
    console.error("Give the config: node audit/visual.mjs visual.config.mjs [screen]");
    return 2;
  }
  const path = isAbsolute(file) ? file : resolve(file);
  if (!existsSync(path)) {
    console.error(`No config at ${path}`);
    return 2;
  }
  const config = (await import(pathToFileURL(path).href)).default;
  if (!config || !Array.isArray(config.screens)) {
    console.error(`${file} has no default export with a list of screens`);
    return 2;
  }
  const folder = dirname(path);
  const out = resolve(folder, config.out ?? "build/visual");
  mkdirSync(out, { recursive: true });
  let app;
  try {
    app = await start(config, folder, out);
  } catch (error) {
    console.error(`The app didn't start: ${error.message}`);
    return 1;
  }
  const stopOnSignal = () => { app.stop().finally(() => process.exit(130)); };
  process.once("SIGINT", stopOnSignal);
  process.once("SIGTERM", stopOnSignal);
  try {
    // runScreens empties the folder, all but the log the server is writing.
    const { failed } = await runScreens({ ...config, base: app.base, out, only, keep: ["server.log"] });
    return failed ? 1 : 0;
  } finally {
    await app.stop();
  }
}

process.exit(await main());
