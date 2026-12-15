// Scaled frame: an iframe of a page made for one size, such as a big screen's 1920 × 1080, shown whole in
// the room there is. Load once per page:
//
//   <script type="module" src="/components/frame.js"></script>
//
//   <iframe src="/screen" width="1920" height="1080" title="The big screen" data-ds-scale></iframe>
//
// width and height are the size the page is made for. The frame is laid out at that size and scaled down to
// the width of its container, so the page inside lays itself out as it does on the real screen, only smaller.
// Without the script the frame fills the width at 16:9, and the page lays itself out for the smaller size
// (P12.5).
//
// A region that refreshes (refresh.js) replaces what is in it: keep the frame outside one, or the page in it
// loads again with every refresh.

const SELECTOR = "iframe[data-ds-scale]";
const watched = new WeakMap(); // a container -> the frames in it

function sizeOf(frame) {
  const width = Number(frame.getAttribute("width")), height = Number(frame.getAttribute("height"));
  return width > 0 && height > 0 ? [width, height] : null;
}

function fit(frame) {
  const size = sizeOf(frame), container = frame.parentElement;
  if (!size || !container) return;
  const [width, height] = size;
  const style = getComputedStyle(container);
  const room = container.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
  if (room <= 0) return;
  // Never larger than the page is made for: past that the picture would only blur. The height is rounded down
  // to a whole pixel, so what follows the frame stays on the pixel grid (P13.1).
  const scale = Math.min(1, Math.floor(Math.min(1, room / width) * height) / height);
  frame.style.setProperty("--_width", `${width}px`);
  frame.style.setProperty("--_height", `${height}px`);
  frame.style.setProperty("--_scale", String(scale));
  // The scale starts at the frame's start edge, which is on the right in right-to-left text
  frame.style.transformOrigin = getComputedStyle(frame).direction === "rtl" ? "top right" : "top left";
  frame.setAttribute("data-ds-scaled", "");
}

const observer = typeof ResizeObserver !== "undefined"
  ? new ResizeObserver((records) => {
    for (const { target } of records) (watched.get(target) ?? []).forEach(fit);
  })
  : null;

function watch(frame) {
  const container = frame.parentElement;
  if (!container || !sizeOf(frame) || frame.closest("[data-ds-off]")) return;
  const frames = watched.get(container) ?? new Set();
  if (frames.has(frame)) return;
  frames.add(frame);
  watched.set(container, frames);
  observer?.observe(container);
  fit(frame);
}

if (typeof document !== "undefined") {
  const all = (root = document) => root.querySelectorAll(SELECTOR).forEach(watch);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => all());
  else all();
  // Frames that arrive later, such as in a dialog filled by a script
  new MutationObserver((records) => {
    for (const record of records) for (const node of record.addedNodes) {
      if (!(node instanceof Element)) continue;
      if (node.matches(SELECTOR)) watch(node);
      all(node);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
}
