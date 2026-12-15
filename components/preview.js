// Preview behaviour: a link with data-ds-preview opens its picture, video or sound in a viewer over the
// page. Load once per page:
//
//   <script type="module" src="/components/preview.js"></script>
//
//   <a href="/media/harbour.jpg" data-ds-preview><img src="/media/harbour-thumb.jpg" alt="Preview of Harbour at night"></a>
//
// data-ds-preview is "image" (or empty), "video" or "audio". A sound plays over a picture: data-ds-cover
// names a larger one, and the thumbnail is used without it. Without the script, or with a modifier key
// held, the link opens the file as any link does (P12.5).
//
// The viewer is one native dialog, made on first use. It moves focus to its close button, keeps Tab
// inside, and closes on Escape, the close button or a press on the backdrop: it shows something and asks
// nothing, so a stray press costs nothing. On closing it stops what plays and gives the focus back to the
// link (P11.4). Its name is the link's: the picture's alt.

const supported = typeof HTMLDialogElement !== "undefined";
let viewer = null;
let opener = null;

const media = (dialog) => dialog.querySelectorAll(":scope > :is(img, video, audio)");

// The picture is scaled to fit the window. A scale gives fractions of a pixel, and centring halves
// them again, which blurs the picture's edge and the close button (P13.1). Once its own size is known
// the picture takes the largest whole-pixel size that fits, and the viewer a whole-pixel place.
function fit(dialog) {
  const shown = dialog.querySelector(":scope > :is(img, video)");
  if (!shown || !dialog.open) return;
  const natural = shown instanceof HTMLVideoElement ? [shown.videoWidth, shown.videoHeight] : [shown.naturalWidth, shown.naturalHeight];
  if (!natural[0] || !natural[1]) return;
  shown.style.inlineSize = shown.style.blockSize = "";
  const limit = getComputedStyle(shown);
  const scale = Math.min(1, parseFloat(limit.maxInlineSize) / natural[0], parseFloat(limit.maxBlockSize) / natural[1]);
  const w = Math.floor(natural[0] * scale), h = Math.floor(natural[1] * scale);
  shown.style.inlineSize = `${w}px`;
  shown.style.blockSize = `${h}px`;
  const view = document.documentElement;
  // Centred, so the left edge serves either writing direction. A place, as the other popups' scripts set it.
  Object.assign(dialog.style, { margin: "0", right: "auto", bottom: "auto",
    left: `${Math.floor((view.clientWidth - w) / 2)}px`, top: `${Math.floor((view.clientHeight - h) / 2)}px` });
}

function build() {
  const dialog = document.createElement("dialog");
  dialog.setAttribute("data-ds-viewer", "");
  const form = document.createElement("form");
  form.method = "dialog";
  const close = document.createElement("button");
  close.type = "submit";
  // The sprite's address is read from an icon already on the page, as the other scripts do.
  const sprite = document.querySelector("svg.icon > use")?.getAttribute("href")?.split("#")[0];
  if (sprite !== undefined) {
    close.setAttribute("aria-label", "Close");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `${sprite}#x`);
    svg.append(use);
    close.append(svg);
  } else {
    close.textContent = "Close";
  }
  form.append(close);
  dialog.append(form);
  dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("load", () => fit(dialog), true); // a picture's load doesn't bubble
  dialog.addEventListener("loadedmetadata", () => fit(dialog), true);
  addEventListener("resize", () => fit(dialog));
  dialog.addEventListener("close", () => {
    for (const m of media(dialog)) m.remove(); // stops playback and lets the browser drop the file
    dialog.removeAttribute("style");
    const back = opener;
    opener = null;
    if (back?.isConnected) back.focus({ preventScroll: true });
  });
  return dialog;
}

/** Opens a preview link's file in the viewer. */
export function openPreview(link) {
  viewer ??= build();
  if (!viewer.isConnected) document.body.append(viewer); // a page that swaps its body may have taken it
  for (const m of media(viewer)) m.remove();
  const kind = link.getAttribute("data-ds-preview") || "image";
  const thumb = link.querySelector("img");
  const name = link.getAttribute("aria-label") || thumb?.alt || link.textContent.trim();
  viewer.setAttribute("aria-label", name);
  if (kind === "video") {
    const video = document.createElement("video");
    Object.assign(video, { src: link.href, controls: true, autoplay: true, playsInline: true });
    viewer.append(video);
  } else if (kind === "audio") {
    const cover = document.createElement("img");
    cover.src = link.getAttribute("data-ds-cover") || thumb?.currentSrc || thumb?.src || "";
    cover.alt = "";
    const audio = document.createElement("audio");
    Object.assign(audio, { src: link.href, controls: true, autoplay: true });
    viewer.append(cover, audio);
  } else {
    const picture = document.createElement("img");
    picture.src = link.href;
    picture.alt = name;
    viewer.append(picture);
  }
  opener = link;
  viewer.removeAttribute("style");
  if (!viewer.open) viewer.showModal();
  fit(viewer); // a picture the browser already holds is loaded at once
}

if (supported) {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[data-ds-preview]") : null;
    if (!link || link.closest("[data-ds-off]")) return;
    event.preventDefault(); // the link's own address is the route without the script
    openPreview(link);
  });
}
