// Status region: announces dynamic updates through the page's one live region (P1.5). No dependencies.
//
//   import { announce } from "/components/status.js";
//   announce("3 patterns saved", { tone: "success" });
//   announce("The server can't be reached. Your changes are kept on this device.", { level: "alert" });
//
// Without importing: dispatch an event. htmx does this for a response header:
//   HX-Trigger: {"ds:announce": {"message": "Song saved", "tone": "success"}}
//
// level  "status" (default): spoken when the screen reader is idle. Confirmations, progress, results.
//        "alert": spoken at once. Only for errors that block the task.
// tone   "info" (default for status), "success", "warning" or "danger" (default for alert): the icon shown.
//
// The message stays until the next one (P11.8). Focus never moves.

const TONES = new Set(["info", "success", "warning", "danger"]);
const WRITE_DELAY = 50; // ms between clearing and writing. A timer, not an animation frame: frames stop in a background tab.
let pending = 0;

function region() {
  let el = document.querySelector("[data-ds-status]");
  if (el) return el;
  // The region should be in the base layout from page load: a live region added late may miss
  // its first message. This fallback keeps announce() from failing silently.
  console.warn("status.js: no [data-ds-status] element in the page; add the status region to the base layout (P1.5).");
  el = document.createElement("div");
  el.className = "ds-status ds-visually-hidden";
  el.setAttribute("data-ds-status", "");
  el.innerHTML = '<p role="status"></p><p role="alert"></p>';
  document.body.append(el);
  return el;
}

/**
 * Shows and announces a message.
 * @param {string} message Plain text. Say what happened, in the user's words (P9.7).
 * @param {{ level?: "status" | "alert", tone?: "info" | "success" | "warning" | "danger" }} [options]
 */
export function announce(message, { level = "status", tone } = {}) {
  const el = region();
  const status = el.querySelector('[role="status"]');
  const alert = el.querySelector('[role="alert"]');
  if (!status || !alert) return;
  const target = level === "alert" ? alert : status;
  const text = String(message ?? "").trim();
  // Clear first and write a moment later, so the same message twice in a row is spoken twice.
  status.textContent = "";
  alert.textContent = "";
  el.removeAttribute("data-fresh");
  clearTimeout(pending);
  if (!text) return void el.removeAttribute("data-tone");
  el.dataset.tone = TONES.has(tone) ? tone : level === "alert" ? "danger" : "info";
  pending = setTimeout(() => {
    target.textContent = text;
    el.setAttribute("data-fresh", "");
  }, WRITE_DELAY);
}

/** Empties the status region, for when its message no longer applies. */
export function clearStatus() {
  announce("");
}

if (typeof document !== "undefined") {
  document.addEventListener("ds:announce", (event) => {
    const d = event.detail;
    if (d && typeof d === "object") announce(d.message ?? d.value, d);
    else announce(d);
  });
}
