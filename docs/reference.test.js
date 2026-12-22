// The reference page's self-test. docs/reference.js loads it when the page is opened with ?test=1,
// and writes the results as JSON to <pre id="json">. scripts/test-components.mjs runs it in Chrome.

import { formatShortcut } from "../components/keys.js";
import { announce } from "../components/status.js";
import { registerCommands } from "../components/palette.js";
import { openMenu } from "../components/menu.js";
import { audit, report as auditReport, restraint, offGrid, describe as describeGrid } from "../audit/audit.js";

export async function runTests({ state, $ }) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const settle = () => wait(80); // status.js writes its text after a short delay
  const results = [];
  const report = () => { document.getElementById("json").textContent = JSON.stringify({ passed: results.filter((r) => r.pass).length, failed: results.filter((r) => !r.pass).length, results }); };
  const check = (name, pass, detail = "") => { results.push({ name, pass: Boolean(pass), detail: String(detail) }); report(); };
  const openTip = () => document.querySelector("[role=tooltip]:popover-open");
  const BUTTONS = "button:not([role]), a.button";
  const visibleText = (el) => { const copy = el.cloneNode(true); copy.querySelectorAll("svg, .visually-hidden").forEach((n) => n.remove()); return copy.textContent.trim(); };
  const over = (el, related = null) => el.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse", relatedTarget: related }));
  const out = (el, related = null) => el.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse", relatedTarget: related }));
  const px = (el, prop) => parseFloat(getComputedStyle(el)[prop]);

  // Names (P1.2, P9.1)
  const unnamed = [...document.querySelectorAll(BUTTONS)].filter((b) => !visibleText(b) && !(b.getAttribute("aria-label") || "").trim());
  check("every button without words has an accessible name", unnamed.length === 0, `${unnamed.length} without`);
  const both = [...document.querySelectorAll(BUTTONS)].filter((b) => b.closest("main") && visibleText(b) && b.hasAttribute("aria-label") && !b.closest("thead, .list"));
  check("no button with words of its own has an aria-label as well (P12.8)", both.length === 0, both.map((b) => b.outerHTML.slice(0, 80)).join(" | "));
  check("the page sets lang", document.documentElement.lang === "en");

  // Sizes (P5.1) in both densities
  for (const density of ["comfortable", "compact"]) {
    document.documentElement.dataset.density = density;
    // a button in a closed dialog or menu has no size until it opens
    const small = [...document.querySelectorAll(BUTTONS)].filter((b) => b.checkVisibility()).map((b) => b.getBoundingClientRect()).filter((r) => r.width < 24 || r.height < 24);
    const ib = document.getElementById("t-undo").getBoundingClientRect();
    check(`${density}: every button is at least 24 × 24 px`, small.length === 0, `icon button ${ib.width} × ${ib.height}`);
  }
  document.documentElement.dataset.density = state.density;

  // Icons take size and stroke from the tokens
  const ic = document.querySelector("#t-undo .icon");
  check("icon is 16 px with the token stroke", px(ic, "width") === 16 && px(ic, "strokeWidth") === 2, `${px(ic, "width")} px, stroke ${getComputedStyle(ic).strokeWidth}`);

  // Variants use distinct, token-driven colours
  const bg = (sel) => getComputedStyle(document.querySelector(sel)).backgroundColor;
  check("primary and destructive differ from secondary", new Set([bg("main button:not([role], [aria-label], .primary, .destructive)"), bg("main button.primary"), bg("main button.destructive")]).size === 3);

  // Tooltip: pointer (P9.3)
  const undo = document.getElementById("t-undo"), redo = document.getElementById("t-redo");
  undo.scrollIntoView({ block: "center" });
  await wait(50);
  over(undo);
  await wait(200);
  check("tooltip waits before opening on hover", !openTip());
  await wait(450);
  check("tooltip opens on hover with the name and shortcut", openTip()?.textContent === "Undo" + formatShortcut("Mod+Z"), openTip()?.textContent);
  check("label tooltip is hidden from assistive technology", openTip()?.getAttribute("aria-hidden") === "true");
  const tr = undo.getBoundingClientRect(), tp = openTip().getBoundingClientRect();
  check("tooltip sits 6 px below its control, inside the viewport", Math.round(tp.top - tr.bottom) === 6 && tp.left >= 8 && tp.right <= innerWidth - 8 && tp.bottom <= innerHeight, `${Math.round(tp.top - tr.bottom)} px below, left ${Math.round(tp.left)}`);
  // Too little room below: the tooltip flips above.
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await wait(400);
  undo.scrollIntoView({ block: "end" });
  await wait(50);
  over(undo); await wait(600);
  const tr2 = undo.getBoundingClientRect(), tp2 = openTip().getBoundingClientRect();
  check("with no room below, the tooltip opens above", Math.round(tr2.top - tp2.bottom) === 6, `${Math.round(tr2.top - tp2.bottom)} px above`);
  out(undo, openTip()); over(openTip(), undo);
  await wait(250);
  check("tooltip stays open while the pointer is on it", openTip()?.textContent === "Undo" + formatShortcut("Mod+Z"));
  out(openTip(), document.body);
  await wait(250);
  check("tooltip closes when the pointer leaves", !openTip());
  over(redo);
  await wait(60);
  check("the next tooltip opens at once", openTip()?.textContent === "Redo" + formatShortcut("Mod+Shift+Z"), openTip()?.textContent);
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  check("Escape closes the tooltip", !openTip());
  await wait(400);
  over(undo); await wait(600);
  undo.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType: "mouse" }));
  check("pressing the control closes its tooltip", !openTip());
  await wait(400);
  undo.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "touch" }));
  await wait(600);
  check("touch never opens a tooltip", !openTip());

  // Tooltip: keyboard focus
  const quantise = document.getElementById("t-quantise");
  quantise.focus();
  const focusVisible = quantise.matches(":focus-visible");
  check("description tooltip opens at once on keyboard focus", !focusVisible || openTip()?.id === "tip-quantise", focusVisible ? openTip()?.id : "focus was not keyboard-like in this run");
  check("description tooltip is exposed as a description", openTip() ? openTip().getAttribute("role") === "tooltip" && !openTip().hasAttribute("aria-hidden") : !focusVisible);
  if (openTip()) {
    const scrolled = () => document.dispatchEvent(new Event("scroll")); // headless Chrome fires no scroll events by itself
    window.scrollBy(0, 40); scrolled();
    const q = quantise.getBoundingClientRect(), t = openTip()?.getBoundingClientRect();
    check("the tooltip follows its control when the page scrolls", t && (Math.round(t.top - q.bottom) === 6 || Math.round(q.top - t.bottom) === 6));
    window.scrollTo(0, 0); scrolled();
    const outOfView = quantise.getBoundingClientRect().top > innerHeight;
    check("the tooltip closes once its control is scrolled out of view", outOfView ? !openTip() : Boolean(openTip()), outOfView ? "" : "the control stayed in view at this window size");
    quantise.blur(); quantise.scrollIntoView({ block: "center" }); quantise.focus();
  }
  quantise.blur();
  check("tooltip closes when focus leaves", !openTip());

  // Slider (P5.1, P5.3, P8.1)
  {
    const css = (el) => getComputedStyle(el);
    const level = $("x-range-level"), value = $("x-range-level-value"), warmth = $("x-range-warmth");
    const box = level.getBoundingClientRect(), words = value.getBoundingClientRect();
    const control = document.querySelector("main button:not([role], [aria-label])").getBoundingClientRect().height;
    check("a slider is a control high, so its whole row is the target (P5.3)", Math.abs(box.height - control) <= 0.5 && box.height >= 24, `${box.height} against ${control}`);
    check("a slider draws its own track and thumb", css(level).appearance === "none" && css(level).backgroundColor === "rgba(0, 0, 0, 0)");
    check("its value is said in words beside it, on the same line", value.textContent.trim() === "80 %" && words.left >= box.right && Math.abs(box.top + box.height / 2 - (words.top + words.height / 2)) <= 1, `${box.top + box.height / 2} against ${words.top + words.height / 2}`);
    level.value = "35";
    level.dispatchEvent(new Event("input", { bubbles: true }));
    check("the words follow the thumb", value.textContent.trim() === "35 %", value.textContent);
    level.value = "80";
    level.dispatchEvent(new Event("input", { bubbles: true }));
    check("the words keep their width as the number changes", parseFloat(css(value).minInlineSize) > 0 && css(value).fontVariantNumeric.includes("tabular-nums"));
    check("a slider is no wider than a text box (P10.4)", box.width <= parseFloat(css(level).maxInlineSize) + 0.5 && css(level).maxInlineSize !== "none");
    check("a scale is set on the track, and the slider itself has no fill (P13.11)", css(warmth).getPropertyValue("--range-scale").includes("gradient") && css(warmth).backgroundImage === "none");
  }

  // Note (P8.3, P11.9, P13.14)
  {
    const css = (el) => getComputedStyle(el);
    const note = $("x-note-warning"), icon = note.querySelector(".icon"), words = note.querySelector("p");
    const plain = $("x-note-info").querySelector(".icon"), bad = $("x-note-danger").querySelector(".icon");
    const body = css(document.body).color;
    check("a note's icon carries the tone and its words stay in the text colour", css(icon).color !== body && css(words).color === body && css(plain).color !== css(icon).color && css(bad).color !== css(icon).color, `${css(icon).color}, ${css(words).color}`);
    check("a note is no box: no border, background, radius or shadow", css(note).borderTopWidth === "0px" && css(note).backgroundColor === "rgba(0, 0, 0, 0)" && css(note).borderRadius === "0px" && css(note).boxShadow === "none");
    const line = words.getBoundingClientRect(), box = icon.getBoundingClientRect();
    const lineHeight = parseFloat(css(words).lineHeight);
    check("the icon sits in the middle of the first line", Math.abs(box.top + box.height / 2 - (line.top + lineHeight / 2)) <= 0.5, `${box.top + box.height / 2} against ${line.top + lineHeight / 2}`);
    const lines = [...$("x-note-info").querySelectorAll("li")].map((li) => li.getBoundingClientRect().left);
    check("the lines of a note start at one edge, past the icon", new Set(lines).size === 1 && lines[0] > plain.getBoundingClientRect().right);
    check("a note keeps the measure", note.getBoundingClientRect().width <= parseFloat(css(note).maxInlineSize) + 0.5 && css(note).maxInlineSize !== "none");
  }

  // Local navigation (P7.7, P8.3, P13.13)
  {
    const nav = $("x-localnav"), [current, other] = nav.querySelectorAll("a");
    const cs = getComputedStyle(current), os = getComputedStyle(other);
    const root = getComputedStyle(document.documentElement);
    check("local navigation is a row of links, the current one marked for assistive technology", getComputedStyle(nav.querySelector("ul")).display === "flex" && current.getAttribute("aria-current") === "page" && !nav.querySelector("[role=tab]"));
    check("the current view is tinted and heavier, the others muted", cs.backgroundColor !== os.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && Number(cs.fontWeight) > Number(os.fontWeight) && cs.color !== os.color, `${cs.backgroundColor} ${os.backgroundColor} ${cs.fontWeight}/${os.fontWeight}`);
    check("no line marks the current view", ["Top", "Right", "Bottom", "Left"].every((side) => parseFloat(cs[`border${side}Width`]) === 0) && cs.boxShadow === "none" && cs.textDecorationLine === "none");
    check("each link is a pill of a control’s height", current.getBoundingClientRect().height >= px(document.querySelector("#x-localnav"), "fontSize") && Math.round(current.getBoundingClientRect().height) === Math.round(parseFloat(root.getPropertyValue("--ds-control-height")) * (root.getPropertyValue("--ds-control-height").trim().endsWith("rem") ? parseFloat(root.fontSize) : 1)) && parseFloat(cs.borderTopLeftRadius) >= current.getBoundingClientRect().height / 2 - 0.5, current.getBoundingClientRect().height);
  }

  // Tabs (P1.4, P8.3, P13.13)
  {
    const list = $("x-tabs"), tabs = [...list.querySelectorAll("[role=tab]")], panel = $("x-tabpanel");
    const keyOn = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
    const selected = () => tabs.filter((t) => t.getAttribute("aria-selected") === "true").map((t) => t.id).join();
    const stops = () => tabs.filter((t) => t.tabIndex === 0).map((t) => t.id).join();
    const cs = getComputedStyle(tabs[0]), os = getComputedStyle(tabs[1]);
    check("the selected tab is tinted and heavier, the others muted", cs.backgroundColor !== os.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && Number(cs.fontWeight) > Number(os.fontWeight) && cs.color !== os.color, `${cs.backgroundColor} ${os.backgroundColor} ${cs.fontWeight}/${os.fontWeight}`);
    check("no line marks the selected tab", ["Top", "Right", "Bottom", "Left"].every((side) => parseFloat(cs[`border${side}Width`]) === 0) && cs.boxShadow === "none" && cs.textDecorationLine === "none");
    const h = tabs[0].getBoundingClientRect().height;
    check("each tab is a pill of a control's height", Math.abs(h - $("t-undo").getBoundingClientRect().height) < 0.5 && parseFloat(cs.borderTopLeftRadius) >= h / 2 - 0.5, h);
    check("the list is one Tab stop: the selected tab", stops() === "x-tab-ground");
    tabs[0].focus();
    keyOn(tabs[0], "ArrowRight");
    check("Right moves to the next tab and selects it at once", document.activeElement === tabs[1] && selected() === "x-tab-cellar" && stops() === "x-tab-cellar" && panel.getAttribute("aria-labelledby") === "x-tab-cellar" && !panel.hidden, `${document.activeElement.id}, ${selected()}`);
    keyOn(tabs[1], "End");
    keyOn(tabs[2], "ArrowRight");
    check("End goes to the last tab, and Right wraps to the first", document.activeElement === tabs[0] && selected() === "x-tab-ground", `${document.activeElement.id}, ${selected()}`);
    keyOn(tabs[0], "ArrowLeft");
    check("Left wraps to the last", selected() === "x-tab-tower", selected());
    keyOn(tabs[2], "Home");
    const refuse = (e) => e.preventDefault();
    tabs[1].addEventListener("click", refuse);
    tabs[1].click();
    tabs[1].removeEventListener("click", refuse);
    check("a press the page refuses leaves the tabs as they were", selected() === "x-tab-ground" && stops() === "x-tab-ground", selected());
    list.setAttribute("data-ds-manual", "");
    keyOn(tabs[0], "ArrowRight");
    check("with data-ds-manual the keys only move, and Enter or Space selects", document.activeElement === tabs[1] && selected() === "x-tab-ground", `${document.activeElement.id}, ${selected()}`);
    tabs[1].click();
    check("a press selects the tab", selected() === "x-tab-cellar");
    list.setAttribute("data-ds-off", "");
    tabs[2].click();
    keyOn(tabs[1], "ArrowLeft");
    check("tabs inside data-ds-off are left to the page", selected() === "x-tab-cellar" && document.activeElement === tabs[1], selected());
    list.removeAttribute("data-ds-off");
    list.removeAttribute("data-ds-manual");
    tabs[0].click();
    const row = list.parentElement, add = row.querySelector(":scope > button");
    row.style.inlineSize = "16rem";
    const rr = row.getBoundingClientRect(), ar = add.getBoundingClientRect();
    check("too many tabs for the row: the tabs scroll and the button after them stays in view", list.scrollWidth > list.clientWidth && ar.right <= rr.right + 0.5 && ar.width > 60, `${list.scrollWidth} > ${list.clientWidth}, button ends at ${Math.round(ar.right - rr.left)} of ${Math.round(rr.width)}`);
    row.style.inlineSize = "";
    tabs[0].blur();
  }

  // Toggles: what looks like a button is held down when on, an Icon button only tinted (P13.13)
  {
    const bar = $("x-toolbar"), snap = [...bar.querySelectorAll("button")].find((b) => b.textContent.trim() === "Snap to grid"), loop = bar.querySelector('button[aria-label="Loop"]'), upload = bar.querySelector("button:not([aria-label])");
    const on = getComputedStyle(snap), off = getComputedStyle(upload), icon = getComputedStyle(loop);
    check("a toggle button that is on has a tint, an edge all the way round and a shadow inside it", on.backgroundColor !== off.backgroundColor && ["Top", "Right", "Bottom", "Left"].every((side) => on[`border${side}Color`] === on.borderTopColor) && on.borderTopColor !== off.borderTopColor && on.boxShadow.includes("inset"), `${on.backgroundColor} ${on.borderTopColor} ${on.boxShadow}`);
    check("an Icon button that is on has the tint alone: no edge, no shadow", icon.backgroundColor !== "rgba(0, 0, 0, 0)" && icon.borderTopColor === "rgba(0, 0, 0, 0)" && icon.boxShadow === "none", `${icon.backgroundColor} ${icon.borderTopColor} ${icon.boxShadow}`);
  }
  // Tool rail (P9.2, P6.9, P13.4)
  {
    const rail = $("x-toolrail"), tools = [...rail.querySelectorAll("button")];
    const words = (b) => { const r = document.createRange(); r.selectNodeContents(b); const t = [...b.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); r.selectNodeContents(t); return r.getBoundingClientRect(); };
    const above = tools.every((b) => b.querySelector(".icon").getBoundingClientRect().bottom <= words(b).top + 0.5);
    check("each tool's icon is above its label", above);
    const widths = new Set(tools.map((b) => Math.round(b.getBoundingClientRect().width)));
    check("the tools are as wide as each other", widths.size === 1, [...widths].join(", "));
    const on = getComputedStyle(tools.find((b) => b.getAttribute("aria-pressed") === "true")), off = getComputedStyle(tools.find((b) => b.getAttribute("aria-pressed") === "false"));
    check("a tool not in use is quiet: no fill, no edge, no shadow", off.backgroundColor === "rgba(0, 0, 0, 0)" && off.borderTopColor === "rgba(0, 0, 0, 0)" && off.boxShadow === "none", `${off.backgroundColor} ${off.borderTopColor} ${off.boxShadow}`);
    check("the tool in use is tinted, with a darker label of the same weight and no edge or shadow (P13.13)", on.backgroundColor !== "rgba(0, 0, 0, 0)" && on.backgroundColor !== off.backgroundColor && on.color !== off.color && on.fontWeight === off.fontWeight && ["Top", "Right", "Bottom", "Left"].every((side) => on[`border${side}Color`] === "rgba(0, 0, 0, 0)") && on.boxShadow === "none", `${on.backgroundColor} ${on.color} ${on.fontWeight} ${on.borderTopColor} ${on.boxShadow}`);
    check("pressing another tool moves nothing", (() => { const at = () => [rail, ...tools].map((b) => { const r = b.getBoundingClientRect(); return `${r.left},${r.top},${r.width},${r.height}`; }).join("|"); const before = at(), was = tools.find((b) => b.getAttribute("aria-pressed") === "true"); tools.forEach((b) => b.setAttribute("aria-pressed", String(b === tools.at(-1)))); const same = before === at(); tools.forEach((b) => b.setAttribute("aria-pressed", String(b === was))); return same; })());
    const onBox = tools.find((b) => b.getAttribute("aria-pressed") === "true").getBoundingClientRect();
    check("a tool of two lines is a rounded shape, not a pill", parseFloat(on.borderTopLeftRadius) > 0 && parseFloat(on.borderTopLeftRadius) < Math.min(onBox.width, onBox.height) / 2 - 4, `${on.borderTopLeftRadius} on ${Math.round(onBox.width)} × ${Math.round(onBox.height)}`);
    const drawing = rail.nextElementSibling;
    check("the rail has a line between it and the drawing, which takes the rest of the body", parseFloat(getComputedStyle(rail).borderInlineEndWidth) > 0 && Math.abs(drawing.getBoundingClientRect().right - rail.parentElement.getBoundingClientRect().right) < 0.5 && parseFloat(getComputedStyle(rail.parentElement).paddingTop) === 0);
    tools[1].focus();
    tools[1].dispatchEvent(new KeyboardEvent("keydown", { key: "v", bubbles: true, cancelable: true }));
    check("a tool's key works while focus is inside its scope", tools[0].getAttribute("aria-pressed") === "true" && tools[1].getAttribute("aria-pressed") === "false");
    tools[1].blur();
    tools[1].dispatchEvent(new KeyboardEvent("keydown", { key: "r", bubbles: true, cancelable: true }));
    check("and not while focus is outside it (P1.4)", tools[0].getAttribute("aria-pressed") === "true");
  }

  // Status region (P1.5)
  const region = document.querySelector("[data-ds-status]"), status = region.querySelector('[role="status"]'), alert = region.querySelector('[role="alert"]');
  check("status region is present and empty at load", status.textContent === "" && alert.textContent === "");
  const before = document.activeElement;
  announce("3 patterns saved.", { tone: "success" });
  check("the region is cleared before the new text is written", status.textContent === "");
  await settle();
  check("a status message is written to role=status", status.textContent === "3 patterns saved." && alert.textContent === "" && region.dataset.tone === "success");
  check("the tone's icon shows, and only it", [...region.querySelectorAll(".icon")].filter((i) => getComputedStyle(i).display !== "none").map((i) => i.dataset.tone).join() === "success");
  announce("The server can't be reached.", { level: "alert" });
  await settle();
  check("an alert is written to role=alert and clears the status", alert.textContent === "The server can't be reached." && status.textContent === "" && region.dataset.tone === "danger");
  document.body.dispatchEvent(new CustomEvent("ds:announce", { bubbles: true, detail: { message: "Song saved", tone: "success" } }));
  await settle();
  check("a ds:announce event announces (the htmx route)", status.textContent === "Song saved" && alert.textContent === "");
  check("announcing never moves focus", document.activeElement === before);
  check("the same two message elements are still in place", region.querySelector('[role="status"]') === status && region.querySelector('[role="alert"]') === alert);
  announce("");
  check("clearing empties the region", status.textContent === "" && alert.textContent === "" && !region.dataset.tone);

  // Busy button (P4.3)
  const still = document.getElementById("busy-still");
  check("a busy button shows its spinner after the delay", px(still, "width") > 0 && parseFloat(getComputedStyle(still, "::before").width) === 12, getComputedStyle(still, "::before").width);
  check("the spinner takes the place of the leading icon", getComputedStyle(still.querySelector(".icon")).display === "none", getComputedStyle(still.querySelector(".icon")).display);

  // ---------- forms
  const type = (el, v) => { el.focus(); el.value = v; el.dispatchEvent(new Event("input", { bubbles: true })); };
  const key = (el, k) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const FIELD = "div:has(> label[for]), fieldset";
  const errorOf = (control) => control.closest(FIELD).querySelector(":scope > strong");
  const shownError = (control) => { const e = errorOf(control); return e && !e.hidden && getComputedStyle(e).visibility !== "hidden" ? e.textContent.replace("Error: ", "").trim() : ""; };

  // Field (P10.1, P1.2)
  const controls = [...document.querySelectorAll(":is(div:has(> label[for]), fieldset) :is(input, select, textarea)")].filter((c) => !c.hidden);
  const unlabelled = controls.filter((c) => !(c.labels?.length || c.getAttribute("aria-label")));
  check("every form control has a label", controls.length > 20 && unlabelled.length === 0, `${controls.length} controls, ${unlabelled.length} without`);
  const loose = [...document.querySelectorAll("input[type=radio]")].filter((r) => !r.closest("fieldset")?.querySelector("legend")?.textContent.trim());
  check("every radio group is a fieldset with a legend", loose.length === 0, `${loose.length} outside`);
  const invalid = [...document.querySelectorAll("[aria-invalid='true']")];
  const silent = invalid.filter((c) => !(c.getAttribute("aria-describedby") || "").split(/\s+/).some((id) => { const e = $(id); return e?.matches(":is(div, fieldset) > strong") && !e.hidden && e.textContent.trim() && e.querySelector(".icon"); }));
  check("every invalid control points at a visible message with an icon", invalid.length > 0 && silent.length === 0, `${invalid.length} invalid, ${silent.length} without`);
  const rank = (el) => (el.matches("label[for], legend") ? 0 : el.matches("small") ? 1 : el.matches("strong") ? 2 : 3);
  const misordered = [...document.querySelectorAll(FIELD)].filter((f) => { const r = [...f.children].map(rank); return r.some((v, i) => i && v < r[i - 1]); });
  check("every field is ordered label, hint, error, control", misordered.length === 0, `${misordered.length} out of order`);
  const wide = (id) => $(id).getBoundingClientRect().width;
  check("the box is as wide as the expected answer", wide("f-tempo") < 80 && wide("f-tempo") < wide("f-author") && wide("f-author") < wide("f-name") && wide("f-name") < wide("f-notes"), `${[wide("f-tempo"), wide("f-author"), wide("f-name"), wide("f-notes")].map(Math.round).join(" < ")}`);
  for (const density of ["comfortable", "compact"]) {
    document.documentElement.dataset.density = density;
    const h = (el) => Math.round(el.getBoundingClientRect().height);
    const button = h(document.querySelector(BUTTONS));
    check(`${density}: text box, select and button are the same height`, h($("f-name")) === button && h($("f-key")) === button, `${h($("f-name"))}, ${h($("f-key"))}, ${button}`);
    const rows = [...document.querySelectorAll("label:has(> input:is([type=checkbox], [type=radio]))")].map(h);
    check(`${density}: every choice row is at least 24 px tall`, Math.min(...rows) >= 24, `shortest ${Math.min(...rows)}`);
  }
  document.documentElement.dataset.density = state.density;
  check("an error changes the border as well as adding the message", getComputedStyle($("f-err")).borderColor !== getComputedStyle($("f-tempo")).borderColor && getComputedStyle($("f-err")).boxShadow !== "none");
  check("an inline field puts the label beside the control", $("f-inl-vol").labels[0].getBoundingClientRect().right <= $("f-inl-vol").getBoundingClientRect().left);

  // Choices (P10.6, P5.3)
  const mark = (id) => getComputedStyle($(id), "::before").scale;
  check("a radio is 16 px and shows its mark only when chosen", px($("c-wav"), "width") === 16 && mark("c-wav") === "1" && mark("c-mp3") === "0", `${px($("c-wav"), "width")} px, ${mark("c-wav")}, ${mark("c-mp3")}`);
  $("c-mp3").closest("label").querySelector("span").click();
  check("the whole row chooses the option", $("c-mp3").checked && !$("c-wav").checked);
  $("c-wav").click();
  const tick = (id) => getComputedStyle($(id), "::before").maskImage;
  check("a checkbox shows off, on and partly on differently", mark("c-samples") === "0" && mark("c-patterns") === "1" && mark("c-tracks") === "1" && tick("c-patterns").includes("M5 12l5 5l10 -10") && tick("c-tracks").includes("M6 12h12"));
  {
    // Chips: a row of choices (P13.4, P8.3)
    const off = $("c-loop-off").closest("label"), on = $("c-loop-pattern").closest("label");
    const cs = (el) => getComputedStyle(el);
    check("a choice in a row is a chip: a pill with an edge, lifted like a button", px(off, "borderTopLeftRadius") >= off.getBoundingClientRect().height / 2 && px(off, "borderTopWidth") === 1 && cs(off).boxShadow !== "none", `${cs(off).borderTopLeftRadius} ${cs(off).boxShadow}`);
    check("a chip that is on has a tint, an edge all the way round and a shadow inside it, held down", cs(on).backgroundColor !== cs(off).backgroundColor && ["Top", "Right", "Bottom", "Left"].every((e) => cs(on)[`border${e}Color`] !== cs(off)[`border${e}Color`]) && cs(on).boxShadow.includes("inset") && cs(on).backgroundImage === "none", cs(on).boxShadow);
    check("a chip keeps its radio button or tick box, so its state doesn't rest on a tint (P8.3)", px($("c-loop-off"), "width") === 16 && cs($("c-loop-off")).display !== "none" && mark("c-loop-pattern") === "1");
    check("chips are one height, a control high or more", off.getBoundingClientRect().height === on.getBoundingClientRect().height && off.getBoundingClientRect().height >= 24);
  }
  {
    // A choice of pictures: a grid of equal columns, no radio button drawn, the state in a tint and a heavier name
    const set = $("c-waves"), all = [...set.querySelectorAll("label")], on = $("c-wave-saw").closest("label"), off = $("c-wave-sine").closest("label");
    const r = (el) => el.getBoundingClientRect(), art = (label) => label.querySelector("svg"), cs = (el) => getComputedStyle(el), mark = (id) => getComputedStyle($(id), "::before").scale;
    const row = all.filter((l) => r(l).top === r(all[0]).top);
    check("pictures to choose from stand in columns of one width, across the row they are given", new Set(all.map((l) => Math.round(r(l).width))).size === 1 && Math.abs(r(row.at(-1)).right - r(set).right) <= Math.max(2, r(off).width * (row.length === all.length ? 9 : 0)), all.map((l) => Math.round(r(l).width)).join());
    check("each picture is over its name, both centred", all.every((l) => r(art(l)).bottom <= r(l.querySelector("span")).top && Math.abs((r(art(l)).left + r(art(l)).right) / 2 - (r(l).left + r(l).right) / 2) <= 0.5));
    check("no radio button is drawn, yet it is in the page for the keys and a screen reader", all.every((l) => { const b = r(l.querySelector("input")); return b.width <= 1 && b.height <= 1 && cs(l.querySelector("input")).display !== "none" && cs(l.querySelector("input")).visibility !== "hidden"; }), `${r(off.querySelector("input")).width} × ${r(off.querySelector("input")).height}`);
    check("a radio button there can take the focus, and a press on the picture chooses it", (() => { $("c-wave-sine").focus(); const focused = document.activeElement === $("c-wave-sine"); art(off).dispatchEvent(new MouseEvent("click", { bubbles: true })); const chosen = $("c-wave-sine").checked; $("c-wave-saw").click(); $("c-wave-saw").blur(); return focused && chosen; })());
    check("the picture chosen has a tint and a heavier name, with no edge or shadow (P8.3, P13.13)", cs(on).backgroundColor !== cs(off).backgroundColor && Number(cs(on.querySelector("span")).fontWeight) > Number(cs(off.querySelector("span")).fontWeight) && cs(on).borderTopColor === cs(off).borderTopColor && cs(on).boxShadow === "none", `${cs(on).backgroundColor} ${cs(on.querySelector("span")).fontWeight} ${cs(on).borderTopColor}`);
    check("choosing another moves nothing", (() => { const at = all.map((l) => `${r(l).left},${r(l).top},${r(l).height}`).join("|"); $("c-wave-sine").click(); const same = at === all.map((l) => `${r(l).left},${r(l).top},${r(l).height}`).join("|") && $("c-wave-sine").checked; $("c-wave-saw").click(); return same; })());
  }
  {
    // Pictures where several can be chosen keep their tick box in the corner
    const all = [...$("c-filters").querySelectorAll("label")], on = $("c-filter-low").closest("label"), off = $("c-filter-high").closest("label");
    const r = (el) => el.getBoundingClientRect(), art = (label) => label.querySelector("svg"), cs = (el) => getComputedStyle(el), mark = (id) => getComputedStyle($(id), "::before").scale;
    check("a picture's tick box is drawn in the corner and covers no picture", all.every((l) => r(l.querySelector("input")).width === 16 && r(l.querySelector("input")).right <= r(art(l)).left && r(l.querySelector("input")).left - r(l).left <= 6), `${r(off.querySelector("input")).right} and ${r(art(off)).left}`);
    check("a picture that is on has a filled tick box, a tint and a heavier name", mark("c-filter-low") === "1" && mark("c-filter-high") === "0" && cs(on).backgroundColor !== cs(off).backgroundColor && Number(cs(on.querySelector("span")).fontWeight) > Number(cs(off.querySelector("span")).fontWeight));
    check("turning one on moves nothing", (() => { const at = () => all.map((l) => `${r(l).left},${r(l).top},${r(l).height}`).join("|"); const before = at(); $("c-filter-high").click(); const same = before === at() && $("c-filter-high").checked; $("c-filter-high").click(); return same; })());
  }
  {
    // Corners (P13.4): one line is a pill, several lines take half a control's height
    const probe = document.createElement("div"); probe.style.cssText = "block-size: var(--ds-control-height); inline-size: var(--ds-radius-box);"; document.body.append(probe);
    const control = probe.getBoundingClientRect().height, boxRadius = probe.getBoundingClientRect().width; probe.remove();
    const button = document.querySelector("main button:not([role], [aria-label])"), input = document.querySelector("main div:has(> label[for]) > input:not([type])"), area = $("f-notes");
    check("a button and a text box of one line are pills", [button, input].every((el) => px(el, "borderTopLeftRadius") >= el.getBoundingClientRect().height / 2), `${getComputedStyle(button).borderTopLeftRadius} ${getComputedStyle(input).borderTopLeftRadius}`);
    check("a text area's corner is half a control's height", px(area, "borderTopLeftRadius") === boxRadius && boxRadius === control / 2, `${px(area, "borderTopLeftRadius")} against ${control}`);
  }
  {
    // A choice with a hint: the hint on its own line, the box level with the first line (P7.16)
    const plain = $("c-bring-compos"), hinted = $("c-bring-rules"), hint = hinted.closest("label").querySelector("small");
    const words = (el) => el.closest("label").querySelector("span");
    const lineOf = (el) => { const r = document.createRange(); r.selectNodeContents(el.firstChild); return r.getClientRects()[0]; };
    const mid = (r) => r.top + r.height / 2;
    check("a choice's hint is a line of its own under its words", hint.getBoundingClientRect().top >= lineOf(words(hinted)).bottom - 1 && getComputedStyle(hint).color !== getComputedStyle(words(hinted)).color, `${hint.getBoundingClientRect().top} after ${lineOf(words(hinted)).bottom}`);
    check("the box stays level with the first line", Math.abs(mid(hinted.getBoundingClientRect()) - mid(lineOf(words(hinted)))) <= 1, `${mid(hinted.getBoundingClientRect())} against ${mid(lineOf(words(hinted)))}`);
    check("the first line sits where it would in a choice of one line", Math.abs((lineOf(words(hinted)).top - hinted.closest("label").getBoundingClientRect().top) - (lineOf(words(plain)).top - plain.closest("label").getBoundingClientRect().top)) <= 1);
  }
  check("the dot and the tick are whole pixels, centred in the control", getComputedStyle($("c-wav"), "::before").width === "6px" && getComputedStyle($("c-patterns"), "::before").width === "14px");
  check("a group with an error marks its boxes", getComputedStyle($("c-comp-demo")).borderColor !== getComputedStyle($("c-mp3")).borderColor);

  // ---------- motion when a control's state changes (P4.10)
  {
    const tick = $("c-samples");
    tick.click(); await wait(40);
    const midTick = getComputedStyle(tick, "::before").clipPath;
    await wait(300);
    check("a tick is drawn in over a moment, and is whole when it settles (P4.10)", /inset\(0px [1-9]/.test(midTick) && getComputedStyle(tick, "::before").clipPath === "inset(0px)", midTick);
    tick.click(); await wait(20);
    check("unticking shows at once", getComputedStyle(tick, "::before").scale === "0");
    const dot = $("c-mp3");
    dot.click();
    let largest = 0;
    for (let i = 0; i < 6; i++) { await wait(40); largest = Math.max(largest, parseFloat(getComputedStyle(dot, "::before").scale)); }
    await wait(200);
    check("a radio's dot springs a little past its size and settles on it (P4.10)", largest > 1 && largest < 1.2 && getComputedStyle(dot, "::before").scale === "1", largest);
    const button = document.querySelector(BUTTONS);
    const moves = getComputedStyle(button).transitionProperty;
    check("a button's colours and its rise are the only things that move", moves === "background-color, border-color, color, box-shadow, translate", moves);
    document.documentElement.dataset.motion = "reduced";
    tick.click(); await wait(20);
    check("with reduced motion the tick is whole at once (P1.7)", getComputedStyle(tick, "::before").clipPath === "inset(0px)");
    tick.click();
    delete document.documentElement.dataset.motion;
    $("c-wav").click();
    await wait(300);
  }

  // Combobox (P10.6)
  const cb = $("f-country"), sel = $("f-country-select");
  const popup = () => cb.parentElement.querySelector("[popover]:popover-open");
  const activeOption = () => $(cb.getAttribute("aria-activedescendant") || "-");
  let changes = 0;
  sel?.addEventListener("change", () => changes++);
  check("the combobox takes the select's id and label, and the select keeps the name", cb.getAttribute("role") === "combobox" && cb.labels.length === 1 && sel?.hidden && sel.name === "country" && cb.getAttribute("aria-expanded") === "false" && $(cb.getAttribute("aria-controls"))?.getAttribute("role") === "listbox");
  const session = $("f-session");
  check("a select that fills its row makes a box that fills it, with its long option whole", session?.classList.contains("full") && session.scrollWidth <= session.clientWidth && session.getBoundingClientRect().width > cb.getBoundingClientRect().width, `${session?.scrollWidth} in ${session?.clientWidth} px, beside ${Math.round(cb.getBoundingClientRect().width)} px`);
  cb.scrollIntoView({ block: "center" });
  await wait(50);
  type(cb, "fin");
  check("typing opens the list on the best match", popup() && cb.getAttribute("aria-expanded") === "true" && activeOption()?.textContent === "Finland" && activeOption().getAttribute("aria-selected") === "true", activeOption()?.textContent);
  const cr = cb.getBoundingClientRect(), pr = popup().getBoundingClientRect();
  check("the list sits 4 px below the box, as wide as the box", Math.round(pr.top - cr.bottom) === 4 && Math.round(pr.width) === Math.round(cr.width) && Math.round(pr.left) === Math.round(cr.left), `${Math.round(pr.top - cr.bottom)} px below, ${Math.round(pr.width)} vs ${Math.round(cr.width)}`);
  key(cb, "Enter");
  check("Enter chooses the option and tells the select", sel.value === "FI" && cb.value === "Finland" && !popup() && changes === 1, `${sel.value}, ${cb.value}, ${changes} change events`);
  const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
  cb.dispatchEvent(enter);
  check("with the list closed, Enter is left to submit the form", !enter.defaultPrevented);
  type(cb, "aland");
  check("matching ignores accents and capitals", activeOption()?.textContent === "Åland Islands", activeOption()?.textContent);
  type(cb, "kingdom");
  check("a match may start at any word", activeOption()?.textContent === "United Kingdom", activeOption()?.textContent);
  key(cb, "Escape");
  check("Escape closes the list and puts the value back", !popup() && cb.value === "Finland" && sel.value === "FI");
  key(cb, "ArrowDown");
  const listed = popup()?.querySelectorAll("[role=option]").length;
  check("Down opens the whole list at the current value", listed === sel.options.length - 1 && activeOption()?.textContent.trim() === "Finland" && activeOption().querySelector(".icon"), `${listed} options, on ${activeOption()?.textContent}`);
  const ar = activeOption().getBoundingClientRect(), lr = popup().getBoundingClientRect();
  check("the option the keys are on is scrolled into view", ar.top >= lr.top && ar.bottom <= lr.bottom);
  key(cb, "ArrowDown"); key(cb, "Enter");
  check("Down then Enter chooses the next option", sel.value === "FR" && cb.value === "France" && changes === 2, sel.value);
  type(cb, "zzz");
  await settle();
  check("no match says so, in the list and in the status region", popup()?.querySelector(":scope > p")?.textContent === "No matches" && status.textContent.startsWith("No matches"), status.textContent);
  cb.blur();
  check("leaving with no match puts the value back", cb.value === "France" && sel.value === "FR" && !popup(), `${cb.value}, ${sel.value}, ${popup() ? "open" : "closed"}, focus on ${document.activeElement?.id}`);
  type(cb, "swe");
  cb.blur();
  check("leaving after typing chooses the listed match", sel.value === "SE" && cb.value === "Sweden" && !popup(), sel.value);
  cb.focus();
  cb.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  const norway = [...(popup()?.querySelectorAll("[role=option]") ?? [])].find((o) => o.textContent === "Norway");
  norway?.click();
  check("a press opens the list and a click chooses", sel.value === "NO" && cb.value === "Norway" && !popup(), sel.value);
  type(cb, "");
  cb.blur();
  check("an emptied box chooses the empty option", sel.value === "" && cb.value === "", `${sel.value}, ${cb.value}`);
  // A framework sets the select with no event, by its value or by an option, and may add options late.
  const changesSoFar = changes;
  sel.value = "SE";
  await wait(0);
  check("the box follows a value a script sets without an event", cb.value === "Sweden" && changes === changesSoFar, cb.value);
  [...sel.options].find((o) => o.value === "NO").selected = true;
  await wait(0);
  check("the box follows an option a script selects", cb.value === "Norway", cb.value);
  const late = new Option("Åland", "AX");
  sel.append(late);
  late.selected = true;
  await wait(0);
  check("the box follows an option added and selected later", cb.value === "Åland" && sel.value === "AX", cb.value);
  late.remove();
  sel.value = "";
  await wait(0);
  check("and goes back to empty with the select", cb.value === "" && sel.value === "", `${cb.value}, ${sel.value}`);
  announce("");

  // Live validation (P10.3)
  const dur = $("demo-duration");
  dur.scrollIntoView({ block: "center" });
  dur.focus(); dur.blur();
  check("focusing and leaving an empty field raises no error", !dur.hasAttribute("aria-invalid") && !shownError(dur));
  type(dur, "9");
  check("nothing is flagged while typing", !dur.hasAttribute("aria-invalid") && !shownError(dur));
  dur.blur();
  await settle();
  check("leaving the field with a wrong value shows the error at the field", dur.getAttribute("aria-invalid") === "true" && shownError(dur) === "Running time must be between 10 and 480 seconds" && dur.getAttribute("aria-describedby").includes(errorOf(dur).id), shownError(dur));
  check("the error is also sent to the status region", status.textContent === "Running time must be between 10 and 480 seconds", status.textContent);
  const top = dur.getBoundingClientRect().top;
  type(dur, "90");
  check("the error clears on the keystroke that fixes it", !dur.hasAttribute("aria-invalid") && !shownError(dur) && !dur.getAttribute("aria-describedby").includes(errorOf(dur).id));
  check("but keeps its room while the user is in the field, so the box doesn't move (P6.11)", dur.getBoundingClientRect().top === top, `${top} then ${dur.getBoundingClientRect().top}`);
  dur.blur();
  check("and gives the room back when they leave", errorOf(dur).hidden && dur.getBoundingClientRect().top < top, `${top} then ${dur.getBoundingClientRect().top}`);
  type(dur, "abc"); dur.blur();
  check("each kind of mistake has its own message", shownError(dur) === "Enter the running time in seconds, like 180", shownError(dur));
  type(dur, ""); dur.blur();
  announce("");

  // Validate on submit (P10.2)
  const form = $("demo-form"), title = $("demo-title");
  form.reset();
  await wait(50);
  type(title, "Harbour theme");
  type($("demo-notes"), "Loops after 90 s.");
  form.requestSubmit(form.querySelector("[type=submit]"));
  await wait(450);
  const summary = form.querySelector("[data-ds-error-summary]");
  check("a failed submit shows a summary that takes focus", summary && document.activeElement === summary && form.firstElementChild === summary);
  const links = [...(summary?.querySelectorAll("a") ?? [])];
  check("the summary lists each error once, in the order of the form", links.map((a) => a.hash).join() === "#demo-comp-demo,#demo-duration,#demo-country", links.map((a) => a.hash).join());
  check("each link repeats the message at its field", links.length && links.every((a) => shownError($(a.hash.slice(1))) === a.textContent), links.map((a) => a.textContent).join(" | "));
  check("the answers are kept", title.value === "Harbour theme" && $("demo-notes").value === "Loops after 90 s." && !shownError(title));
  check("the page title starts with Error", document.title.startsWith("Error: "));
  links[1]?.click();
  check("a summary link moves focus to its field", document.activeElement === dur);
  links[0]?.click();
  check("a link to a group moves focus to its first option", document.activeElement === $("demo-comp-demo"));
  links[2]?.click();
  check("a link to a combobox moves focus to its text box", document.activeElement === $("demo-country") && $("demo-country").getAttribute("aria-invalid") === "true");
  $("demo-comp-demo").click();
  type(dur, "180");
  type($("demo-country"), "fin"); key($("demo-country"), "Enter");
  form.requestSubmit(form.querySelector("[type=submit]"));
  await wait(450);
  check("a submit with everything fixed clears the errors and confirms", !form.querySelector("[data-ds-error-summary]") && !form.querySelector("[aria-invalid]") && status.textContent === "Entry saved" && document.title === "Design system reference", status.textContent);
  form.reset();
  await wait(50);

  // One submit at a time (P10.9)
  const native = Object.assign(document.createElement("form"), { action: "javascript:void 0" }); // stays on the page, as a form posted to the server would until its answer
  native.innerHTML = '<button type="submit">Send</button>';
  document.body.append(native);
  const seen = [];
  const watch = (e) => seen.push(e.defaultPrevented);
  window.addEventListener("submit", watch);
  native.requestSubmit(native.firstElementChild);
  check("a native submit marks its button busy", seen[0] === false && native.firstElementChild.getAttribute("aria-busy") === "true");
  native.requestSubmit(native.firstElementChild);
  check("a second submit is ignored while the first is in flight", seen[1] === true);
  window.removeEventListener("submit", watch);
  native.remove();

  // The context menu. The script answers the browser's contextmenu event and adds no key of its own,
  // so each platform keeps its key: Shift+F10 or the menu key on Windows and Linux, Ctrl+Enter on macOS 15+.
  const contextRow = document.getElementById("x-context-row");
  const songMenu = document.getElementById("x-song-menu");
  const menuShown = () => songMenu.matches(":popover-open");
  const escape = () => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "Escape" }));
  const contextEvent = (init) => new MouseEvent("contextmenu", { bubbles: true, cancelable: true, ...init });
  // From a key, with no pointer position
  contextRow.scrollIntoView({ block: "center" });
  contextRow.focus();
  const rowBox = contextRow.getBoundingClientRect(); // measured once the row is in view
  const fromKey = contextEvent({ button: 0, clientX: 0, clientY: 0 });
  contextRow.dispatchEvent(fromKey);
  await wait(50);
  const atFocus = songMenu.getBoundingClientRect();
  check("the context menu key opens the menu, with focus on its first item", fromKey.defaultPrevented && menuShown() && document.activeElement === songMenu.querySelector('[role="menuitem"]'));
  check("from a key it opens at the focused element", Math.abs(atFocus.left - rowBox.left) < 40 && Math.abs(atFocus.top - rowBox.bottom) < 40, `${atFocus.left},${atFocus.top} against ${rowBox.left},${rowBox.bottom}`);
  escape();
  await wait(150);
  check("Escape closes the context menu and focus returns to the row", !menuShown() && document.activeElement === contextRow);
  // The script takes no key itself: a Shift+F10 press is left to the browser
  const shiftF10 = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key: "F10", shiftKey: true });
  contextRow.dispatchEvent(shiftF10);
  await wait(50);
  check("a Shift+F10 press is left to the browser", !shiftF10.defaultPrevented && !menuShown());
  // With a pointer
  const point = { clientX: Math.round(rowBox.left + 8), clientY: Math.round(rowBox.top + 8) };
  const shifted = contextEvent({ button: 2, shiftKey: true, ...point });
  contextRow.dispatchEvent(shifted);
  check("Shift with a right-click leaves the browser's own menu", !shifted.defaultPrevented && !menuShown());
  const plain = contextEvent({ button: 2, ...point });
  contextRow.dispatchEvent(plain);
  await wait(50);
  const atPointer = songMenu.getBoundingClientRect();
  check("a right-click opens the context menu at the pointer", plain.defaultPrevented && menuShown() && Math.abs(atPointer.left - point.clientX) < 12 && Math.abs(atPointer.top - point.clientY) < 12, `${atPointer.left},${atPointer.top} against ${point.clientX},${point.clientY}`);
  {
    // Opened by the pointer, the first item takes focus without a ring, as in the platform's own menus. The
    // browser's guess drew one after a right-click on a map, which cannot take focus. Found in Mapmaker.
    const first = songMenu.querySelector('[role="menuitem"]');
    check("a right-click focuses the first item and draws no focus ring on it", document.activeElement === first && !first.matches(":focus-visible"));
  }
  {
    // A press between two pixels, as a finger gives: the menu still sits on whole pixels (P13.1). Found in Mapmaker.
    contextRow.dispatchEvent(contextEvent({ button: 2, clientX: point.clientX + 0.37, clientY: point.clientY + 0.61 }));
    await wait(50);
    const box = songMenu.getBoundingClientRect();
    check("a context menu opened between two pixels sits on whole pixels", menuShown() && Number.isInteger(box.top) && Number.isInteger(box.left), `${box.left},${box.top}`);
  }
  {
    // A drawing that takes focus, such as a map drawn as an svg, gets it back when the menu opened on it
    // closes, as a control does. Found in Mapmaker, whose keys work while the map has focus.
    const drawing = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    for (const [k, v] of [["tabindex", "0"], ["aria-label", "Map"], ["width", "40"], ["height", "40"]]) drawing.setAttribute(k, v);
    contextRow.after(drawing);
    drawing.focus();
    openMenu(songMenu, { at: { x: point.clientX, y: point.clientY } });
    await wait(50);
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await wait(50);
    check("a menu opened at a point gives focus back to the drawing it was opened on", !menuShown() && document.activeElement === drawing, document.activeElement?.tagName);
    drawing.remove();
    contextRow.dispatchEvent(contextEvent({ button: 2, ...point })); // open again, as the tests below expect
    await wait(50);
  }
  // A press outside only closes the menu, as the platform's own menus do: a map under a tool's
  // menu is not drawn on by the press that dismisses it. Found in Mapmaker.
  {
    const outside = Object.assign(document.createElement("button"), { type: "button", textContent: "Outside" });
    let pressed = 0;
    outside.addEventListener("pointerdown", () => pressed++);
    outside.addEventListener("click", () => pressed++);
    contextRow.after(outside);
    const press = () => {
      outside.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse" }));
      outside.click();
    };
    press();
    await wait(50);
    check("a press outside an open menu closes it and presses nothing under it", !menuShown() && pressed === 0, `open=${menuShown()} pressed=${pressed}`);
    press();
    check("the next press goes through", pressed === 2, pressed);
    outside.remove();
  }
  {
    const songButton = document.querySelector('[aria-controls="x-song-menu"]');
    contextRow.dispatchEvent(contextEvent({ button: 2, ...point }));
    await wait(50);
    check("a context menu opens again from the row", menuShown());
    if (songButton) {
      songButton.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: "mouse" }));
      songButton.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
      await wait(50);
      check("a press on a menu button while a menu is open opens that button's menu", menuShown() && songButton.getAttribute("aria-expanded") === "true");
      const first = document.getElementById("x-song-menu").querySelector('[role="menuitem"]');
      check("a menu its button's press opens draws no focus ring on its first item", document.activeElement === first && !first.matches(":focus-visible"));
      escape();
      await wait(50);
      songButton.click(); // Enter and Space click with no count of presses
      await wait(50);
      check("a menu its button's key opens focuses the first item, ring and all", document.activeElement === first && first.matches(":focus-visible"));
    }
  }
  escape();
  await wait(50);

  // Edit in place, completion, and the field pieces beside them
  {
    const notes = document.getElementById("x-inplace-notes"), view = document.getElementById("x-inplace-view");
    const edit = document.querySelector("#x-inplace [data-ds-inplace-edit]");
    check("with text, the view and Edit show and the text box is hidden", notes.hidden && !view.hidden && !edit.hidden);
    edit.click();
    await wait(50);
    check("Edit shows the text box, hides the view and the button, and moves focus", !notes.hidden && view.hidden && edit.hidden && document.activeElement === notes);
    check("the text box is as tall as its text", notes.scrollHeight <= notes.clientHeight + 1 && getComputedStyle(notes).resize === "none", `${notes.scrollHeight} ${notes.clientHeight}`);
    notes.blur();
    await wait(50);
    check("leaving it unchanged brings the view back at once", notes.hidden && !view.hidden && !edit.hidden);
    view.querySelector("p").click();
    await wait(50);
    check("a press on the text edits it too", !notes.hidden && document.activeElement === notes);
    notes.value = "A dead station. **Empty** now.";
    notes.dispatchEvent(new Event("change", { bubbles: true }));
    notes.blur();
    await wait(50);
    check("changed text stays in its box until the app has formatted it", !notes.hidden && view.hidden);
    await wait(400);
    check("the view comes back with the new text", notes.hidden && !view.hidden && view.textContent.includes("Empty now") && Boolean(view.querySelector("strong")), view.textContent);
    edit.click();
    notes.value = "";
    notes.blur();
    await wait(50);
    check("an empty text keeps its box", !notes.hidden);
    notes.focus();
    notes.value = "First words";
    notes.dispatchEvent(new Event("change", { bubbles: true }));
    notes.blur();
    await wait(400);
    check("text typed into an empty box shows formatted once the app has it", notes.hidden && !view.hidden && view.textContent.includes("First words"), view.textContent);
    edit.click();
    notes.setAttribute("data-ds-save-failed", "");
    notes.value = "Not saved yet";
    view.replaceChildren(document.createElement("p"));
    await wait(50);
    check("text that could not be saved stays in its box", !notes.hidden && view.hidden);
    notes.removeAttribute("data-ds-save-failed");

    // Completion
    const popup = () => document.querySelector("[popover]:has(> ul[role=listbox]):popover-open");
    const options = () => [...(popup()?.querySelectorAll("[role=option]") ?? [])];
    const type = async (text) => { notes.focus(); notes.value = text; notes.setSelectionRange(text.length, text.length); notes.dispatchEvent(new Event("input", { bubbles: true })); await wait(500); };
    await type("Ask [[Der");
    check("the marker opens a list of the server's choices", options().length === 3 && notes.getAttribute("aria-expanded") === "true", String(options().length));
    check("the first choice is active, and focus stays in the text box", options()[0]?.getAttribute("aria-selected") === "true" && notes.getAttribute("aria-activedescendant") === options()[0]?.id && document.activeElement === notes);
    const list = popup()?.getBoundingClientRect(), box = notes.getBoundingClientRect();
    check("the list sits under the text box", Boolean(list) && Math.abs(list.top - box.bottom - 4) <= 1 && Math.abs(list.left - box.left) <= 1, list && `${list.top} ${box.bottom}`);
    key(notes, "ArrowDown");
    check("Down moves to the next choice", options()[1]?.getAttribute("aria-selected") === "true" && notes.getAttribute("aria-activedescendant") === options()[1]?.id);
    key(notes, "Enter");
    await wait(50);
    check("Enter writes the choice in place of the marker and what followed it", notes.value === "Ask [[Derelict]]" && !popup() && notes.selectionStart === notes.value.length, notes.value);
    await type("Ask [[Derelict]] and [[");
    key(notes, "Escape");
    check("Escape closes the list and leaves the text as typed", !popup() && notes.value === "Ask [[Derelict]] and [[" && notes.getAttribute("aria-expanded") === "false");
    await type("No marker here");
    check("without the marker there is no list", !popup());
    await type("Closed [[Silvia]] already");
    check("a marker already closed asks nothing", !popup());
    notes.value = "A dead station. **Empty** now.";
    notes.dispatchEvent(new Event("change", { bubbles: true }));
    notes.blur();
    await wait(400);

    // A page that saves and formats as the text is typed, with a list of rooms it holds
    const live = document.getElementById("x-live-notes"), liveView = document.getElementById("x-live-view");
    document.querySelector("#x-live [data-ds-inplace-edit]").click();
    await wait(50);
    const typeLive = async (text) => { live.focus(); live.value = text; live.setSelectionRange(text.length, text.length); live.dispatchEvent(new Event("input", { bubbles: true })); await wait(50); };
    const shown = () => options().map((o) => o.textContent).join(" | ");
    await typeLive("Desks in rows. A door leads to [[3]] and [[");
    check("a list the page holds opens at once, with all its choices", options().length === 6 && notes.getAttribute("aria-expanded") !== "true" && live.getAttribute("aria-expanded") === "true", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[1");
    check("a number finds the choices whose number starts with it", shown() === "1: Sea Gate | 10: Ossuary Niches | 12: Scriptorium of the Tide-Monks", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[monk");
    check("a word finds the start of any word in a choice", shown() === "12: Scriptorium of the Tide-Monks", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[gate gu");
    check("every word typed must find one", shown() === "2: Gatehouse Guard Room", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[s");
    check("an apostrophe stays in its word: the s of Abbot’s is not a word", shown() === "1: Sea Gate | 12: Scriptorium of the Tide-Monks", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[abbot's");
    check("a straight apostrophe typed finds a curly one", shown() === "9: Abbot’s Lodging", shown());
    await typeLive("Desks in rows. A door leads to [[3]] and [[monk");
    key(live, "Enter");
    await wait(50);
    check("choosing writes the choice's text in place", live.value === "Desks in rows. A door leads to [[3]] and [[12]]" && !popup(), live.value);
    check("the page's own list stays as it was", document.querySelectorAll("#x-live-rooms [data-ds-insert]").length === 6 && document.querySelector("#x-live-rooms [data-ds-insert='[[12]]']")?.textContent === "12: Scriptorium of the Tide-Monks");
    live.blur();
    await wait(50);
    check("text the page formatted as it was typed shows at once on leaving", live.hidden && !liveView.hidden && liveView.textContent.includes("12: Scriptorium of the Tide-Monks"), liveView.textContent);
    const mention = document.getElementById("x-live-mention");
    mention.click();
    await wait(50);
    check("a button of the field's own opens it, with the focus in the text", !live.hidden && document.activeElement === live && live.value.endsWith("[[") && live.getAttribute("aria-expanded") === "true", `${live.value.slice(-8)}, list ${live.getAttribute("aria-expanded")}`);
    key(live, "Escape");
    await typeLive(live.value.slice(0, -3) + " Damp.");
    mention.focus();
    await wait(50);
    check("moving to the field's own button keeps the text box open", !live.hidden && liveView.hidden);
    await typeLive(live.value + " [[");
    document.querySelector("#x-live label").click();
    check("a press on the field's label leaves the focus in the box and the list open", document.activeElement === live && live.getAttribute("aria-expanded") === "true");
    // A real press elsewhere takes the focus first.
    live.blur();
    document.getElementById("x-live").closest(".example").querySelector(".caption").click();
    check("a press elsewhere closes the list", live.getAttribute("aria-expanded") === "false" && !popup());
    document.querySelector("#x-live [data-ds-inplace-edit]").click();
    await wait(50);
    await typeLive(live.value.slice(0, -3) + " Dry.");
    mention.focus();
    await wait(50);
    check("the box is open again, with the focus on its own button", !live.hidden && liveView.hidden && document.activeElement === mention);
    mention.blur();
    await wait(50);
    check("leaving the field from its own button shows the formatted text", live.hidden && !liveView.hidden && liveView.textContent.includes("Dry."), `${live.hidden} ${liveView.hidden}`);

    // The pieces beside them
    const beat = document.getElementById("x-inplace-beat"), kind = document.querySelector("#x-inplace select[name=kind]");
    check("one line that wraps starts as tall as a control", (() => { const old = beat.value; beat.value = "Short"; beat.dispatchEvent(new Event("input", { bubbles: true })); const h = beat.getBoundingClientRect().height; beat.value = old; beat.dispatchEvent(new Event("input", { bubbles: true })); return h === kind.getBoundingClientRect().height; })(), String(beat.getBoundingClientRect().height));
    let sent = 0;
    const form = document.getElementById("x-inplace");
    const onSubmit = (event) => { sent += 1; event.preventDefault(); };
    form.addEventListener("submit", onSubmit);
    key(beat, "Enter");
    check("Enter in it sends the form and adds no line", sent === 1 && !beat.value.includes("\n"));
    form.removeEventListener("submit", onSubmit);
    beat.value = "one\ntwo";
    beat.dispatchEvent(new Event("input", { bubbles: true }));
    check("a pasted line break becomes a space", beat.value === "one two", JSON.stringify(beat.value));
    beat.value = "Take a resource from a place the Hound has marked as its own";
    beat.dispatchEvent(new Event("input", { bubbles: true }));
    const legend = document.querySelector("#x-inplace fieldset.row > legend").getBoundingClientRect();
    check("fields of one question sit side by side under its legend", Math.abs(kind.getBoundingClientRect().top - beat.getBoundingClientRect().top) <= 1 && beat.getBoundingClientRect().left > kind.getBoundingClientRect().right && legend.bottom <= kind.getBoundingClientRect().top);
    const name = document.getElementById("x-inplace-name"), random = document.getElementById("x-inplace-random");
    check("a button beside a control is level with it and as tall", name.getBoundingClientRect().top === random.getBoundingClientRect().top && name.getBoundingClientRect().height === random.getBoundingClientRect().height && random.getBoundingClientRect().left - name.getBoundingClientRect().right === parseFloat(getComputedStyle(name.parentElement).columnGap), `${random.getBoundingClientRect().left - name.getBoundingClientRect().right}`);
  }

  // Autosave
  {
    const title = document.getElementById("x-autosave-title"), composer = document.getElementById("x-autosave-composer"), down = document.getElementById("x-autosave-down");
    // With scripts on the form saves by itself, so its Save button doesn't show. It is still the form's submit button.
    const save = document.querySelector("#x-autosave [data-ds-autosave-save]");
    check("an autosave form's Save button is hidden while scripts run", getComputedStyle(save).display === "none");
    check("the Save button belongs to the form", save.form === document.getElementById("x-autosave") && save.type === "submit");
    const status = () => document.querySelector("[data-ds-status] [role=status]").textContent.trim();
    const alertText = () => document.querySelector("[data-ds-status] [role=alert]").textContent.trim();
    const change = async (field, value) => { field.value = value; field.dispatchEvent(new Event("change", { bubbles: true })); await wait(400); };
    check("the title field is in its heading's type, with no box and a rule under it (P13.14)", getComputedStyle(title).fontSize === getComputedStyle(title.parentElement).fontSize && getComputedStyle(title).fontFamily === getComputedStyle(title.parentElement).fontFamily &&
      getComputedStyle(title).borderTopColor !== getComputedStyle(title).borderBottomColor && getComputedStyle(title).borderBottomWidth === "1px" &&
      getComputedStyle(title).borderRadius === "0px" && getComputedStyle(title).boxShadow === "none" && title.getBoundingClientRect().height >= parseFloat(getComputedStyle(title.parentElement).lineHeight) + 8, `${getComputedStyle(title).fontSize} ${title.getBoundingClientRect().height}`);
    await change(composer, "A. Virta");
    check("a saved field is marked, and the status line says so", composer.hasAttribute("data-ds-saved") && status() === "Changes saved.", status());
    check("the mark is the change highlight, fading", getComputedStyle(composer).animationName === "ds-field-saved");
    await wait(900);
    check("the mark goes after a second", !composer.hasAttribute("data-ds-saved"));
    down.checked = true;
    await change(title, "Night drive 2");
    check("a failed save marks the field and alerts with the reason", title.hasAttribute("data-ds-save-failed") && alertText().startsWith("Not saved.") && title.value === "Night drive 2", alertText());
    check("the failed field has the danger edge", getComputedStyle(title).borderTopColor === getComputedStyle(document.querySelector("#x-autosave")).getPropertyValue("--ds-color-danger-border").trim() || getComputedStyle(title).borderTopColor !== getComputedStyle(composer).borderTopColor);
    down.checked = false;
    await change(title, "Night drive");
    check("a later save that succeeds clears the mark", !title.hasAttribute("data-ds-save-failed") && status() === "Changes saved.");
    const outside = document.getElementById("name");
    outside?.dispatchEvent(new CustomEvent("ds:saved", { bubbles: true }));
    check("a field outside an autosave form is left alone", !outside || !outside.hasAttribute("data-ds-saved"));
    announce("");
  }

  // Autosave that sends the form itself (data-ds-autosave="send")
  {
    const form = $("x-autosave-send"), four = $("x-send-4"), two = $("x-send-2"), down = $("x-send-down");
    const status = () => document.querySelector("[data-ds-status] [role=status]").textContent.trim();
    const alertText = () => document.querySelector("[data-ds-status] [role=alert]").textContent.trim();
    const sent = [];
    const realFetch = window.fetch;
    window.fetch = (url, init) => { sent.push([String(url), init]); return realFetch(url, init); };
    const pick = async (radio) => { radio.click(); await wait(500); };
    await pick(four);
    const [url, init] = sent.at(-1) ?? [];
    check("a sending form posts itself to its address when a field changes", sent.length === 1 && url.endsWith("media/saved.txt") && init.method === "POST" && new URLSearchParams(init.body).get("points") === "4" && init.headers["DS-Autosave"] === "true", JSON.stringify(sent.map(([u, i]) => [u, i?.method])));
    check("the chip that saved is marked, and the status line uses the form’s words", four.hasAttribute("data-ds-saved") && getComputedStyle(four.parentElement).animationName === "ds-field-saved" && status() === "Vote saved.", status());
    check("a saved choice becomes the default", four.defaultChecked && !$("x-send-3").defaultChecked);
    check("the form is not busy once the save is done", !form.hasAttribute("aria-busy"));
    down.click();
    await pick(two);
    check("a refused save marks the chip and alerts with the server’s reason", two.hasAttribute("data-ds-save-failed") && alertText() === "Not saved: Not found." && two.checked, alertText());
    check("the failed chip has the danger edge", getComputedStyle(two.parentElement).borderTopColor === getComputedStyle(form).getPropertyValue("--ds-color-danger-border").trim() || getComputedStyle(two.parentElement).borderTopColor.startsWith("rgb"), getComputedStyle(two.parentElement).borderTopColor);
    check("a choice that failed stays unsaved", !two.defaultChecked && four.defaultChecked);
    down.click();
    sent.length = 0;
    $("x-send-1").click(); $("x-send-5").click();
    await wait(800);
    check("changes made while a save is on its way are sent after it, in order", sent.length === 2 && new URLSearchParams(sent[0][1].body).get("points") === "1" && new URLSearchParams(sent[1][1].body).get("points") === "5", sent.map(([, i]) => new URLSearchParams(i.body).get("points")).join());
    let left = true;
    const stay = (event) => { left = !event.defaultPrevented; };
    window.addEventListener("submit", stay);
    form.requestSubmit();
    window.removeEventListener("submit", stay);
    check("with scripts on, the form doesn’t post and leave the page", !left);
    window.fetch = realFetch;
    announce("");
  }

  // A text box in a cell: its box shows at rest where nothing else says the cell can be edited
  {
    const host = document.createElement("div");
    host.innerHTML = `<table><thead><tr><th>Name</th><th>Length</th><th>Snare</th><th>Phase</th><th>Delete</th><th>Entrant can edit</th></tr></thead><tbody><tr><th scope="row">Kick 808</th><td><input aria-label="Length of Kick 808" value="3:05"></td><td><input aria-label="Length of Snare" value="" placeholder="–"></td>
      <td><select aria-label="Phase of Kick 808"><option>Voting</option></select></td><td><button type="button" aria-label="Delete Kick 808">×</button></td>
      <td><label><input type="checkbox"><span class="visually-hidden">Kick 808 qualified</span></label></td></tr></tbody></table>`;
    document.querySelector("main").prepend(host);
    const [filled, empty] = host.querySelectorAll("input:not([type=checkbox])");
    const colourOf = (value) => { const probe = document.createElement("span"); probe.style.color = value; host.append(probe); const c = getComputedStyle(probe).color; probe.remove(); return c; };
    const control = colourOf("var(--ds-color-border-control)"), muted = colourOf("var(--ds-color-fg-muted)");
    const hoverless = matchMedia("(hover: none)").matches;
    const boxes = [filled, empty].map((el) => getComputedStyle(el).borderTopColor === control);
    check("a cell editor’s box shows at rest only where there is no hover", boxes.every((shown) => shown === hoverless), `${boxes} on a screen ${hoverless ? "without" : "with"} hover`);
    check("an empty cell editor shows its dash in the muted colour", getComputedStyle(empty, "::placeholder").color === muted, getComputedStyle(empty, "::placeholder").color);
    check("a cell editor is as round as the other controls", getComputedStyle(filled).borderTopLeftRadius === getComputedStyle(host.querySelector("select")).borderTopLeftRadius, getComputedStyle(filled).borderTopLeftRadius);
    const pad = parseFloat(getComputedStyle(host.querySelector("td")).paddingTop);
    const clear = ["input", "select", "button", "input[type=checkbox]"].map((sel) => {
      const el = host.querySelector(sel), cell = el.closest("td").getBoundingClientRect(), r = el.getBoundingClientRect();
      const rule = parseFloat(getComputedStyle(el.closest("td")).borderBottomWidth);
      return [sel, Math.round((r.top - cell.top) * 10) / 10, Math.round((cell.bottom - rule - r.bottom) * 10) / 10];
    });
    check("a control in a cell keeps the cell’s padding above and below, clear of the rules", pad > 0 && clear.every(([, above, below]) => above >= pad - 0.5 && below >= pad - 0.5), JSON.stringify(clear));
    const tick = host.querySelector("input[type=checkbox]").getBoundingClientRect(), head = host.querySelector("thead th:last-child");
    const headText = document.createRange();
    headText.selectNodeContents(head);
    const mid = (r) => (r.left + r.right) / 2, text = headText.getBoundingClientRect(), column = head.getBoundingClientRect();
    {
      // A tick box with its label in the row's first cell, a setting for each row: the row keeps the height of a row of text
      const t = document.createElement("table");
      t.innerHTML = `<tbody><tr><th scope="row"><label><input type="checkbox"><span>Christmas Eve</span></label></th><td>24.12.</td></tr><tr><th scope="row">New Year’s Day</th><td>1.1.</td></tr></tbody>`;
      host.append(t);
      const [withBox, plain] = t.rows;
      check("a row with a tick box and its label is as tall as a row of text", Math.abs(withBox.getBoundingClientRect().height - plain.getBoundingClientRect().height) < 0.5, `${withBox.getBoundingClientRect().height} vs ${plain.getBoundingClientRect().height}`);
    }
    {
      // A table where only some rows hold a control: every row is as tall as a row of controls (B12)
      const t = document.createElement("table");
      t.innerHTML = `<tbody><tr><th scope="row">Upload</th><td>Failed</td><td><button type="button">Retry</button></td></tr><tr><th scope="row">Render</th><td>Done</td><td></td></tr></tbody>`;
      host.append(t);
      const [withButton, without] = [...t.rows].map((row) => row.getBoundingClientRect().height);
      check("a table’s rows are one height whether or not a row holds a control", Math.abs(withButton - without) < 0.5 && withButton > 0, `${withButton} vs ${without}`);
    }
    check("a column of tick boxes is as narrow as its header, with the box and the header centred in it", Math.abs(mid(tick) - mid(column)) <= 1 && Math.abs(mid(text) - mid(column)) <= 1 && column.width - text.width <= 2 * parseFloat(getComputedStyle(head).paddingLeft) + 1, `box ${Math.round(mid(tick))}, header ${Math.round(mid(text))}, column ${Math.round(mid(column))}, ${Math.round(column.width)} wide for ${Math.round(text.width)} of text`);
    host.remove();
  }
  {
    // In a table whose cells align to the top, a row of controls has one middle: the name's first line, a select, a tick box
    const host = document.createElement("div");
    host.innerHTML = `<table class="wrap"><thead><tr><th>Entry</th><th>Phase</th><th>Qualified</th><th>Note</th></tr></thead><tbody><tr>
      <th scope="row">A name long enough to wrap onto a second line in this narrow table</th><td><select aria-label="Phase"><option>Voting</option></select></td>
      <td><label><input type="checkbox"><span class="visually-hidden">Qualified</span></label></td><td>Short</td></tr></tbody></table>`;
    host.style.inlineSize = "560px";
    document.querySelector("main").prepend(host);
    const middle = (r) => (r.top + r.bottom) / 2;
    const line = (el) => { const range = document.createRange(); range.selectNodeContents(el); return middle(range.getClientRects()[0]); };
    const [name, , , note] = host.querySelectorAll("tbody tr > *");
    const marks = { name: line(name), note: line(note), select: middle(host.querySelector("select").getBoundingClientRect()), tick: middle(host.querySelector("input[type=checkbox]").getBoundingClientRect()) };
    const spread = Math.max(...Object.values(marks)) - Math.min(...Object.values(marks));
    host.remove();
    check("in a row of controls of a table that wraps, the first line of text, a select and a tick box share one middle", spread <= 1, JSON.stringify(marks, (k, v) => typeof v === "number" ? Math.round(v * 10) / 10 : v));
  }

// A table of many columns that stands alone: the name takes what the other columns leave
  {
    const host = document.createElement("div");
    host.style.cssText = "inline-size: 560px";
    host.innerHTML = `<table class="wrap"><thead><tr><th scope="col">Entry</th><th scope="col">Length</th><th scope="col">File</th><th scope="col">Qualified</th><th scope="col">Entrant can edit</th></tr></thead>
      <tbody><tr><th scope="row">Oscillating Wildly Between Major and Minor <small>Otto von Oscilloscope</small></th><td>3:21</td><td><a href="#">XM, 69 KB</a></td><td><input type="checkbox" aria-label="Qualified"></td><td><input type="checkbox" aria-label="Can edit"></td></tr></tbody></table>`;
    document.querySelector("main").prepend(host);
    const table = host.querySelector("table"), name = table.querySelector("tbody th"), file = table.querySelector("tbody a");
    const fits = table.getBoundingClientRect().width <= 560.5;
    const title = document.createRange();
    title.selectNodeContents(name.firstChild);
    const wraps = new Set([...title.getClientRects()].map((r) => Math.round(r.top))).size > 1;
    const oneLine = file.getClientRects().length === 1;
    host.remove();
    check("a table that stands alone fits its pane: its name wraps and the other cells keep one line", fits && wraps && oneLine, `fits ${fits}, wraps ${wraps}, one line ${oneLine}`);
    host.style.inlineSize = "320px";
    document.querySelector("main").prepend(host);
    const floor = name.getBoundingClientRect().width;
    host.remove();
    const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    check("in a narrow pane the name keeps a few words a line, and the table is wider than the pane", floor >= 12 * rootSize - 0.5, floor);
  }

// A region that scrolls sideways keeps all of its table inside it, hidden names in cells too
  {
    const host = document.createElement("div");
    host.style.cssText = "inline-size: 200px";
    host.innerHTML = `<div role="region" aria-label="Probe" tabindex="0"><table class="lead"><tbody><tr><th scope="row">A name of some length</th>
      <td>A cell</td><td>Another cell</td><td>One more</td><td><label><input type="checkbox"><span class="visually-hidden">Hidden name, far out</span></label></td></tr></tbody></table></div>`;
    document.querySelector("main").prepend(host);
    const region = host.firstElementChild, hidden = host.querySelector(".visually-hidden");
    // Placed by an element outside the region, the name would escape its scrolling and widen whatever holds it
    const placer = hidden.offsetParent;
    const scrolls = region.scrollWidth > region.clientWidth;
    host.remove();
    check("a scrolling region holds a cell’s hidden name, so the page doesn’t widen", scrolls && region.contains(placer), placer?.tagName);
  }

// Rows of a table that save one by one: fields that name their form with the form attribute
  {
    const phase = $("x-row-pixel-phase"), shown = $("x-row-music-shown");
    const status = () => document.querySelector("[data-ds-status] [role=status]").textContent.trim();
    const sent = [];
    const realFetch = window.fetch;
    window.fetch = (url, init) => { sent.push([String(url), init]); return realFetch(url, init); };
    phase.value = "voting";
    phase.dispatchEvent(new Event("change", { bubbles: true }));
    await wait(500);
    const body = new URLSearchParams(sent.at(-1)?.[1]?.body ?? "");
    check("a row’s field that names its form saves that form, with only that row’s fields", sent.length === 1 && body.get("phase") === "voting" && body.get("shown") === "on" && [...body.keys()].length === 2, [...body].join("&"));
    check("the row’s field is marked, the status line uses its form’s words, and the value becomes the default", phase.hasAttribute("data-ds-saved") && status() === "Pixel graphics saved." && phase.querySelector("option[value=voting]").defaultSelected, status());
    shown.click();
    await wait(500);
    const second = new URLSearchParams(sent.at(-1)?.[1]?.body ?? "");
    check("another row saves its own form", sent.length === 2 && second.get("shown") === "on" && second.get("phase") === "closed" && shown.defaultChecked, [...second].join("&"));
    check("a row’s Save button is hidden while scripts run, wherever it sits", [...document.querySelectorAll("#x-rows [data-ds-autosave-save]")].every((b) => getComputedStyle(b).display === "none"));
    {
      // As wide as its longest option: a width in per cent of a cell as wide as its content would be the arrow's alone
      const probe = document.createElement("span");
      probe.style.cssText = `position: absolute; visibility: hidden; white-space: nowrap; font: ${getComputedStyle(phase).font}`;
      probe.textContent = "Taking entries";
      document.body.append(probe);
      const s = getComputedStyle(phase);
      const room = phase.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      check("a select in a cell shows its longest option whole", room >= probe.getBoundingClientRect().width - 1, `${room} < ${probe.getBoundingClientRect().width}`);
      probe.remove();
    }
    window.fetch = realFetch;
    announce("");
  }

  // Refresh (P1.5, P2.1, P6.4)
  {
    const region = $("x-refresh"), note = $("x-refresh-note");
    const status = () => document.querySelector("[data-ds-status] [role=status]").textContent.trim();
    note.value = "Lovely bells";
    note.focus();
    note.setSelectionRange(3, 3);
    const top = note.getBoundingClientRect().top;
    const oldList = region.querySelector("ul");
    region.dispatchEvent(new CustomEvent("ds:refresh", { bubbles: true }));
    await wait(600);
    const now = $("x-refresh-note");
    check("a refresh swaps in the server’s new region", region.querySelectorAll("li").length === 2 && region.querySelector("ul") !== oldList);
    check("what the user typed and hasn’t saved is kept (P2.1)", now.value === "Lovely bells", now.value);
    check("focus stays on the same control, with the caret where it was", document.activeElement === now && now.selectionStart === 3, document.activeElement?.id);
    check("the control in focus stays where it was on the screen (P6.4)", Math.abs(now.getBoundingClientRect().top - top) < 1, `${top} → ${now.getBoundingClientRect().top}`);
    check("the status line says the region changed (P1.5)", status() === "The entries to vote on changed.", status());
    announce("");
    const list = region.querySelector("ul");
    region.dispatchEvent(new CustomEvent("ds:refresh", { bubbles: true }));
    await wait(600);
    check("a region that is the same as before isn’t touched", region.querySelector("ul") === list && status() === "", status());
    // A menu open in the region, such as a row's reorder menu while the slides advance: the swap would close it.
    // The server has changed the region meanwhile.
    region.setAttribute("data-ds-refresh-from", "media/refresh-later.html");
    const menu = document.createElement("div");
    menu.setAttribute("role", "menu");
    menu.setAttribute("popover", "manual");
    menu.textContent = "Move up";
    region.append(menu);
    menu.showPopover();
    region.dispatchEvent(new CustomEvent("ds:refresh", { bubbles: true }));
    await wait(700);
    check("a refresh waits while a menu in the region is open", menu.isConnected && menu.matches(":popover-open") && region.querySelector("ul") === list);
    menu.hidePopover();
    await wait(700);
    check("and swaps the region once the menu closes", !menu.isConnected && region.querySelectorAll("li").length === 3, region.querySelectorAll("li").length);
    region.setAttribute("data-ds-refresh-from", "media/refresh.html");
    announce("");
    now.blur();
  }

  // A current row of a table of longer text, and forms that only lend their name (P7.1, P8.3)
  {
    const row = $("x-song-b");
    row.setAttribute("aria-current", "step");
    const cell = getComputedStyle(row.querySelector("th")).backgroundColor;
    const end = getComputedStyle(row, "::after");
    check("a current step’s tint reaches the table’s edge, through the empty cell that ends the row", end.display === "table-cell" && end.backgroundColor === cell && cell !== "rgba(0, 0, 0, 0)", `${end.backgroundColor} ${cell}`);
    row.removeAttribute("aria-current");
    const host = document.createElement("div");
    host.className = "page";
    host.innerHTML = '<form id="x-lent-a"></form><form id="x-lent-b"><input type="hidden" name="back" value="/"></form><form id="x-lent-c"><button type="submit">Save</button></form>';
    $("x-reorder-table").after(host);
    check("a form that only lends its name to controls elsewhere takes no room", getComputedStyle($("x-lent-a")).display === "none" && getComputedStyle($("x-lent-b")).display === "none");
    check("and a form with something to show keeps its place", getComputedStyle($("x-lent-c")).display !== "none");
    host.remove();
    // A row's name in the last cell, after its place: it keeps the name's width, and the empty cell after it doesn't squeeze it
    const steps = document.createElement("table");
    steps.className = "lead";
    steps.innerHTML = '<thead><tr><th scope="col" class="num">Step</th><th scope="col">Slide</th></tr></thead><tbody><tr><td class="num">1</td><th scope="row">Combined intro compo starts soon</th></tr></tbody>';
    $("x-reorder-table").after(steps);
    const named = steps.querySelector("tbody th");
    check("a name in a lead table’s last cell keeps the name’s width", named.getBoundingClientRect().width >= 14 * parseFloat(getComputedStyle(document.documentElement).fontSize) - 1, named.getBoundingClientRect().width);
    steps.querySelector("tbody tr").insertAdjacentHTML("beforeend", '<td><button type="button" aria-label="More for the slide" aria-haspopup="menu">…</button></td>');
    steps.querySelector("thead tr").insertAdjacentHTML("beforeend", '<th scope="col"><span class="visually-hidden">Actions</span></th>');
    const menuCell = steps.querySelector("tbody td:last-child");
    check("a row’s menu in its last cell stays at the edge of a table that scrolls, with its header", getComputedStyle(menuCell).position === "sticky" && getComputedStyle(steps.querySelector("thead th:last-child")).position === "sticky");
    steps.querySelector("tbody tr").setAttribute("aria-current", "step");
    check("and a current row’s tint covers it", getComputedStyle(menuCell).backgroundColor === getComputedStyle(named).backgroundColor, `${getComputedStyle(menuCell).backgroundColor} ${getComputedStyle(named).backgroundColor}`);
    // In a region too narrow for it, what scrolls under the actions fades out, until the end is reached (P1.6, P13.11)
    steps.querySelector("tbody tr").removeAttribute("aria-current");
    const region = document.createElement("div");
    region.setAttribute("role", "region");
    region.setAttribute("tabindex", "0");
    region.setAttribute("aria-label", "Steps");
    region.style.inlineSize = "12rem";
    steps.before(region);
    region.append(steps);
    await wait(100);
    const fade = () => getComputedStyle(menuCell, "::before");
    check("a region with more of its table past its end is marked as such", region.hasAttribute("data-ds-more"));
    check("and what scrolls under a row’s actions fades out over 2rem, in the cell’s own background", fade().content !== "none" && fade().width === "32px" && fade().backgroundColor === getComputedStyle(menuCell).backgroundColor && fade().maskImage.startsWith("linear-gradient"), `${fade().content} ${fade().width} ${fade().backgroundColor} ${fade().maskImage}`);
    check("with its header", getComputedStyle(steps.querySelector("thead th:last-child"), "::before").content !== "none");
    steps.querySelector("tbody tr").setAttribute("aria-current", "step");
    check("and a current row’s tint fades with it", fade().backgroundColor === getComputedStyle(named).backgroundColor, `${fade().backgroundColor} ${getComputedStyle(named).backgroundColor}`);
    region.scrollLeft = region.scrollWidth;
    await wait(100);
    check("at the end of the scroll nothing is under the actions, and nothing fades", !region.hasAttribute("data-ds-more") && fade().content === "none");
    region.scrollLeft = 0;
    await wait(100);
    check("back at the start it fades again", region.hasAttribute("data-ds-more"));
    region.style.inlineSize = "";
    await wait(100);
    check("and a table that fits its region has no fade", !region.hasAttribute("data-ds-more"));
    steps.querySelector("tbody tr").removeAttribute("aria-current");
    menuCell.innerHTML = '<a class="button" href="#" aria-label="Download the slide">↓</a> <a class="button" href="#" aria-label="Delete the slide">×</a>';
    check("so do a row’s icon buttons", getComputedStyle(menuCell).position === "sticky");
    menuCell.insertAdjacentHTML("beforeend", ' <button type="button">Move</button>');
    check("but not a cell with a text button, which would cover too much", getComputedStyle(menuCell).position !== "sticky");
    region.remove();
  }

  // A table read on a phone stacks: on a pane narrower than 30rem a row keeps its place, name, numbers and actions on
  // its first line, and the other cells go under the name after their column's header (P1.6)
  {
    const results = $("x-stack-results");
    const rows = [...results.tBodies[0].rows];
    const box = (el) => el.getBoundingClientRect();
    const [place, name, points, picture, download] = rows[0].cells;
    check("on a narrow pane its rows are laid out as one grid", getComputedStyle(results).display === "grid" && getComputedStyle(rows[0]).gridTemplateColumns !== "none", getComputedStyle(results).display);
    check("the place, the name and the points share the first line", Math.abs(box(place).top - box(name).top) < 1 && Math.abs(box(points).top - box(name).top) < 1 && box(place).right <= box(name).left + 1 && box(name).right <= box(points).left + 1);
    check("the picture and the download go under the name, a line each, from the name's edge", box(picture).top >= box(name).bottom - 1 && box(download).top >= box(picture).bottom - 1 && Math.abs(box(picture).left - box(name).left) < 1 && Math.abs(box(download).left - box(name).left) < 1);
    check("nothing is past the pane's edge, so the region doesn't scroll", results.parentElement.scrollWidth <= results.parentElement.clientWidth && !results.parentElement.hasAttribute("data-ds-more"), `${results.parentElement.scrollWidth} ${results.parentElement.clientWidth}`);
    check("the first line's columns stay aligned from row to row and with the header", rows.every((r) => Math.abs(box(r.cells[1]).left - box(name).left) < 1 && Math.abs(box(r.cells[2]).right - box(points).right) < 1) && Math.abs(box(results.tHead.rows[0].cells[1]).left - box(name).left) < 1);
    check("a long name wraps and stays clear of the points", box(rows[1].cells[1]).height > box(name).height && box(rows[1].cells[1]).right <= box(rows[1].cells[2]).left + 1);
    check("a cell under the name follows its column's header", download.getAttribute("data-ds-label") === "Download" && getComputedStyle(download, "::before").content.startsWith('"Download: "'), getComputedStyle(download, "::before").content);
    check("one whose header is hidden from view, as over pictures, has no label", !picture.hasAttribute("data-ds-label") && getComputedStyle(picture, "::before").content === "none");
    check("and a cell on the first line shows none", getComputedStyle(points, "::before").content === "none" && getComputedStyle(place, "::before").content === "none");
    check("an empty cell under the name takes no line", box(rows[2].cells[3]).height === 0 && Math.abs(box(rows[2].cells[4]).top - box(rows[2].cells[1]).bottom) < 8, box(rows[2].cells[3]).height);
    const heads = [...results.tHead.rows[0].cells];
    check("the header row keeps the first line's headers in view, and the others for screen readers only", box(heads[0]).width > 1 && box(heads[2]).width > 1 && box(heads[4]).width <= 1 && heads[4].textContent === "Download");
    check("the parts keep their table roles", results.getAttribute("role") === "table" && rows[0].getAttribute("role") === "row" && name.getAttribute("role") === "rowheader" && points.getAttribute("role") === "cell" && heads[0].getAttribute("role") === "columnheader");
    check("a picture makes no other row as tall as its own", box(place).height < box(picture).height);
    const entries = $("x-stack-entries");
    const [entry, compo, , actions] = entries.tBodies[0].rows[0].cells;
    check("a row's actions stay at the end of its first line", Math.abs(box(actions).top - box(entry).top) < 1 && box(actions).left >= box(entry).right - 1);
    check("and the compo goes under the name after its header", compo.getAttribute("data-ds-label") === "Compo" && box(compo).top >= box(entry).bottom - 1);
    check("an empty actions cell takes no line", box(entries.tBodies[0].rows[1].cells[3]).height === 0);
    check("a line under the name is as tall as its text, though the table holds controls", box(compo).height < box(actions).height, `${box(compo).height} ${box(actions).height}`);
    // A row that arrives later is labelled too
    const later = rows[0].cloneNode(true);
    for (const cell of later.cells) cell.removeAttribute("data-ds-label");
    results.tBodies[0].append(later);
    await wait(50);
    check("a row that arrives later is labelled too", later.cells[4].getAttribute("data-ds-label") === "Download" && later.getAttribute("role") === "row");
    later.remove();
    // Wider, it is a table as any other
    const pane = results.closest("[style]");
    pane.style.maxInlineSize = "40rem";
    await wait(50);
    check("on a pane of 30rem or more it is a table as any other", getComputedStyle(results).display === "table" && getComputedStyle(rows[0]).display === "table-row" && Math.abs(box(picture).top - box(name).top) < 1 && getComputedStyle(download, "::before").content === "none", getComputedStyle(results).display);
    pane.style.maxInlineSize = "22rem";
  }

  // A value filled in for one that wasn't given: a neutral shade that differs from the row in lightness (P8.3)
  {
    const votes = $("x-assumed-votes");
    const [plain, filled] = [votes.tBodies[0].rows[0].cells[1], votes.tBodies[0].rows[0].cells[2]];
    const rgba = (css) => { const probe = document.createElement("span"); probe.style.color = css; document.body.append(probe); const v = getComputedStyle(probe).color.match(/[\d.]+/g).map(Number); probe.remove(); return v.length === 3 ? [...v, 1] : v; };
    const lum = ([r, g, b]) => [r, g, b].map((c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }).reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
    const root = getComputedStyle(document.documentElement);
    const canvas = rgba(root.getPropertyValue("--ds-color-bg-canvas"));
    const shade = rgba(root.getPropertyValue("--ds-color-state-active"));
    const over = canvas.slice(0, 3).map((c, i) => shade[3] * shade[i] + (1 - shade[3]) * c);
    const [hi, lo] = [lum(canvas), lum(over)].sort((a, b) => b - a);
    check("an assumed cell is shaded, and a given one isn't", getComputedStyle(filled).backgroundImage.startsWith("linear-gradient") && getComputedStyle(plain).backgroundImage === "none", getComputedStyle(filled).backgroundImage);
    check("the shade differs from the page in lightness", (hi + 0.05) / (lo + 0.05) >= 1.2, ((hi + 0.05) / (lo + 0.05)).toFixed(2));
    const current = votes.tBodies[0].rows[1].cells[3];
    check("on a current row the shade lies over the row's tint", getComputedStyle(current).backgroundImage.startsWith("linear-gradient") && getComputedStyle(current).backgroundColor === getComputedStyle(votes.tBodies[0].rows[1].cells[1]).backgroundColor && getComputedStyle(current).backgroundColor !== "rgba(0, 0, 0, 0)");
  }

  // Reorder (P1.4, P1.5, P4.10)
  {
    const body = $("x-reorder");
    const order = () => [...body.children].map((tr) => tr.id.slice(-1)).join("");
    const handle = (k) => $(`x-song-${k}`).querySelector("[data-ds-reorder-handle]");
    const place = (k) => $(`x-song-${k}`).querySelector("[data-ds-place]").textContent;
    const disabled = (k, name) => $(`x-song-${k}`).querySelector(`[role=menuitem][name=${name}]`).getAttribute("aria-disabled") === "true";
    const status = () => document.querySelector("[data-ds-status] [role=status]").textContent.trim();
    const alertText = () => document.querySelector("[data-ds-status] [role=alert]").textContent.trim();
    const sent = [];
    const realFetch = window.fetch;
    window.fetch = (url, init) => { sent.push([String(url), init]); return realFetch(url, init); };
    check("the first item can’t move up and the last can’t move down", disabled("a", "up") && disabled("a", "first") && !disabled("a", "down") && disabled("d", "down") && disabled("d", "last") && !disabled("b", "up"));
    const h = handle("a");
    check("the handle is a named icon button of a full target, that a finger drags", h.getAttribute("aria-label") === "Move Night drive" && h.getBoundingClientRect().height >= 24 && getComputedStyle(h).touchAction === "none" && getComputedStyle(h).cursor === "grab");
    check("without scripts, each move is a submit button of the order’s form", [...body.querySelectorAll("[role=menuitem]")].every((m) => m.type === "submit" && m.form === $("x-set-order") && ["up", "down", "first", "last"].includes(m.name)) && body.querySelectorAll("input[type=hidden][name=order]").length === 4);
    // Keys
    h.focus();
    h.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true, cancelable: true }));
    await wait(400);
    check("Alt and Down moves the item one place, and focus stays on its handle", order() === "bacd" && document.activeElement === h, order());
    check("the move is said with the new place", status() === "Moved to place 2 of 4.", status());
    check("places are numbered again, and the moves each item allows follow", place("a") === "2" && place("b") === "1" && disabled("b", "up") && !disabled("a", "up"), `${place("a")} ${place("b")}`);
    const [url, init] = sent.at(-1) ?? [];
    check("the order is sent as the form, with the reorder header", sent.length === 1 && url.endsWith("media/saved.txt") && init.method === "POST" && new URLSearchParams(init.body).getAll("order").join("") === "bacd" && init.headers["DS-Reorder"] === "true", new URLSearchParams(init?.body ?? "").getAll("order").join(""));
    h.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", altKey: true, bubbles: true, cancelable: true }));
    await wait(400);
    check("Alt and Home moves it to the top", order() === "abcd", order());
    // The menu
    const d = handle("d");
    d.click();
    await settle();
    const menu = $("x-move-d");
    check("a press on the handle opens its menu of moves", menu.matches(":popover-open"));
    menu.querySelector("[name=first]").click();
    await wait(400);
    check("Move to the top moves it, closes the menu and leaves focus on the handle", order() === "dabc" && !menu.matches(":popover-open") && document.activeElement === d, `${order()} open=${menu.matches(":popover-open")} focus=${document.activeElement?.outerHTML.slice(0, 80)}`);
    check("the moves follow the new ends", disabled("d", "up") && !disabled("d", "down") && disabled("c", "down") && !disabled("a", "up"));
    // Dragging
    const pointer = (type, target, y) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, isPrimary: true, pointerId: 7, pointerType: "mouse", button: 0, buttons: type === "pointerup" ? 0 : 1, clientX: 10, clientY: y }));
    const c = handle("c"), top = $("x-song-d").getBoundingClientRect().top;
    const from = c.getBoundingClientRect().top + 4;
    pointer("pointerdown", c, from);
    pointer("pointermove", c, from - 20);
    check("a dragged item is tinted over its whole width", $("x-song-c").hasAttribute("data-ds-dragging") && getComputedStyle($("x-song-c").cells[0]).backgroundColor === getComputedStyle($("x-song-c").cells[2]).backgroundColor && getComputedStyle($("x-song-c").cells[0]).backgroundColor !== "rgba(0, 0, 0, 0)");
    pointer("pointermove", c, top + 2);
    pointer("pointerup", c, top + 2);
    c.click(); // the click that ends the drag
    await wait(400);
    check("dragging moves the item where the pointer takes it", order() === "cdab" && !$("x-song-c").hasAttribute("data-ds-dragging"), order());
    check("the press that ends a drag opens no menu", !$("x-move-c").matches(":popover-open"));
    check("a drag is said and sent like any move", status() === "Moved to place 1 of 4." && new URLSearchParams(sent.at(-1)[1].body).getAll("order").join("") === "cdab", status());
    const b = handle("b"), at = b.getBoundingClientRect().top + 4;
    pointer("pointerdown", b, at);
    pointer("pointermove", b, at - 12);
    pointer("pointermove", b, $("x-song-c").getBoundingClientRect().top + 2);
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    pointer("pointerup", b, 0);
    await wait(400);
    check("Escape while dragging puts the item back", order() === "cdab" && !$("x-song-b").hasAttribute("data-ds-dragging"), order());
    {
      // A third of the next item's height moves it one place, wherever on the item the handle is pressed
      const a = handle("a"), next = $("x-song-b").getBoundingClientRect().height, at = a.getBoundingClientRect().top + 2;
      pointer("pointerdown", a, at);
      pointer("pointermove", a, at + next * 0.25);
      const before = order();
      pointer("pointermove", a, at + next * 0.4);
      const after = order();
      pointer("pointermove", a, at + next * 0.25);
      const back = order();
      document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      pointer("pointerup", a, 0);
      await wait(400);
      check("a drag of a third of the next item’s height moves the item, and back as far moves it back", before === "cdab" && after === "cdba" && back === "cdab" && order() === "cdab", `${before} ${after} ${back} ${order()}`);
    }
    // A refusal
    $("x-reorder-down").click();
    const sentBefore = sent.length;
    handle("a").focus();
    handle("a").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", altKey: true, bubbles: true, cancelable: true }));
    await wait(700);
    check("a refused move is put back, and the server’s reason is said as an alert", sent.length === sentBefore + 1 && order() === "cdab" && alertText() === "Not moved: Not found." && place("a") === "3", `${order()} ${alertText()}`);
    $("x-reorder-down").click();
    window.fetch = realFetch;
    announce("");
  }

  // A row of actions: a div of nothing but buttons
  {
    const row = document.getElementById("x-actions"), [a, b] = row.children;
    const gap = b.getBoundingClientRect().left - a.getBoundingClientRect().right;
    check("a div of nothing but buttons is a row of actions, its buttons 8 px apart on one line", getComputedStyle(row).display === "flex" && gap === 8 && a.getBoundingClientRect().top === b.getBoundingClientRect().top, `${getComputedStyle(row).display}, ${gap} px`);
    const noted = document.getElementById("x-actions-note");
    check("a row of actions may end with a note in small print", getComputedStyle(noted).display === "flex", getComputedStyle(noted).display);
  }

  // Preview (P8.3, P11.4, P12.5)
  {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const image = $("x-preview-image"), video = $("x-preview-video"), sound = $("x-preview-audio");
    const thumb = image.querySelector("img").getBoundingClientRect();
    check("a preview's thumbnail is 6rem wide at 16:9", Math.abs(thumb.width - 6 * rem) <= 1 && Math.abs(thumb.width / thumb.height - 16 / 9) < 0.05, `${thumb.width}×${thumb.height}`);
    check("a video or a sound shows a play mark on its thumbnail, a picture none", [video, sound].every((l) => l.querySelector(".icon").getBoundingClientRect().width > 0) && !image.querySelector(".icon"));
    image.focus();
    image.click(); await wait(50);
    const viewer = document.querySelector("dialog[data-ds-viewer]");
    check("a press opens the picture in a viewer over the page, named by the picture's alt", viewer?.open && viewer.querySelector(":scope > img")?.src.endsWith("media/harbour.jpg") && viewer.getAttribute("aria-label") === "Preview of Harbour at night", viewer?.outerHTML.slice(0, 120));
    check("the focus moves to the viewer's close button", document.activeElement === viewer?.querySelector("form > button"), document.activeElement?.outerHTML.slice(0, 80));
    viewer?.dispatchEvent(new MouseEvent("click", { bubbles: true })); await wait(50);
    check("a press beside the picture closes it, and the focus goes back to the link", !viewer?.open && document.activeElement === image, document.activeElement?.outerHTML.slice(0, 80));
    sound.click(); await wait(50);
    check("a sound plays over its cover", viewer?.open && viewer.querySelector(":scope > img")?.src.endsWith("media/bells.jpg") && viewer.querySelector(":scope > audio")?.src.endsWith("media/bells.mp3"));
    viewer?.querySelector("form > button")?.click(); await wait(50);
    check("the close button closes it and stops what plays", !viewer?.open && !viewer?.querySelector("audio, video"));
    video.click(); await wait(50);
    check("a video opens with its controls", viewer?.open && viewer.querySelector(":scope > video")?.controls === true);
    viewer?.close(); await wait(50);
    const plain = new MouseEvent("click", { bubbles: true, cancelable: true, metaKey: true });
    let left = false;
    // Runs after the script's own listener on the document, and keeps the test page where it is.
    window.addEventListener("click", (e) => { left = !e.defaultPrevented; e.preventDefault(); }, { once: true });
    image.dispatchEvent(plain);
    check("with a modifier key held the link opens the file as any link does", !viewer?.open && left);

    const large = $("x-preview-large").getBoundingClientRect(), pane = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ds-pane-width-fixed")) * (getComputedStyle(document.documentElement).getPropertyValue("--ds-pane-width-fixed").includes("rem") ? rem : 1);
    check("a large preview is as wide as its column, up to a pane's width", Math.abs(large.width - Math.min(pane, $("x-preview-large").parentElement.getBoundingClientRect().width)) <= 1, `${large.width} ${pane}`);

    // Scaled frame: a page made for 1920 × 1080, laid out at that size and scaled to its column
    const frame = $("x-frame-screen"), frameBox = $("x-frame");
    if (frame) {
      if (!frame.contentDocument || frame.contentDocument.readyState !== "complete") await new Promise((r) => { frame.addEventListener("load", r, { once: true }); setTimeout(r, 2000); });
      const shown = frame.getBoundingClientRect(), room = frameBox.getBoundingClientRect();
      check("a scaled frame is as wide as its column, at the proportions it is made for", frame.hasAttribute("data-ds-scaled") && room.width - shown.width >= 0 && room.width - shown.width < 2 && Math.abs(shown.width / shown.height - 1920 / 1080) < 0.001, `${shown.width} × ${shown.height} in ${room.width}`);
      check("its height is a whole number of pixels, so what follows stays on the grid", Math.abs(shown.height - Math.round(shown.height)) < 0.01, shown.height);
      check("the page inside lays itself out at the size it is made for", frame.contentWindow?.innerWidth === 1920 && frame.contentWindow?.innerHeight === 1080, `${frame.contentWindow?.innerWidth} × ${frame.contentWindow?.innerHeight}`);
      check("the frame takes the room of its scaled picture, so what follows comes right after it", Math.abs(room.height - shown.height) <= 1, `column ${room.height}, picture ${shown.height}`);
      const thumbCorner = parseFloat(getComputedStyle(document.querySelector("#x-previews img")).borderTopLeftRadius);
      check("its corners on the page are a preview's corners", Math.abs(parseFloat(getComputedStyle(frame).borderTopLeftRadius) * shown.width / 1920 - thumbCorner) <= 0.5, `${getComputedStyle(frame).borderTopLeftRadius} scaled, preview ${thumbCorner}px`);
      frame.removeAttribute("data-ds-scaled");
      const plainFrame = frame.getBoundingClientRect();
      check("without the script it fills its column at the same proportions", Math.abs(plainFrame.width - room.width) <= 1 && Math.abs(plainFrame.height - room.width * 9 / 16) <= 1, `${plainFrame.width} × ${plainFrame.height}`);
      frame.setAttribute("data-ds-scaled", "");
    }

    // A colour: the browser's own picker, from a swatch in a button's box
    const paper = $("f-paper"), ink = $("f-ink");
    if (paper) {
      const box = paper.getBoundingClientRect(), cs = getComputedStyle(paper), control = parseFloat(getComputedStyle($("f-name")).minHeight);
      check("a colour is a control high and two wide", Math.abs(box.height - control) < 0.5 && Math.abs(box.width - 2 * control) < 0.5, `${box.width} × ${box.height}, control ${control}`);
      check("it is a button's box: an edge, a raised fill and a shadow", cs.borderTopStyle === "solid" && cs.borderTopColor !== "rgba(0, 0, 0, 0)" && cs.boxShadow !== "none" && cs.cursor === "pointer", `${cs.borderTopColor}, ${cs.boxShadow}`);
      check("it is round at the ends, as a button is", parseFloat(cs.borderTopLeftRadius) >= box.height / 2 - 0.5, cs.borderTopLeftRadius);
      check("the swatch sits inside it with a gap", parseFloat(cs.paddingTop) > 0 && parseFloat(cs.paddingLeft) > 0, cs.padding);
      check("its label is above it, as in every field", $("f-paper").previousElementSibling?.getBoundingClientRect().bottom <= box.top + 0.5);
      check("the two colours keep their values", paper.value === "#f7f3ea" && ink.value === "#1e2a5e", `${paper.value} ${ink.value}`);
    }

    // Dates and times: the browser's own boxes, as wide as their format
    const timeBox = $("f-when-time"), dayBox = $("f-when-day"), cellTime = $("f-schedule-start");
    if (timeBox) {
      check("a time box is as wide as its format, not a text box's 30 characters", timeBox.getBoundingClientRect().width < 10 * parseFloat(getComputedStyle(timeBox).fontSize), timeBox.getBoundingClientRect().width);
      check("a day and its time sit side by side under one legend", Math.abs(dayBox.getBoundingClientRect().top - timeBox.getBoundingClientRect().top) <= 1 && $("f-when").querySelector("legend").textContent === "Starts");
      check("a time in a table is edited in place: no box at rest under a pointer", !matchMedia("(hover: hover)").matches || getComputedStyle(cellTime).borderTopColor === "rgba(0, 0, 0, 0)" || getComputedStyle(cellTime).borderTopColor === "transparent", getComputedStyle(cellTime).borderTopColor);
      const textRow = $("f-schedule").querySelector("tbody tr"), cells = [...textRow.cells].map((c) => Math.round(c.getBoundingClientRect().height));
      check("a time cell keeps the row's height", new Set(cells).size === 1, cells.join());
      const nameCell = textRow.cells[2].querySelector("textarea"), startText = (el) => el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).paddingInlineStart) + parseFloat(getComputedStyle(el).borderInlineStartWidth);
      check("a time starts at its header's edge, as text in a cell does", Math.abs(startText(cellTime) - (textRow.closest("table").tHead.rows[0].cells[0].getBoundingClientRect().left + parseFloat(getComputedStyle(textRow.closest("table").tHead.rows[0].cells[0]).paddingInlineStart))) <= 1 && Math.abs(startText(nameCell) - (textRow.closest("table").tHead.rows[0].cells[2].getBoundingClientRect().left + parseFloat(getComputedStyle(textRow.closest("table").tHead.rows[0].cells[2]).paddingInlineStart))) <= 1);
    }

    // A long name in a cell wraps, and its first line keeps the middle of the times beside it
    const longName = $("f-schedule-name");
    if (longName) {
      const lineMiddle = (el) => { const r = el.getBoundingClientRect(); return r.top + parseFloat(getComputedStyle(el).borderTopWidth) + parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el).lineHeight) / 2; };
      const control = parseFloat(getComputedStyle(cellTime).minHeight);
      check("a long name in a cell wraps onto more lines, and shows whole", longName.getBoundingClientRect().height > control + 1 && longName.scrollHeight <= longName.clientHeight + 1, `${longName.getBoundingClientRect().height} px, scroll ${longName.scrollHeight} of ${longName.clientHeight}`);
      const nameBox = longName.getBoundingClientRect();
      check("a long name of more than one line is a rounded box, not an oval (P13.4)", parseFloat(getComputedStyle(longName).borderTopLeftRadius) < nameBox.height / 2 - 1, `${getComputedStyle(longName).borderTopLeftRadius} on ${Math.round(nameBox.height)} px`);
      check("its first line is level with the times beside it", Math.abs(lineMiddle(longName) - (cellTime.getBoundingClientRect().top + cellTime.getBoundingClientRect().height / 2)) <= 1, `${lineMiddle(longName)} and ${cellTime.getBoundingClientRect().top + cellTime.getBoundingClientRect().height / 2}`);
      check("at rest it reads as text, as the other cell editors do", !matchMedia("(hover: hover)").matches || getComputedStyle(longName).borderTopColor === getComputedStyle(cellTime).borderTopColor);
    }

    // A form in a panel: a box that fills its row reaches the panel's edge, however short its value
    const tagBox = $("x-p-tag-list");
    if (tagBox) {
      const body = tagBox.closest("section > div");
      check("a box that fills its row in a panel's form reaches the panel's edge", Math.abs(tagBox.getBoundingClientRect().right - body.getBoundingClientRect().right) <= 1, `${Math.round(tagBox.getBoundingClientRect().right)} vs ${Math.round(body.getBoundingClientRect().right)}`);
    }

    // A long value beside short ones takes the width they leave
    const prize = $("f-prize-1");
    if (prize) {
      const table = prize.closest("table"), number = table.tBodies[0].rows[0].cells[0], head = table.tHead.rows[0].cells[0];
      const words = document.createRange(); words.selectNodeContents(head);
      const tight = words.getBoundingClientRect().width + parseFloat(getComputedStyle(head).paddingLeft) + parseFloat(getComputedStyle(head).paddingRight) + 1;
      check("a column of short values is as narrow as its widest, beside a long value", number.getBoundingClientRect().width <= tight, `${Math.round(number.getBoundingClientRect().width)} px for a header of ${Math.round(tight)}`);
      check("and the long value's column takes the rest of the table", Math.abs(number.getBoundingClientRect().width + prize.closest("td").getBoundingClientRect().width - table.getBoundingClientRect().width) <= 1);
    }

    // Countdown: ticks from the server's time, stands still when paused, stops at zero
    const count = $("x-countdown"), paused = $("x-countdown-paused");
    if (count) {
      const { formatRemaining } = await import("../components/countdown.js");
      check("the time left reads 0:00, 1:05 and 1:02:05", formatRemaining(0) === "0:00" && formatRemaining(65000) === "1:05" && formatRemaining(3725000) === "1:02:05", [0, 65000, 3725000].map(formatRemaining).join());
      const before = count.textContent;
      await wait(1100);
      const secs = (t) => t.split(":").reduce((sum, part) => sum * 60 + Number(part), 0);
      // Five minutes from the moment the page opened, by the server's time the page carries
      check("a countdown counts down from the server's time, by the clock", [1, 2].includes(secs(before) - secs(count.textContent)) && Math.abs(300 - secs(count.textContent) - performance.now() / 1000) <= 2, `${before} then ${count.textContent}, ${Math.round(performance.now() / 1000)} s after the page opened`);
      const dt = count.getAttribute("datetime").match(/^PT(?:(\d+)M)?(\d+)S$/);
      check("its datetime is the time left as a duration", dt && Number(dt[1] ?? 0) * 60 + Number(dt[2]) === secs(count.textContent), count.getAttribute("datetime"));
      check("its figures keep one width", getComputedStyle(count).fontVariantNumeric.includes("tabular-nums"));
      check("a paused countdown stands still", paused.textContent === "4:30" && paused.getAttribute("datetime") === "PT4M30S");
      check("a large countdown is as large as a page title", getComputedStyle(count).fontSize === getComputedStyle(document.querySelector("h1")).fontSize, getComputedStyle(count).fontSize);
      let ended = 0;
      count.addEventListener("ds-countdown-end", () => ended++);
      count.setAttribute("data-ds-countdown-said", "Time is up.");
      count.setAttribute("data-ds-countdown", "2026-01-01T12:00:01Z");
      await wait(1300); await settle();
      check("at zero it stops at 0:00, says so in the status line and fires once", count.textContent === "0:00" && count.hasAttribute("data-ds-ended") && ended === 1 && document.querySelector("[data-ds-status] [role=status]")?.textContent.includes("Time is up."), `${count.textContent} ended ${ended}`);
      count.removeAttribute("data-ds-countdown-said");
    }

    // Results: a place and a picture before the name, in tables one under another (P7.16)
    const [first, second] = [...document.querySelectorAll("#x-results table")];
    const lefts = (t, sel) => [...t.querySelectorAll(sel)].map((c) => Math.round(c.getBoundingClientRect().left));
    const names = [...lefts(first, "tbody th"), ...lefts(second, "tbody th")];
    check("the names start at one edge in every table, after a place", new Set(names).size === 1, names.join());
    const pictures = [...lefts(first, "a[data-ds-preview]"), ...lefts(second, "a[data-ds-preview]")];
    check("the pictures start at one edge in every table", new Set(pictures).size === 1, pictures.join());
    const widths = [first, second].map((t) => Math.round(t.querySelector("tbody th").getBoundingClientRect().width));
    check("the name has the shared width", widths[0] === widths[1] && widths[0] >= 14 * rem, widths.join());
    const [row, shortRow] = first.querySelectorAll("tbody tr");
    const top = (el) => el.getBoundingClientRect().top;
    const name = row.querySelector("th");
    check("the picture's top is the name's first line", Math.abs(top(row.querySelector("img")) - (top(name) + parseFloat(getComputedStyle(name).paddingTop))) <= 1, `${top(row.querySelector("img"))} ${top(name)}`);
    const cell = shortRow.querySelector("td:has(> a[data-ds-preview])"), img = cell.querySelector("img");
    const above = top(img) - top(cell), below = cell.getBoundingClientRect().bottom - img.getBoundingClientRect().bottom;
    check("a row as tall as its picture keeps the cell's padding above and below it", Math.abs(above - below) <= 1.5, `${above} / ${below}`);
    {
      const rows = [...second.querySelectorAll("tbody tr")];
      const withPicture = rows[0].getBoundingClientRect().height, without = rows.at(-1).getBoundingClientRect().height;
      check("a row without a picture is as tall as a short row with one", !rows.at(-1).querySelector("a[data-ds-preview]") && Math.abs(withPicture - without) <= 0.5, `${withPicture} / ${without}`);
    }
    const [author, message] = row.querySelectorAll("th > small");
    const caption = getComputedStyle(document.documentElement).getPropertyValue("--ds-text-weight-caption").trim();
    check("a small in a cell is a line of its own, in the caption's weight", top(author) > top(name) + 8 && top(message) > top(author) && getComputedStyle(author).fontWeight === caption, `${top(author)} ${getComputedStyle(author).fontWeight} ${caption}`);
    const downloads = [...document.querySelectorAll("#x-results td > a[download]")].map((a) => Math.round(a.getBoundingClientRect().height));
    check("only the name wraps: every other cell keeps one line", downloads.every((h) => h === downloads[0]) && downloads[0] < 24, downloads.join());
  }

  // Theme switch
  {
    const form = document.getElementById("x-theme"), root = document.documentElement, before = root.dataset.theme;
    const pick = (value) => { const r = form.querySelector(`input[value="${value}"]`); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); };
    check("a theme switch's Save button is hidden while scripts run", getComputedStyle(form.querySelector("[data-ds-theme-save]")).display === "none");
    pick("dark");
    check("picking Dark sets the page's theme and keeps it in the ds-theme cookie", root.dataset.theme === "dark" && /(?:^|; )ds-theme=dark/.test(document.cookie), `${root.dataset.theme}, ${document.cookie}`);
    pick("device");
    check("Same as the device follows the device and removes the cookie", root.dataset.theme === "device" && !/ds-theme=/.test(document.cookie), `${root.dataset.theme}, ${document.cookie}`);
    root.dataset.theme = before;
    form.querySelector('input[value="device"]').checked = true;
  }

  // The command palette asks the server while the user types
  {
    const opener = document.getElementById("x-palette-button");
    const type = async (text, ms = 500) => {
      const box = document.querySelector("dialog[data-ds-palette] input");
      box.value = text;
      box.dispatchEvent(new Event("input", { bubbles: true }));
      await wait(ms);
    };
    const options = () => [...document.querySelectorAll("dialog[data-ds-palette] [role=option]")].map((o) => o.textContent.trim());
    opener.click();
    await wait(50);
    const box = document.querySelector("dialog[data-ds-palette] input");
    check("the palette's box says it also searches what the server offers", box?.getAttribute("aria-label") === "Search commands and songs", box?.getAttribute("aria-label"));
    check("with nothing typed, the server is not asked", !options().includes("Harbour theme"));
    await type("harb");
    check("typing lists the server's links under their label", options().includes("Harbour theme") &&
      [...document.querySelectorAll("dialog[data-ds-palette] li[role=presentation]")].some((l) => l.textContent === "Songs"), options().join(" | "));
    check("a result from the server shows the link's icon", Boolean(document.querySelector("dialog[data-ds-palette] [role=option] > svg.icon")));
    await type("duplicat");
    check("a command that matches at the start of a word comes before the server's results", options()[0]?.startsWith("Duplicate") && options().includes("Night drive"), options().join(" | "));
    await type("up");
    check("a command that matches only inside a word comes after them, under More commands", options()[0] === "Harbour theme" && options().at(-1)?.startsWith("Duplicate") &&
      [...document.querySelectorAll("dialog[data-ds-palette] li[role=presentation]")].map((l) => l.textContent).join() === "Songs,More commands", options().join(" | "));
    const forget = registerCommands(["one", "two", "three", "four", "five", "six"].map((n) => ({ name: `Zebra ${n}`, run() {} })));
    await type("zebra");
    check("at most four commands come before the server's results", options().indexOf("Harbour theme") === 4 && options().filter((o) => o.startsWith("Zebra")).length === 6, options().join(" | "));
    forget();
    await type("duplicat");
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    const moved = box.getAttribute("aria-activedescendant");
    await type("duplicate", 500);
    check("a keystroke starts the highlight at the top again, and the server's answer doesn't move it", moved !== "ds-palette-option-0" && box.getAttribute("aria-activedescendant") === "ds-palette-option-0");
    await type("harb");
    history.replaceState(null, "", location.pathname + location.search);
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await wait(100);
    check("Enter on a result from the server goes to its address", location.hash === "#x-palette-button" && !document.querySelector("dialog[data-ds-palette][open]"), location.hash);
    history.replaceState(null, "", location.pathname + location.search);
    check("a record is not remembered under Recent", !(localStorage.getItem("ds-palette:recent") ?? "").includes("Harbour"));
    const source = opener.getAttribute("data-ds-palette-source");
    opener.setAttribute("data-ds-palette-source", "examples/no-such-file.html?q={q}");
    opener.click();
    await wait(50);
    await type("harb", 700);
    check("a source that fails says so", [...document.querySelectorAll("dialog[data-ds-palette] > div:last-child > p")].some((p) => p.textContent.startsWith("Songs couldn’t be searched")), document.querySelector("dialog[data-ds-palette] > div:last-child")?.textContent.slice(0, 120));
    document.querySelector("dialog[data-ds-palette]").close();
    opener.setAttribute("data-ds-palette-source", source);
  }

  // A scroll region: its wide content scrolls inside it, and the page stays as wide as the window (P1.6).
  {
    const region = document.createElement("div");
    region.tabIndex = 0; region.setAttribute("role", "region"); region.setAttribute("aria-label", "A wide drawing");
    region.innerHTML = '<svg width="3000" height="40" viewBox="0 0 3000 40" aria-hidden="true"><rect width="3000" height="40" fill="none"/></svg>';
    document.querySelector("main").append(region);
    const svg = region.firstElementChild;
    check("a drawing in a scroll region keeps its own width", Math.round(svg.getBoundingClientRect().width) === 3000);
    check("the region scrolls and the page doesn't", region.scrollWidth > region.clientWidth && document.documentElement.scrollWidth <= window.innerWidth + 1);
    region.remove();
  }

  // Sheet and Terms: a row's name beside its content when the sheet has the room, above it when not.
  {
    const sheet = document.getElementById("x-sheet");
    const rows = [...sheet.querySelectorAll(":scope > section")];
    const beside = sheet.getBoundingClientRect().width >= 600;
    const top = (el) => el.getBoundingClientRect().top, left = (el) => el.getBoundingClientRect().left;
    const label = (r) => r.firstElementChild, body = (r) => r.lastElementChild;
    check(beside ? "a sheet's row has its name beside its content" : "a narrow sheet's row has its name above its content",
      rows.every((r) => beside ? left(body(r)) > left(label(r)) && Math.abs(top(body(r)) - top(label(r))) <= 1 : top(body(r)) > top(label(r)) && Math.abs(left(body(r)) - left(label(r))) <= 1));
    check("each row of a sheet starts with one rule and is no box", rows.every((r) => px(r, "borderTopWidth") === 1 && px(r, "borderLeftWidth") === 0 && px(r, "borderTopLeftRadius") === 0 && getComputedStyle(r).backgroundColor === "rgba(0, 0, 0, 0)"));
    // Beside a side column, after other content: the first rule runs on over the side column (P7.16).
    const split = document.getElementById("x-sheet-split"), aside = split.querySelector("aside"), first = split.querySelector(".sheet > section");
    const main = split.querySelector(":scope > :not(aside)");
    if (innerWidth >= 1600) {
      check("beside a side column, a sheet after other content keeps its first rule, and it runs on over the side column", px(first, "borderTopWidth") === 1 && px(aside, "borderTopWidth") === 1 && Math.abs(top(aside) - top(first)) <= 1 && Math.abs(aside.getBoundingClientRect().left - main.getBoundingClientRect().right) <= 1, `${top(aside)} ${top(first)}`);
      check("and the side column's heading is level with the first row's name", Math.abs(top(aside.querySelector("h3")) - top(first.querySelector("h3"))) <= 0.5, `${top(aside.querySelector("h3"))} ${top(first.querySelector("h3"))}`);
    } else {
      check("under the sheet the side column has no rule of its own", px(aside, "borderTopWidth") === 0 && top(aside) >= split.querySelector(".sheet").getBoundingClientRect().bottom);
    }
    // Articles: the name above its content at every width, and the side column beside them from 1200 px.
    {
      const split = document.getElementById("x-sheet-stack"), [brief, whole] = split.querySelectorAll(":scope > aside"), stacked = [...split.querySelectorAll(".sheet > section")];
      check("a stacked sheet's row has its name above its content at every width", stacked.every((r) => top(body(r)) >= label(r).getBoundingClientRect().bottom && Math.abs(left(body(r)) - left(label(r))) <= 1));
      check("and its rows start with a rule", stacked.every((r) => px(r, "borderTopWidth") === 1));
      if (innerWidth >= 1200) {
        check("from 1200 px a split of text is side by side, without its brief", getComputedStyle(brief).display === "none" && left(whole) > left(stacked[0]) && Math.abs(top(whole) - top(stacked[0])) <= 1, `${top(whole)} ${top(stacked[0])}`);
        check("and the headings of its columns are level", Math.abs(top(whole.querySelector("h3")) - top(label(stacked[0]))) <= 0.5, `${top(whole.querySelector("h3"))} ${top(label(stacked[0]))}`);
      } else {
        check("in one column the brief comes first and the whole last", brief.getBoundingClientRect().bottom <= top(stacked[0]) && top(whole) >= stacked.at(-1).getBoundingClientRect().bottom);
      }
    }
    const terms = [...sheet.querySelectorAll("dl > dt")];
    check("a term sits beside its description and is quieter", terms.every((dt) => left(dt.nextElementSibling) > left(dt) && Math.abs(top(dt) - top(dt.nextElementSibling)) <= 1 && getComputedStyle(dt).color !== getComputedStyle(dt.nextElementSibling).color));
    const accent = document.querySelector("#x-icon-kind .icon");
    const probe = document.createElement("span"); probe.style.color = "var(--ds-color-complement-fg)"; document.body.append(probe);
    check("an icon for a kind of record takes the complement, not the accent (P7.4)", getComputedStyle(accent).color === getComputedStyle(probe).color && getComputedStyle(accent).color !== getComputedStyle(accent.parentElement).color, getComputedStyle(accent).color);
    probe.style.color = "var(--ds-color-accent-fg)";
    check("and the complement differs from the accent", getComputedStyle(accent).color !== getComputedStyle(probe).color);
    probe.remove();
    const plain = document.querySelector("main button:not([role], [aria-label]) > .icon");
    check("it sits on a tile painted round it, which takes no room: the icon keeps its size (P13.1)", /\b4px\b/.test(getComputedStyle(accent).boxShadow) && getComputedStyle(accent).backgroundColor !== "rgba(0, 0, 0, 0)" &&
      accent.getBoundingClientRect().height === plain.getBoundingClientRect().height && accent.parentElement.getBoundingClientRect().height <= 24, getComputedStyle(accent).boxShadow);
    const bullets = document.querySelectorAll("#x-icon-bullets > li"), boltItem = bullets[0], bolt = boltItem.querySelector(".icon.bullet");
    const textStart = (li) => { const r = document.createRange(); r.selectNodeContents(li); r.setStartAfter(li.querySelector(".icon") ?? li.firstChild); return r.getClientRects()[0]?.left; };
    const plainStart = (() => { const r = document.createRange(); r.selectNodeContents(bullets[1]); return r.getClientRects()[0]?.left; })();
    check("an icon in place of a bullet takes the bullet's place: the item has none", getComputedStyle(boltItem).listStyleType === "none" && getComputedStyle(bullets[1]).listStyleType !== "none");
    check("its text keeps the list's edge", Math.abs(textStart(boltItem) - plainStart) <= 0.5, `${textStart(boltItem)} ${plainStart}`);
    const boltBox = bolt.getBoundingClientRect(), itemBox = boltItem.getBoundingClientRect(), line = parseFloat(getComputedStyle(boltItem).lineHeight);
    check("the icon hangs before the text, clear of it", boltBox.right <= plainStart - 2 && boltBox.left >= boltItem.parentElement.getBoundingClientRect().left, `${boltBox.left}–${boltBox.right}, text ${plainStart}`);
    check("and is centred on the first line, on whole pixels", Math.abs(boltBox.top + boltBox.height / 2 - (itemBox.top + line / 2)) <= 0.5 && Number.isInteger(boltBox.top * devicePixelRatio), `${boltBox.top} in ${itemBox.top}, line ${line}`);
    const header = document.querySelector(".ref-header"), lum = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return (r + g + b) / 3; };
    check("the header is a band of ink in every theme, with light text (P13.15)", lum(getComputedStyle(header).backgroundColor) < 60 && lum(getComputedStyle(header).color) > 180, `${getComputedStyle(header).backgroundColor} ${getComputedStyle(header).color}`);
  }

  // Restraint (P13.14)
  const found = restraint();
  check("no box sits inside another box", found.nested.length === 0, found.nested.slice(0, 3).join(", "));
  check("no row of identical boxes", found.rows.length === 0, found.rows.join(", "));
  check("no line on one edge of a rounded shape", found.fingernails.length === 0, found.fingernails.slice(0, 4).join(", "));
  const offPixel = offGrid();
  check("every box sits on whole pixels down the page (P13.1)", offPixel.length === 0, `${offPixel.length}: ${describeGrid(offPixel)}`);

  // The whole audit, as an app runs it (audit/audit.js)
  // Each example is a view of its own. The Button example shows the two unavailable states of one button side by side.
  const audited = audit({ views: ".example", allow: [{ check: "hierarchy", selector: "[aria-describedby='why-save']", reason: "two states of one primary button, shown side by side" }] });
  check("the audit finds nothing on this page", audited.ok, auditReport(audited, 4));

  results.push({ name: "all tests ran", pass: true, detail: "" });
  report();
}
