# Material Design 3 layout: what to take

A review of Google's Material Design 3 layout guidance [material3-layout-2026] against our principles and tokens. Read on 2026-12-12.

**Decided on 2026-12-12:** the owner adopted all four proposals, and chose 14 px UI text in both densities. They are now P7.12–P7.15, P2.8 and P12.7 in [`principles.md`](../principles.md), and the layout tokens in [`tokens/`](../tokens/README.md). See [What was adopted](#what-was-adopted).

**What was read:**
- All 21 pages of [Foundations → Layout](https://m3.material.io/foundations/layout/layout-overview/overview), in 7 parts:
  - overview
  - parts of layout
  - adaptive design
  - the five breakpoints
  - grids, spacing and density
  - the scaffold: bars, rails and panes
  - the canonical layouts, and right-to-left (RTL) layouts
- The 3 pages of the separate spacing system: overview, applying spacing, tokens.

The site renders in the browser, so the text was read from pages rendered in headless Chrome.

**How much weight it carries:** level **D** in our [rubric](README.md#evidence-rubric). The layout pages cite no studies: this is Google's convention, made for Android first and said to apply to the web, with values in dp (about one CSS px).

So:
- **Where M3 conflicts with a better-evidenced rule of ours,** ours stands.
- **Where we have no evidence either,** M3's convention is a reasonable default. Matching a widely known system helps people who already use it (P12).

## In short

**Worth taking: conventions we don't have yet.**
1. **Width classes:** five named window widths, a pane count for each, and layout changes only at those widths.
2. **Pane patterns:** list-detail and supporting pane, with rules for selection, back buttons and kept state when the pane count changes.
3. **Layout tokens:** window margin, pane spacer, fixed pane widths.
4. **Two rules for component authors:** containers own their spacing, and components use logical properties.

**Already ours:**
- grouping by proximity before boxes (P7.1)
- density that doesn't change with window size (P7.12)
- targets sized by input type, not by device (P5.1, P5.2)
- keeping the user's place (P2.8)
- focus order and modal focus (P1)

**Not taking**, because our evidence or decisions say otherwise:
- 48 px targets for mouse use
- 40–60 characters per line
- density chosen by the user
- swapping navigation components when a desktop window is resized
- the "top 25% is out of reach" zone as a number

**Decided:** all four were adopted, and compact density now keeps UI text at 14 px, as M3 does.

## Comparison

| Topic | M3 says | Us today | Proposal |
|---|---|---|---|
| Window size | Five breakpoints by window width, not device | Only the 320 px reflow floor (P1.6) | Take the five as shared names (section 1) |
| Panes | 1–3 panes; at least one flexible; persistent tools beside the content, temporary tasks floating | Panels exist as components to build; no pane model | Take (section 2) |
| List-detail, supporting pane | Detailed state rules across pane counts | Nothing specific | Take (section 3) |
| Resized panes | Widths persist, even across breakpoints | P2.8 keeps selection, scroll and open panels | Extend P2.8 to pane widths (section 2) |
| Margins, spacer | 16 px at compact, 24 px above; 24 px between panes | No layout tokens | Take as tokens (section 4) |
| Spacing scale | Linear 8 dp scale, with 2–14 dp steps between | `space.0`–`space.64`, named by px | Ours already covers it; keep |
| Padding, gap, margin | Set padding and gap on the parent, not margins on children | Tokens are already `pad.*` and `gap.*` | Make it a component-author rule (section 4) |
| Leading and trailing | Logical names, so layouts mirror for RTL | Token names already use inline and block | Make logical properties a rule (section 4) |
| Density | Changes spacing, never text size; doesn't follow window size; users opt in | Fixed per app by the owner; compact dropped UI text from 14 to 13 px | Owner decision stands; text is now 14 px in both (section 5) |
| Targets | 48 × 48 px by default, smaller only "with caution" | 24 px for fine pointers (WCAG 2.5.8), 44 px on coarse pointers | Keep ours (section 5) |
| Line length | 40–60 characters per line | 50–75, 66ch by default (P8.6) | Keep ours (section 6) |
| Safe areas | Bars sit beside system UI; no primary content in the safety region | Nothing | Take for the app shell (section 6) |
| Navigation by width | Navigation bar at compact, rail from medium, expanded rail at large | P7.7: primary navigation visible on desktop | Use it when building navigation (section 6) |

## 1. Width classes

**What M3 says.**
- **Design for window widths, not devices.** A window's size changes with multi-window use, folding, rotation and resizing.
- **The five classes:**

  | Class | Width (dp ≈ CSS px) | Panes |
  |---|---|---|
  | Compact | under 600 | 1 |
  | Medium | 600–839 | 1; 2 only for low-density content such as settings |
  | Expanded | 840–1199 | 2 |
  | Large | 1200–1599 | 2 |
  | Extra-large | 1600 and up | 2; 3 at most |

- **Not every product needs every class:** large and extra-large exist mostly for desktop web.
- **Height classes exist** but are rarely needed, because most content scrolls vertically.
- **Moving up a class,** decide what to reveal, divide, resize, reposition or swap. Swap only components that do the same job, such as a navigation bar for a navigation rail, never a button for a menu.

**What we lack.** P1.6 sets a floor (reflow to 320 px) but no shared layout classes, so each app would invent its own.

**Adopted as P7.13 (Default):**
- Layout follows the width of the window, or of the pane through container queries, never the device or user agent.
- The five classes, with the names and widths above, are shared by every app. Each app uses only the classes it needs.
- Layout changes only at class boundaries, never gradually.
- At medium, two panes only for low-density content.
- Desktop tools keep their navigation and panels in the same places across classes. They collapse them rather than swap them, for example an expanded rail becomes icons with tooltips, and a side panel shrinks to its header. This keeps positions stable (P6.4) [cockburn-2007]. Swapping a bottom navigation bar for a rail stays allowed on mobile and public pages.

**Implementation.**
- **Queries can't read tokens.** CSS custom properties don't work in `@media` or `@container` conditions, so the breakpoints would ship as documented values in `dist/tokens.json`, and components write them as literals. The build can check that every width query in our CSS uses one of the five values.
- **Write media queries in `em`:** 37.5, 52.5, 75 and 100 em, which are 600, 840, 1200 and 1600 px at the default text size.
  - `em` in a media query follows the user's default text size, so someone with large default text gets the narrower layout sooner.
  - That suits P1.6, and it fits pane widths in `rem` (section 4).

## 2. Panes

**What M3 says.**
- **Structure:** a screen is built from bars (top app bar, bottom navigation bar), rails (navigation rail, toolbars) and panes. All content is in a pane.
- **Pane kinds:** fixed or flexible, permanent or temporary.
- **Three ways to show a pane:**
  - **co-planar,** side by side: for persistent utilities such as tool panels
  - **floating,** above the content: for temporary tasks such as a dialog
  - **docked** to an edge, such as a bottom sheet: on wider windows it becomes floating or co-planar
- **When the window changes,** panes show or hide, float, or reflow. For example, a supporting pane moves below the main one.
- **Resizing:**
  - a drag handle resizes panes and can snap to set widths
  - tapping the handle toggles between layouts
  - **persistent resizing** (the default) remembers the user's width after closing the app and across breakpoints: a layout collapsed to one pane stays collapsed
  - **temporary resizing,** for rarely resized supporting panes, resets when reopened
- **Accessibility:**
  - focus order follows the visual order of the panes
  - a modal floating pane takes focus and returns it to its trigger
  - a non-modal one is reachable in reading order

**Adopted:**
- **P2.8, extended (Should, as before):** pane widths and collapsed panes are part of the user's place. Remember them per app, and keep them when the window class changes. [iqbal-2007] [altmann-2002]
- **P7.14 (Default):** persistent tool panels (inspector, properties, layers) sit beside the content, never over it. Only temporary tasks float. This keeps compared values visible together (P7.5) [cowan-2001].
- **For the splitter component:** P5.3 already gives a 1 px splitter a wide hit area, and P1.4 requires a keyboard route. Build it as the APG window splitter pattern [aria-apg-2026]: `role="separator"` with a value, arrow keys to resize, and Enter to collapse or restore.

## 3. List-detail and supporting pane

**What M3 says.**
- **List-detail: a list of items and the selected item's details.**
  - **Panes:** one at compact, one (sometimes two) at medium, two from expanded.
  - **Single pane:** the back button appears only here, in the detail view.
  - **Two panes:** the selected state appears only here, in the list.
  - **No selection:** the detail pane shows an empty state.
  - **Going from one pane to two:** show both, with the selection.
  - **Going from two panes to one:** show the detail. With multi-select, show the list, with the items still selected. Return to whichever view was showing before.
  - **Kept state:** each detail view keeps its state, such as read or unread, and its scroll position.
- **Supporting pane: secondary content that only makes sense next to the primary content,** such as comments or properties. Content with a parent-child relationship uses list-detail instead.
  - **Size:** the primary area takes about two thirds of the width.
  - **At compact and medium,** the supporting pane goes below the primary one, or into a bottom sheet.
  - **From expanded,** it sits beside the primary one at a fixed 360 px.

**Why it matters to us.** List-detail is the admin pattern (customers → customer, invoices → invoice) and a common tool pattern (files → file). Supporting pane is the inspector.

**Adopted as P7.15 (Default):** take M3's list-detail and supporting-pane behaviour as the spec for those layouts. The parts about kept state are already P2.8. The inspector goes on the trailing side, which matches P7.8.

**Evidence.**
- Showing the list beside the detail is an *overview+detail* design. It keeps what is being compared in view [cowan-2001].
- A review of overview+detail interfaces is listed in [gaps.md](gaps.md#5-sources-to-add-once-verified) to read: its abstract reports no results we could cite.

## 4. Spacing and layout tokens

**What M3 says.**
- **Scale:** a linear scale on an 8 dp base, with smaller in-between steps (2, 4, 6, 10, 12, 14 dp). Tokens are named as multiples of 8: `space100` is 8 dp.
- **Three kinds of spacing:** padding (inside), gap (between) and margin (outside).
- **Positional names:** horizontal, vertical, leading, trailing, top and bottom. Leading and trailing swap sides in RTL languages.
- **Set padding and gap on the parent container.** Avoid margins on child elements: they are rarely uniform and need more tokens.
- **Layout values:** margins of 16 dp at compact and 24 dp above; 24 dp between panes. A fixed pane is 360 dp at expanded and 412 dp from large; a side sheet is at most 400 dp.
- **Spacing doesn't grow with text:** when text scales to 200%, spacing stays the same.

**Where we stand.**
- Our `space` scale already has M3's common values. It lacks 10, 14, 36, 56 and 72, and nothing needs them yet.
- Our role tokens are already `pad.*` and `gap.*` with inline and block names, the same split as M3's.
- We have no layout tokens.

**Adopted tokens (Default):**

| Token | Value | Note |
|---|---|---|
| `--ds-layout-margin` | 16 px at compact, 24 px from medium | In `px`: a frame that doesn't grow with text, as M3 says |
| `--ds-layout-spacer` | 24 px | The gap between co-planar panes |
| `--ds-pane-width-fixed` | 22.5 rem (360 px) at expanded, 25.75 rem (412 px) from large | In `rem`: panes hold text. With `em` breakpoints (section 1), a user with large text gets fewer panes rather than cramped ones |

In compact-density apps, panes may sit edge to edge, separated by a divider instead of the spacer. A divider is explicit grouping, which P7.1 allows where space alone is ambiguous.

**Adopted rules for component authors (P12.7, Default),** in [`tokens/README.md`](../tokens/README.md#rules-for-component-authors):
- **Containers own their spacing.** A container sets `padding` and `gap`; children set no outer margins. The exception is prose, where margins between paragraphs are the norm.
- **Use logical properties:** `padding-inline`, `margin-block-start`, `inset-inline-end` and so on. Our apps are left-to-right (Finnish, Swedish, English), so RTL support is insurance, not a goal. It costs nothing and matches our token names.

## 5. Density

**What M3 says.**
- **Two levers:**
  - *information density* changes a layout's margins, spacers and padding
  - *component scaling* steps each component down, removing 4 dp of vertical padding per step
- **Text size doesn't change with density.**
- **Who chooses:** density shouldn't change automatically with the breakpoint or orientation, and people opt in to it.
- **Where it doesn't apply:** menus and other focused tasks, and alerts such as dialogs and snackbars.
- **Targets:** the default is 48 × 48 px, and denser components go below that only "with caution".

**Where we agree.** Density doesn't follow window size: ours is fixed per app (P7.12). Our coarse-pointer mode follows the input, not the window, which is also M3's advice: design for touch, pointer and keyboard on every device.

**Where we differ, and why ours stands:**
- **Who chooses:** the owner, per app (decision of 2026-12-12), not the user.
- **Target size:** 24 px for fine pointers is the WCAG 2.5.8 floor [wcag22-2023], and 44 px on coarse pointers follows the touch studies behind P5.2. M3's 48 px is a touch number applied everywhere; dense desktop tools couldn't meet it.

**Text size in compact density (decided: 14 px in both).**
- **Before:** compact density dropped UI text from 14 to 13 px. M3 changes only spacing.
- **The 13 px was set while the body face was Noto Sans.** Measured on four lines of the specimen's UI text, Fira Sans at 14 px is only 3% wider than Noto Sans at 13 px, and Fira Sans at 13 px is 4% narrower.
- **Height:** in compact tables, rows are held at 24 px by the control height (P5.1). Keeping 14 px therefore costs about 3% of width against the original plan, and no height.
- **Legibility:** P8.5 allows dense labels below 16 px, but larger is more legible [legge-2011].

**For the components phase:**
- **Dialogs and confirmations:** M3 keeps them at default density. In our system a subtree can set `data-density="comfortable"`, so a compact app's dialogs could keep comfortable spacing at no cost. Decide this with the Dialog component.
- **Menus:** they follow the app's density, as desktop menus do, and their rows never go below the 24 px floor (P5.1).

## 6. Other points

- **Safe areas:** M3 reserves the screen edges for system UI, such as the status bar and the gesture bar, and keeps primary content out of them. On the web, the app shell sets `viewport-fit=cover` and pads its bars with `env(safe-area-inset-*)`. This is for the app shell component (Default).
- **Line length:** M3 asks for 40–60 characters per line at every width. P8.6 keeps 50–75 (66ch by default), which rests on reading studies [dyson-2004] [rello-2016].
- **Reach:** M3 says the top 25% of a landscape tablet is hard to reach. Our gaps list treats thumb-zone maps as illustrations, not measurements ([gaps.md](gaps.md)). P5.9 stands without the number.
- **Navigation by width:** a bottom navigation bar for 3–5 destinations at compact, a rail from medium, and a rail with labels at large. This is consistent with P7.7. Use it when building navigation components.
- **RTL details:** which icons mirror, progress bars that fill from the right, and media controls that stay left-to-right. Not relevant until an app ships a right-to-left language. Logical properties (section 4) keep that door open.
- **Grid columns and rulers:** M3's columns and alignment rulers are Compose-specific and give no values. CSS grid inside panes covers the same need.

## What was adopted

| Change | Where | Strength |
|---|---|---|
| Five width classes, pane counts, changes only at class boundaries, collapse rather than swap in desktop tools | P7.13; `breakpoint.*` in `tokens.json`; the build checks every width query | Default |
| Pane widths and collapsed panes remembered | P2.8 | Should |
| Persistent tool panels beside the content; only temporary tasks float | P7.14 | Default |
| List-detail and supporting-pane behaviour | P7.15; specs for the components phase | Default |
| `--ds-layout-margin`, `--ds-layout-spacer`, `--ds-pane-width-fixed` | `tokens/base/layout.tokens.json`, with `width-medium` and `width-large` modes | Default |
| Containers own spacing; logical properties | P12.7, and the component-author rules in `tokens/README.md` | Default |
| UI text 14 px in both densities; the build checks text sizes match | P7.12; `text.size.ui` moved to `tokens/base/typography.tokens.json` | Owner decision |
