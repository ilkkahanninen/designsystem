// Panel memory: a panel that folds stays as the user left it (P2.8). No dependencies.
// Load once per page:
//
//   <script type="module" src="/components/panel.js"></script>
//
//   <details class="ds-panel" open data-ds-key="envelope">…</details>
//
// The open attribute in the markup is the default. Without the script the panel still folds.

const STORE = "ds-panel:";

function read(key) {
  try {
    return localStorage.getItem(STORE + key);
  } catch {
    return null;
  }
}

/** Opens or closes the panels under root as the user left them. Call it after a swap. */
export function initPanels(root = document) {
  for (const panel of root.querySelectorAll("details.ds-panel[data-ds-key]")) {
    const saved = read(panel.getAttribute("data-ds-key"));
    if (saved !== null) panel.open = saved === "open";
  }
}

if (typeof document !== "undefined") {
  // The toggle event doesn't bubble: listen while it travels down.
  document.addEventListener("toggle", (event) => {
    const panel = event.target instanceof HTMLDetailsElement && event.target.matches(".ds-panel[data-ds-key]") ? event.target : null;
    if (!panel) return;
    try {
      localStorage.setItem(STORE + panel.getAttribute("data-ds-key"), panel.open ? "open" : "closed");
    } catch {
      // Storage is full or off: the state lasts for this page only.
    }
  }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => initPanels(), { once: true });
  else initPanels();
}
