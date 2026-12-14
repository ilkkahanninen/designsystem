// An example config for audit/visual.mjs, run on the design system's own example pages:
//
//   node audit/visual.mjs integrations/visual.example.mjs
//
// An app's config sits in the app, says how to start the app with its fixed content and lists its
// screens. Copy this one to start. The comments in audit/visual.mjs and audit/runner.mjs say what
// each field takes.

import { tmpdir } from "node:os";
import { join } from "node:path";

export default {
  // An app with a server: { command: "./gradlew run --args='--port {port} --fixture visual'", ready: "/health" }
  start: { files: ".." },
  out: join(tmpdir(), "ds-visual-example"),
  widths: [500, 1300],
  timezone: "Europe/Helsinki",

  // A screen that needs someone signed in names one of these. Each signs in once, and its cookies
  // are kept for its screens:
  //   sessions: {
  //     admin: async (page) => {
  //       await page.open("/login");
  //       await page.fill("#username", "admin");
  //       await page.fill("#password", "password");
  //       await page.click("button[type=submit]");
  //       await page.wait("location.pathname !== '/login'");
  //     },
  //   },

  screens: [
    { name: "plain", path: "/docs/examples/plain.html", enforced: true },
    { name: "plain-dark", path: "/docs/examples/plain.html", enforced: true, scheme: "dark", widths: [1300] },
    {
      name: "plain-menu",
      path: "/docs/examples/plain.html",
      enforced: true,
      full: false,
      // A setup runs after the page has loaded, with real input: here it opens the song's menu.
      setup: async (page) => {
        await page.click('header button[aria-controls="song-menu"]');
        await page.wait("document.getElementById('song-menu').matches(':popover-open')");
      },
    },
    { name: "page", path: "/docs/examples/page.html", enforced: true },
  ],
};
