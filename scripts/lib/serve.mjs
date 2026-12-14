// Serves the repository's files over HTTP, for the test runner and the palette editor. No dependencies.

import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

export const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };

/** Answers a GET for a file under `root`, never above it. A folder serves its index.html. */
export function serveFile(root, request, response) {
  let path = normalize(join(root, decodeURIComponent(new URL(request.url, "http://x").pathname)));
  if (path.startsWith(root) && existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!path.startsWith(root) || !existsSync(path) || !statSync(path).isFile()) {
    response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream", "Cache-Control": "no-store" });
  response.end(readFileSync(path));
}
