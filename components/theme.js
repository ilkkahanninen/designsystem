// Theme switch: the user's choice of light, dark or the device's own setting (P8.4), applied the moment it
// is picked and remembered on this device.
//
//   <form method="post" action="/theme" data-ds-theme>
//     <fieldset class="row">
//       <legend>Theme</legend>
//       <label><input type="radio" name="theme" value="device" checked><span>Same as the device</span></label>
//       <label><input type="radio" name="theme" value="light"><span>Light</span></label>
//       <label><input type="radio" name="theme" value="dark"><span>Dark</span></label>
//     </fieldset>
//     <button type="submit" data-ds-theme-save>Save</button>
//   </form>
//
// Picking a theme sets data-theme on the page and keeps the choice in a cookie, ds-theme, for a year. "device"
// removes the cookie. A page rendered on the server reads the cookie and writes data-theme into the html
// element, so the page never flashes the other theme. A page made in the browser reads it in a script in its
// head, before anything is drawn:
//
//   <script>{ const t = document.cookie.match(/(?:^|; )ds-theme=(light|dark)/); if (t) document.documentElement.dataset.theme = t[1]; }</script>
//
// With scripting off the Save button shows, and the form posts as any form does. The app sets the same cookie
// and answers with the page.

const NAME = "ds-theme";
const THEMES = ["device", "light", "dark"];

/** The theme this device keeps: "light", "dark" or "device". */
export function savedTheme() {
  const match = document.cookie.match(/(?:^|; )ds-theme=([a-z]+)/);
  return match && THEMES.includes(match[1]) ? match[1] : "device";
}

/** Applies a theme to the page and keeps it on this device. */
export function setTheme(theme) {
  if (!THEMES.includes(theme)) return;
  document.documentElement.dataset.theme = theme;
  document.cookie = theme === "device"
    ? `${NAME}=; path=/; max-age=0; SameSite=Lax`
    : `${NAME}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
}

document.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.type !== "radio" || input.name !== "theme") return;
  if (!input.closest("form[data-ds-theme]") || input.closest("[data-ds-off]")) return;
  setTheme(input.value);
});
