# Tablekeeper

The first app to take the design system into use. Tablekeeper is a prep tool for tabletop game masters: server-rendered pages (Kotlin, Ktor, Pebble, htmx), many forms, tables of records per campaign.

## Decisions

| Decision | Choice | By |
|---|---|---|
| Density | Comfortable | Owner |
| Accent | Violet | Owner |
| Theme | Light only for now. The app has no theme setting. | Claude, to be confirmed |
| Delivery | A git submodule pinned to one commit of the public repository | Owner |
| Visual checks | The audit on every screen at 500, 900 and 1300 px in CI. Screenshots are saved, not compared. | Owner |
| Prints (PDF) | Unchanged. Paper has its own typography. | Claude, to be confirmed |

## Findings

### Before the app was touched: the audit on the design system's own pages

Writing the audit and running it on the reference page and the two example screens found faults in the design system itself.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Reference page | 19 tables of rules were plain tables with the page's own styles, not the table component | Fault | The markdown renderer writes `ds-table`. New variants `ds-table--wrap` (cells wrap and align to the top) and `ds-table--flush` (no outer padding, for running text). The page's table styles are deleted. |
| Reference page | Code inside a caption was 11.25 px, under the 12 px caption size (P8.5) | Fault | `code, kbd, samp, pre` never go under the caption size (`components/base.css`) |
| Reference page | The page restyled a component: `.ref-switch .ds-select { inline-size: auto }` | Gap | New `ds-select--auto`: a select as wide as its longest option |
| Reference page | The current width class was marked with the page's own row tint | Gap | A table row with `aria-current="true"` looks like a selected row |
| Reference page | Two captions ran to about 125 characters a line (P8.6) | Fault | Captions keep to the 80 character measure |
| Layout screen | The app title link was 20 px tall beside other targets (P5.1) | Fault | `ds-shell__title` is a 24 px target |
| Layout screen | The edge-to-edge splitter is 9 px across, under the 24 px of P5.1 | App decision | Kept, as the convention of desktop tools, with the arrow keys as the other route. Recorded in the splitter's rules. The audit asks for 8 px under a mouse and 24 px under a coarse pointer. |

### Wiring and the visual test suite

The app pins the design system as a submodule, and its build copies `dist/`, `fonts/` and `components/*.js` under `/static/ds`. `-PdesignSystem=../designsystem` builds against a working copy, so a change here can be tried before it is committed.

A second page layout, `shell.peb`, is built from the app shell. A template moves by extending it in place of the old layout, which keeps the old stylesheet to itself. Nothing bleeds from one to the other, and the old layout goes when the last page has moved.

The first run of the visual tests, before any screen moved: 35 screens at three widths, 22,870 findings. Most are one finding for each rule of the old stylesheet on each page.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| All | Docker's build context and CI's checkout need the submodule | App decision | `COPY designsystem` in the Dockerfile, `submodules: true` in both checkout steps |
| All | The audit is an ES module, and a test injects it into a page it doesn't own | None | It works as written: injected as a module script, it sets `globalThis.dsAudit` |

### Slices

#### 1. Sign-in pages: log in, sign up, change password, the user menu

Seven screens are enforced: each form, each with its errors, and the user menu open.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Sign up, change password | The server reported one error at a time, with no field | App decision | The server now gives every error at once, by field. The templates render the error summary and the error at each field. |
| Log in | A wrong name or password belongs to no one field | Gap | New rule and style: such an error is a list item with no link in the summary |
| All three | The page heading sat right on the form, and the line under the form right on its button. The audit passed it. | Gap, audit gap | New `ds-page`: a page's content in one column, a group gap apart. New audit check `spacing` (C4, C10): a heading, a form or a table never touches the block above or below it. Planted fault added. |
| All three, at 500 px | The status line sat 56 px above the window's bottom edge, clearing a navigation bar the pages don't have | Fault | The shell clears the bar only when it has navigation. Seen in the screenshot, with no test of its own here. |
| User menu | Log out is a POST, and a form inside the menu breaks it | Gap (docs) | Documented: a submit button with the `form` attribute, and the form beside the menu |
| User menu | Must open before the script loads | None | `popovertarget` already does it. Now said in the menu's rules. |
| All three | Page titles joined the page and the app with a centre dot, which the copy rules exclude | App decision | "Log in \| Tablekeeper". The design system has no rule for a title's separator yet. |
| All three | A real server form: a full page load, the error summary focused on arrival, and the same page with no script | None | Works as written. This settles part of open question 4. The htmx swap is still to be tried, on the node page. |

#### 2. The shell: navigation, Find, the Create menu, and the first pages inside it

The home page and the list of random tables moved with the shell, since the campaign's navigation only shows on a campaign's pages. Fifteen screens are enforced. The tables page with the Create menu open and with Find open are among them.

| Screen | Finding | Kind | Settled by |
|---|---|---|---|
| Every campaign page | Find searched the campaign's pages on the server as you type. The command palette listed only what is on the page. | Gap | The palette takes a source: `data-ds-palette-source` on its opener. It asks the server while the user types and lists the links it gets back. Nine tests on the reference page. |
| Find | Typing a page's name listed twelve "Create" commands first, each matching one letter somewhere. Seen in the screenshot. | Fault | With a source the list is in three parts: at most four commands that match at the start of a word, the server's results, then the other commands. The last part waits for the answer, so nothing moves under the pointer. |
| Find | "Create: Room" was followed by the menu's name, "Create" | Fault | The palette leaves out the place when the name starts with it |
| Every campaign page | The old header held a trail: app, campaign, page | Gap | New Breadcrumb component, first in the page's content. The app's name is left out, and so is the page itself when the heading under it says the same. |
| Home, Tables | Sections of a page (a table, then "New campaign", then "Import campaign") had one even gap, so no heading belonged to its form | Gap | New `ds-page__section`: a heading close to its content, sections further apart |
| Home | Import takes a file. The system had no file control. | Gap | New `ds-file`: the native control, with its button drawn as a secondary button |
| Home | Three lines of legal text at the foot | Gap | New `ds-caption` for secondary text in the caption size |
| Home | The audit called © an emoji | Audit fault | The legal marks © ® ™ are text. Planted on the faults page as a case that must pass. |
| Tables, with Find open | The audit measured links under the open dialog against the rows of the dialog | Audit fault | Two targets crowd each other only in the same layer: the page, or one open menu or dialog. Planted as a case that must pass. |
| Tables, Home | Two primary buttons: Create in the header and the form's own. The audit passed it. | Fault, audit gap | Create is a plain button. New audit check `hierarchy` (D4): one primary button in a view. A caller names the views of a page with `views`. Planted fault. |
| Home, Tables | A table of two short columns stretched over 1,250 px, its cells 490 px apart. The audit passed it. | Gap | New `ds-table--fit`: as wide as its columns need. Not automated: a check for wide gaps also fired on our own tool screens, where a name at the start and numbers at the end is the convention. Checklist item L6 now names the case. |
| Home, Tables | The node types and the map had icons in the old set under other names. Two concepts were missing. | Gap | New icon concepts `map` and `filter`. The app maps its old names to the design system's until the modules are renamed in the clean-up. |
| Home, Tables | An empty name was refused with a bare line of text on an empty page | App decision | The server returns the page with the error summary and the error at the field. A file that can't be imported is reported the same way. |
| All | A full-page screenshot showed the status line across the middle of a long page, hiding a line of text | Test | The test makes the window as tall as the page before the screenshot. In the playbook. |
| All | While a second copy of the app was started from the same folder, its build replaced the design system files under the running tests | Test | Noted in the playbook: one build at a time in an app's folder. |
