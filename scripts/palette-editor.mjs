#!/usr/bin/env node
// The palette editor's server. Serves the repository on this machine only, and reads and writes
// tokens/palette.config.json for the editor at /palette-editor/. No dependencies.
//
//   GET /api/palette   { config, mtime }
//   PUT /api/palette   { config, baseMtime, force? }
//     409 with { mtime, config } if the file changed on disk since baseMtime, unless force is set.
//     422 with { errors } if the config's shape is wrong (scripts/lib/palette.mjs validateConfig).
//     Otherwise the file is written, and gen-palette, build-tokens and build-docs run in turn. The file is
//     always kept: the build writes dist/ only when every check passes. The answer says how the build went:
//     { saved, mtime, build: { ok, errors, summary, steps: [{ script, ok, output }] } }
//   Saves run one at a time.
//
// Usage:  node scripts/palette-editor.mjs [--port 4174]

import { createServer } from "node:http";
import { readFile, writeFile, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { serveFile } from "./lib/serve.mjs";
import { validateConfig } from "./lib/palette.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = join(ROOT, "tokens/palette.config.json");
const portArg = process.argv.indexOf("--port");
const PORT = Number(portArg > 0 ? process.argv[portArg + 1] : process.env.PORT ?? 4174);
const BUILD = ["scripts/gen-palette.mjs", "scripts/build-tokens.mjs", "scripts/build-docs.mjs"];
const MAX_BODY = 1024 * 1024;

const mtimeOf = async () => (await stat(CONFIG)).mtimeMs;
const send = (response, status, body) =>
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" }).end(JSON.stringify(body));

function run(script) {
  return new Promise((done) => {
    execFile(process.execPath, [script], { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) =>
      done({ script, ok: !error, output: `${stdout}${stderr}`.trim() }));
  });
}

/** gen-palette, then build-tokens, then build-docs, stopping at the first that fails. */
async function build() {
  const steps = [];
  for (const script of BUILD) {
    const step = await run(script);
    steps.push(step);
    if (!step.ok) break;
  }
  const ok = steps.length === BUILD.length && steps.every((s) => s.ok);
  const all = steps.map((s) => s.output).join("\n");
  const errors = [...all.matchAll(/^\s*✗ (.+)$/gm)].map((m) => m[1]);
  const failed = steps.find((s) => !s.ok);
  if (failed && errors.length === 0) errors.push(`${failed.script} failed: ${failed.output.split("\n").slice(-3).join(" ")}`);
  const summary = ok ? steps.map((s) => s.output.split("\n").at(-1)).join(" ") : `${failed.script} stopped the build.`;
  return { ok, errors, summary, steps };
}

async function readBody(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY) throw Object.assign(new Error("The palette is larger than 1 MB."), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("The request is not JSON."), { status: 400 });
  }
}

let queue = Promise.resolve();
async function save(body) {
  const { config, baseMtime, force = false } = body ?? {};
  const errors = validateConfig(config);
  if (errors.length) return [422, { errors }];
  const mtime = await mtimeOf();
  if (!force && mtime !== baseMtime) return [409, { mtime, config: JSON.parse(await readFile(CONFIG, "utf8")) }];
  await writeFile(CONFIG, JSON.stringify(config, null, 2) + "\n");
  const result = await build();
  return [200, { saved: true, mtime: await mtimeOf(), build: result }];
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://x");
  try {
    if (pathname === "/api/palette") {
      // Only this machine's own pages: a page elsewhere that points its own name at 127.0.0.1 still
      // sends that name, so it is refused (DNS rebinding).
      if (!/^(127\.0\.0\.1|localhost|\[::1\]):\d+$/.test(request.headers.host ?? "")) return send(response, 403, { errors: ["Open the editor at http://127.0.0.1:" + PORT + "/palette-editor/."] });
      if (request.method === "GET") {
        return send(response, 200, { config: JSON.parse(await readFile(CONFIG, "utf8")), mtime: await mtimeOf() });
      }
      if (request.method === "PUT") {
        const body = await readBody(request);
        const [status, answer] = await (queue = queue.then(() => save(body), () => save(body)));
        return send(response, status, answer);
      }
      return send(response, 405, { errors: ["Use GET or PUT."] });
    }
    if (request.method !== "GET" && request.method !== "HEAD") return send(response, 405, { errors: ["Only GET is served here."] });
    serveFile(ROOT, request, response);
  } catch (error) {
    send(response, error.status ?? 500, { errors: [error.message] });
  }
});

server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${PORT} is taken. Start with --port and another number.` : error.message);
  process.exit(1);
});
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Palette editor: http://127.0.0.1:${PORT}/palette-editor/`);
  console.log(`It saves to ${CONFIG.slice(ROOT.length + 1)} and rebuilds the tokens. Stop with Ctrl+C.`);
});
