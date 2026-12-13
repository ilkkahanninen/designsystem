// A small markdown renderer for the READMEs in this repository. It is not a general one: it covers
// what those files use, and build-docs.mjs fails loudly on anything it can't place.
//
//   headings, paragraphs, nested lists, tables, fenced code, inline code, bold, emphasis, links,
//   and HTML comments on a line of their own (handed to the caller as markers)
//
// Prose gets its typographic finish here (P13.6): straight quotes become real ones. Code is left alone.

export const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escapeAttr = (s) => escapeHtml(s).replace(/"/g, "&quot;");

// The same slug GitHub gives a heading, so the READMEs' own #anchors keep working.
export const slug = (text) =>
  text.toLowerCase().replace(/`/g, "").replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/ /g, "-");

const OPENS_AFTER = /[\s([{/\u0000-]/;
function finish(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c !== '"' && c !== "'") { out += c; continue; }
    const before = text[i - 1];
    const opening = before === undefined || OPENS_AFTER.test(before);
    out += c === '"' ? (opening ? "“" : "”") : opening && /\S/.test(text[i + 1] ?? "") ? "‘" : "’";
  }
  return out;
}

// Inline markdown to HTML. Code spans and links are set aside first, so nothing inside them is touched.
export function inline(text, ctx) {
  const kept = [];
  const keep = (html) => `\u0000${kept.push(html) - 1}\u0000`;
  let s = text.replace(/`([^`]+)`/g, (_, code) => keep(`<code>${escapeHtml(code)}</code>`));
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => keep(`<a href="${escapeAttr(ctx.link(href))}">${emphasis(label)}</a>`));
  s = emphasis(s);
  return s.replace(/\u0000(\d+)\u0000/g, (_, n) => kept[Number(n)].replace(/\u0000(\d+)\u0000/g, (__, m) => kept[Number(m)]));
}
function emphasis(s) {
  return escapeHtml(finish(s))
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, "$1<em>$2</em>");
}

// Splits a table row on the pipes that are not inside a code span.
function cells(row) {
  const out = [];
  let cell = "", inCode = false;
  const body = row.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === "`") inCode = !inCode;
    if (c === "\\" && body[i + 1] === "|") { cell += "|"; i++; continue; }
    if (c === "|" && !inCode) { out.push(cell.trim()); cell = ""; continue; }
    cell += c;
  }
  out.push(cell.trim());
  return out;
}

const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
const indentOf = (line) => line.match(/^\s*/)[0].length;

// ctx: { shift, link(href), id(slug, text, level), comment(text), tableCell({ headers, column, text, html }), headings: [] }
export function render(source, ctx) {
  return blocks(source.replace(/\r\n/g, "\n").split("\n"), ctx);
}

function blocks(lines, ctx) {
  let out = "";
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;

    if ((m = line.match(/^```\s*(\w*)\s*$/))) {
      const body = [];
      for (i++; i < lines.length && !/^```\s*$/.test(lines[i]); i++) body.push(lines[i]);
      i++;
      out += `<pre class="ref-code"${m[1] ? ` data-language="${m[1]}"` : ""} tabindex="0"><code>${escapeHtml(body.join("\n"))}</code></pre>\n`;
      continue;
    }

    if ((m = line.match(/^<!--\s*(.*?)\s*-->\s*$/))) {
      out += ctx.comment(m[1]) ?? "";
      i++;
      continue;
    }

    if ((m = line.match(/^(#{1,6})\s+(.*?)\s*$/))) {
      const level = Math.min(6, m[1].length + ctx.shift);
      const id = ctx.id(slug(m[2]), m[2], level);
      out += `<h${level} id="${escapeAttr(id)}">${inline(m[2], ctx)}</h${level}>\n`;
      i++;
      continue;
    }

    if (line.startsWith("|") && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? "")) {
      const headers = cells(line);
      const align = cells(lines[i + 1]).map((c) => (/^-+:$/.test(c) ? "end" : ""));
      const rows = [];
      for (i += 2; i < lines.length && lines[i].startsWith("|"); i++) rows.push(cells(lines[i]));
      const cell = (tag, text, column) => {
        const html = ctx.tableCell({ headers, column, text, html: inline(text, ctx), header: tag === "th" });
        return `<${tag}${tag === "th" ? ' scope="col"' : ""}${align[column] ? ' class="ds-table__num"' : ""}>${html}</${tag}>`;
      };
      out += `<div class="ds-table-scroll" tabindex="0" role="group" aria-label="${escapeAttr(finish(headers.join(", ").replace(/[`*]/g, "")))}"><table class="ds-table ds-table--wrap ds-table--flush">\n<thead><tr>${headers.map((h, c) => cell("th", h, c)).join("")}</tr></thead>\n<tbody>\n` +
        rows.map((r) => `<tr>${headers.map((_, c) => cell("td", r[c] ?? "", c)).join("")}</tr>`).join("\n") + `\n</tbody></table></div>\n`;
      continue;
    }

    if ((m = line.match(LIST_ITEM))) {
      const base = m[1].length;
      const ordered = /\d/.test(m[2]);
      const items = [];
      while (i < lines.length) {
        const first = lines[i].match(LIST_ITEM);
        if (!first || first[1].length !== base) break;
        const content = base + first[2].length + 1;
        const body = [first[3]];
        for (i++; i < lines.length; i++) {
          const next = lines[i];
          if (!next.trim()) {
            // A blank line stays in the item only when what follows is indented under it.
            let j = i + 1;
            while (j < lines.length && !lines[j].trim()) j++;
            if (j < lines.length && indentOf(lines[j]) > base) { body.push(""); continue; }
            break;
          }
          if (indentOf(next) <= base) break;
          body.push(next.slice(Math.min(content, indentOf(next))));
        }
        items.push(blocks(body, ctx).trim().replace(/^<p>([\s\S]*?)<\/p>/, "$1"));
      }
      const tag = ordered ? "ol" : "ul";
      out += `<${tag}>\n${items.map((item) => `<li>${item}</li>`).join("\n")}\n</${tag}>\n`;
      continue;
    }

    // The first line always belongs to the paragraph, so a line no rule above took can't stall the loop.
    const para = [lines[i++].trim()];
    for (; i < lines.length && lines[i].trim() && !/^(```|#{1,6}\s|<!--|\|)/.test(lines[i]) && !LIST_ITEM.test(lines[i]); i++) para.push(lines[i].trim());
    out += `<p>${inline(para.join(" "), ctx)}</p>\n`;
  }
  return out;
}
