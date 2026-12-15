#!/usr/bin/env node
// Builds the reference page. No dependencies.
//
// Reads   docs/intro.md, tokens/README.md, icons/README.md, components/README.md, docs/screens.md
//         and the example fragments their markers name:
//           <!-- example: button -->   the file examples/button.html beside that markdown file
//           <!-- screen: tools -->     a frame showing docs/examples/tools.html
// Checks  - every marker names a file that exists, and every fragment is used
//         - every link leads somewhere: an id on the page, or a file in the repository
//         - no id is used twice
// Writes  docs/index.html
//
// The markdown files stay the source: edit them, not the page. Fragments are inlined into
// docs/index.html, so paths inside them are written relative to docs/.
//
// Usage:  node scripts/build-docs.mjs           build, or exit 1 and write nothing if a check fails
//         node scripts/build-docs.mjs --check   run the checks only, and fail if docs/index.html is out of date

import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname, relative, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { render, inline, escapeHtml } from "./lib/markdown.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "index.html");
const CHECK_ONLY = process.argv.includes("--check");
const TITLE = "Design system reference";

// The parts of the page, in order. `shift` moves heading levels down: a README's "#" becomes an h2.
// `prefix` keeps heading ids apart where two files have a section of the same name.
const PARTS = [
  { file: "docs/intro.md", shift: 0, prefix: "", id: "top" },
  { file: "tokens/README.md", shift: 1, prefix: "tokens-", id: "tokens" },
  { file: "icons/README.md", shift: 1, prefix: "icons-", id: "icons" },
  { file: "components/README.md", shift: 1, prefix: "", id: "components" },
  { file: "docs/screens.md", shift: 1, prefix: "", id: "example-screens" },
];
const SCREENS = {
  layout: { src: "examples/layout.html", title: "Layout screen" },
  page: { src: "examples/page.html", title: "Page screen" },
  tools: { src: "examples/tools.html", title: "Tool screen" },
  plain: { src: "examples/plain.html", title: "Plain HTML screen" },
};
const ACCENTS = Object.keys(JSON.parse(await readFile(join(ROOT, "tokens/palette.config.json"), "utf8")).accents);

const errors = [];
const partOf = new Map(PARTS.map((p) => [p.file, p]));
const toc = [];
const usedFragments = new Set();
const pageLinks = []; // [#id, where] to check once every id is known
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="../dist/icons.svg#${name}"/></svg>`;
const sprite = await readFile(join(ROOT, "dist", "icons.svg"), "utf8");
const spriteIds = new Set([...sprite.matchAll(/<symbol[^>]*\sid="([^"]+)"/g)].map((m) => m[1]));

function renderPart(part) {
  const dir = dirname(part.file);
  const ctx = {
    shift: part.shift,
    headings: [],
    id(slug, text, level) {
      const id = level === part.shift + 1 ? part.id : part.prefix + slug;
      if (level <= 3 && id !== "top") toc.push({ level, id, text });
      return id;
    },
    link(href) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(href)) return href;
      const [address, fragment = ""] = href.split("#");
      // A query, such as a screen's settings, is kept on the link. The file is what must exist.
      const [path, query = ""] = address.split("?");
      const target = path ? posix.normalize(posix.join(dir, path)) : part.file;
      if (partOf.has(target)) {
        // A link into one of the files on this page becomes a link within the page.
        const to = partOf.get(target);
        const id = fragment ? to.prefix + fragment : to.id;
        pageLinks.push([id, `${part.file}: ${href}`]);
        return "#" + id;
      }
      if (target === "docs/index.html") {
        pageLinks.push([fragment || "top", `${part.file}: ${href}`]);
        return "#" + (fragment || "top");
      }
      if (!existsSync(join(ROOT, target))) errors.push(`${part.file}: link to ${href}, but ${target} doesn't exist`);
      return posix.relative("docs", target) + (query ? "?" + query : "") + (fragment ? "#" + fragment : "");
    },
    comment(text) {
      let m;
      if ((m = text.match(/^example:\s*([a-z0-9-]+)$/))) {
        const file = posix.join(dir === "docs" ? "components" : dir, "examples", `${m[1]}.html`);
        if (!fragments.has(file)) { errors.push(`${part.file}: <!-- ${text} --> names ${file}, which doesn't exist`); return ""; }
        usedFragments.add(file);
        return `<div class="ref-example" data-example="${m[1]}">\n${fragments.get(file).trim()}\n</div>\n`;
      }
      if ((m = text.match(/^screen:\s*([a-z0-9-]+)$/))) {
        const screen = SCREENS[m[1]];
        if (!screen || !existsSync(join(ROOT, "docs", screen.src))) { errors.push(`${part.file}: <!-- ${text} --> names a screen that doesn't exist`); return ""; }
        return `<div class="ref-screen">\n<iframe src="${screen.src}" title="${screen.title}" loading="lazy"></iframe>\n` +
          `<p class="caption"><a href="${screen.src}">Open the ${screen.title.toLowerCase()} in its own window</a></p>\n</div>\n`;
      }
      return ""; // any other comment is a note for the markdown's editors
    },
    tableCell({ headers, column, text, html, header }) {
      // The icon concepts table shows each icon beside its name.
      if (!header && headers[0] === "Concept" && headers[column] === "Icon") {
        const name = text.replace(/`/g, "");
        if (!spriteIds.has(name)) { errors.push(`${part.file}: the concepts table names the icon "${name}", which is not in dist/icons.svg`); return html; }
        return `<span class="ref-icon-cell">${icon(name)}${html}</span>`;
      }
      return html;
    },
  };
  return render(part.source, ctx);
}

// ---------------------------------------------------------------- read

const fragments = new Map();
for (const dir of ["components/examples", "tokens/examples"]) {
  for (const name of (await readdir(join(ROOT, dir))).filter((f) => f.endsWith(".html")).sort()) {
    fragments.set(posix.join(dir, name), await readFile(join(ROOT, dir, name), "utf8"));
  }
}
for (const part of PARTS) part.source = await readFile(join(ROOT, part.file), "utf8");

// ---------------------------------------------------------------- render

const sections = PARTS.map((part) => `<section class="ref-part" aria-labelledby="${part.id}">\n${renderPart(part)}</section>`);

for (const file of fragments.keys()) if (!usedFragments.has(file)) errors.push(`${file} is not used: add its marker to a README, or delete it`);

// The contents list: the parts, and the sections of each.
let contents = "";
let open = false;
for (const { level, id, text } of toc) {
  const label = inline(text, { link: (h) => h });
  if (level === 2) {
    contents += `${open ? "</ul></li>\n" : ""}<li><a href="#${id}">${label}</a><ul>\n`;
    open = true;
  } else contents += `<li><a href="#${id}">${label}</a></li>\n`;
}
contents += open ? "</ul></li>\n" : "";

const switchGroup = (key, label, options) =>
  `<span class="ref-switch"><span id="l-${key}">${label}</span>` +
  `<span class="ref-switch__options" role="group" aria-labelledby="l-${key}" data-switch="${key}">` +
  options.map(([value, text]) => `<button type="button" data-v="${value}">${text}</button>`).join("") + `</span></span>`;

const html = `<!DOCTYPE html>
<!-- Generated by scripts/build-docs.mjs from the READMEs. Do not edit by hand. -->
<html lang="en" data-theme="light" data-density="comfortable">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${TITLE}</title>
<link rel="stylesheet" href="../dist/tokens.css">
<link rel="stylesheet" href="../dist/accents/${ACCENTS[0]}.css" id="accent-css">
<link rel="stylesheet" href="../fonts/fonts.css">
<link rel="stylesheet" href="../dist/components.css">
<link rel="stylesheet" href="reference.css">
</head>
<body>
<a class="ref-skip" href="#main">Skip to content</a>
<header class="ref-header" data-theme="dark">
  <a class="ref-header__title" href="#top">${TITLE}</a>
  <div class="ref-switches">
    ${switchGroup("theme", "Theme", [["light", "Light"], ["dark", "Dark"]])}
    ${switchGroup("density", "Density", [["comfortable", "Comfortable"], ["compact", "Compact"]])}
    <span class="ref-switch"><label for="accent">Accent</label>
      <select class="fit" id="accent">${ACCENTS.map((a) => `<option value="${a}">${a[0].toUpperCase() + a.slice(1)}</option>`).join("")}</select></span>
    <label><input type="checkbox" id="reduced"><span>Reduce motion</span></label>
  </div>
</header>
<div class="ref-layout">
<nav class="ref-contents" aria-labelledby="contents-title">
  <h2 class="ref-contents__title" id="contents-title">Contents</h2>
  <ul>
${contents}  </ul>
</nav>
<main class="ref-main" id="main" tabindex="-1">
${sections.join("\n")}
</main>
</div>
<div class="ref-status">
  <div data-ds-status>
    ${icon("info-circle").replace("<svg", '<svg data-tone="info"')}
    ${icon("circle-check").replace("<svg", '<svg data-tone="success"')}
    ${icon("alert-triangle").replace("<svg", '<svg data-tone="warning"')}
    ${icon("alert-circle").replace("<svg", '<svg data-tone="danger"')}
    <p role="status"></p>
    <p role="alert"></p>
  </div>
</div>
<pre id="json" hidden></pre>
<script type="module" src="reference.js"></script>
</body>
</html>
`;

// ---------------------------------------------------------------- check

// Markup shown as code is escaped except for its quotes: leave it out of the checks.
const live = html.replace(/<pre class="ref-code"[\s\S]*?<\/pre>/g, "").replace(/<code>[\s\S]*?<\/code>/g, "");
const ids = new Map();
for (const m of live.matchAll(/\sid="([^"]+)"/g)) ids.set(m[1], (ids.get(m[1]) ?? 0) + 1);
for (const [id, count] of ids) if (count > 1) errors.push(`the id "${id}" is used ${count} times`);
for (const [id, where] of pageLinks) if (!ids.has(id)) errors.push(`${where} leads to #${id}, which is not on the page`);
for (const m of live.matchAll(/href="#([^"]*)"/g)) if (m[1] && !ids.has(m[1])) errors.push(`a link leads to #${m[1]}, which is not on the page`);

if (errors.length) {
  console.error(`${errors.length} error(s):\n` + [...new Set(errors)].map((e) => "  ✗ " + e).join("\n"));
  process.exit(1);
}
const summary = `Reference: ${PARTS.length} markdown files, ${usedFragments.size} example fragments, ${Object.keys(SCREENS).length} screens, ${toc.length} sections, ${ids.size} ids, every link leads somewhere.`;
if (CHECK_ONLY) {
  const current = existsSync(OUT) ? await readFile(OUT, "utf8") : "";
  if (current !== html) {
    console.error("  ✗ docs/index.html is out of date: run node scripts/build-docs.mjs");
    process.exit(1);
  }
  console.log(summary);
  console.log("All checks pass (--check: nothing written).");
} else {
  await writeFile(OUT, html);
  console.log(summary);
  console.log(`Wrote ${relative(ROOT, OUT)} (${Math.round(html.length / 1024)} kB).`);
}
