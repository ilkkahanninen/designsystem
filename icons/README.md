# Icons

The design system's icons: [Tabler Icons](https://tabler.io/icons), outline style, self-hosted under the MIT License (see [`tabler/LICENSE`](tabler/LICENSE)). Chosen by the owner on 2026-12-12. The criteria and measurements are in [`tokens/icons.md`](../tokens/icons.md).

| File | Purpose |
|---|---|
| `tabler/outline/` | The icons, one SVG file each, named as Tabler names them. |
| `tabler/filled/` | Filled variants, where Tabler has one. Only for a selected or switched-on state. |
| `concepts.json` | Which icon stands for which concept. |
| [`../dist/icons.svg`](../dist/icons.svg) | The sprite, built by `node scripts/build-icons.mjs`. |

## Use

From the sprite, in any stack:

```html
<svg class="icon" aria-hidden="true"><use href="/dist/icons.svg#trash"/></svg>
```

Or paste the file's content inline and give the `<svg>` the class `icon`. In React, Svelte or Solid, Tabler's own packages give the same drawings.

Rules for authors:

- **One icon per concept** ([P13.3](../principles.md#p13-beautiful-through-order-and-finish)). Look the concept up in the table below before reaching for an icon. Never use one icon for two meanings, or two icons for one. [isherwood-2007]
- **Icon plus a visible label by default.** Icon-only controls are for frequent, learned actions in dense desktop toolbars, and never on touch layouts. [wiedenbeck-1999] [harley-2014]
- **Decorative icons are hidden:** an icon next to its label gets `aria-hidden="true"`. An icon-only control gets an accessible name on the control, and a Tooltip that also opens on keyboard focus. [wcag22-2023]
- **Size and weight come from tokens:** `--ds-icon-size` (16 px, or 20 px under a coarse pointer), `--ds-icon-size-lg` (24 px) and `--ds-icon-stroke`. Don't scale icons with `font-size` or set a stroke by hand.
- **Colour is `currentColor`.** An icon takes the colour of the text it sits with.
- **Filled variants mark a state** (pinned, starred), next to a second cue such as a pressed background ([P8.3](../principles.md#p8-easy-to-read)). They are not a second style.
- **Status always carries its icon:** `info-circle`, `circle-check`, `alert-triangle` and `alert-circle`, together with colour and text (P8.3).

## Adding an icon

1. Check the table: the concept may already have an icon.
2. Find the icon on [tabler.io/icons](https://tabler.io/icons). Copy its outline SVG to `tabler/outline/<name>.svg`, without the `class` attribute and the empty bounding `<path>`. Copy the filled variant too if a state needs it.
3. Add the concept to `concepts.json`.
4. Test a new, unfamiliar icon with an open "what does this mean?" question before relying on it without a label. [iso9186-1-2014]
5. Run `node scripts/build-icons.mjs`. It refuses icons that share a concept, files that aren't plain 24-unit `currentColor` SVGs, and icons no concept uses.

If Tabler has no icon for a concept, use a label without an icon. Don't draw one in another style, and don't borrow from another set.

## Concepts

The "Lucide name before" column is for migrating a private game, retrotracker and tablekeeper, which used Lucide until this decision.

<!-- concepts:start -->
| Concept | Icon | Filled variant | Used by | Lucide name before |
|---|---|---|---|---|
| close | `x` | yes | components, retrotracker, a private game | `x` |
| check | `check` | yes | components, retrotracker | `check` |
| chevron-down | `chevron-down` | yes | components, retrotracker | `chevron-down` |
| chevron-up | `chevron-up` |  | components | `chevron-up` |
| chevron-left | `chevron-left` |  | components, retrotracker, a private game | `chevron-left` |
| chevron-right | `chevron-right` | yes | components, retrotracker | `chevron-right` |
| select-arrows | `selector` |  | components | `chevrons-up-down` |
| arrow-up | `arrow-up` |  | components, retrotracker | `arrow-up` |
| arrow-down | `arrow-down` |  | components, retrotracker | `arrow-down` |
| arrow-left | `arrow-left` |  | components | `arrow-left` |
| arrow-right | `arrow-right` |  | components | `arrow-right` |
| plus | `plus` | yes | components, retrotracker, a private game | `plus` |
| minus | `minus` |  | components, retrotracker, a private game | `minus` |
| search | `search` | yes | components, tablekeeper, a private game | `search` |
| more-horizontal | `dots` | yes | components, tablekeeper | `ellipsis` |
| more-vertical | `dots-vertical` | yes | components | `ellipsis-vertical` |
| menu | `menu-2` | yes | components, partyboi | `menu` |
| info | `info-circle` | yes | components, retrotracker, partyboi | `info` |
| error | `alert-circle` | yes | components | `circle-alert` |
| warning | `alert-triangle` | yes | components | `triangle-alert` |
| success | `circle-check` | yes | components | `circle-check` |
| help | `help-circle` | yes | components, a private game | `circle-question-mark` |
| external-link | `external-link` | yes | components | `external-link` |
| show | `eye` | yes | components | `eye` |
| hide | `eye-off` |  | components | `eye-off` |
| calendar | `calendar` | yes | components, tablekeeper, partyboi | `calendar` |
| clock | `clock` | yes | components | `clock` |
| filter | `filter` | yes | tablekeeper | `filter` |
| sort | `arrows-sort` |  | components | `arrow-up-down` |
| drag-handle | `grip-vertical` |  | components | `grip-vertical` |
| spinner | `loader-2` |  | components | `loader-circle` |
| settings | `settings` | yes | components, retrotracker, partyboi | `settings` |
| undo | `arrow-back-up` |  | components, retrotracker | `undo-2` |
| redo | `arrow-forward-up` |  | components, retrotracker | `redo-2` |
| copy | `copy` | yes | components, retrotracker | `copy` |
| edit | `pencil` | yes | components | `pencil` |
| delete | `trash` | yes | components, retrotracker | `trash-2` |
| upload | `upload` |  | components, retrotracker | `upload` |
| download | `download` | yes | components, partyboi | `download` |
| lock | `lock` | yes | components, a private game | `lock` |
| user | `user` | yes | components, retrotracker, tablekeeper, partyboi | `user` |
| sign-in | `login` |  | components, retrotracker | `log-in` |
| sign-out | `logout` |  | components, retrotracker, partyboi | `log-out` |
| sidebar | `layout-sidebar` | yes | components | `panel-left` |
| maximize | `maximize` |  | components, retrotracker | `maximize` |
| minimize | `minimize` |  | components, retrotracker | `minimize` |
| link | `link` | yes | components, retrotracker | `link` |
| save | `device-floppy` | yes | components, retrotracker | `save` |
| folder | `folder` | yes | components, retrotracker | `folder` |
| folder-open | `folder-open` | yes | components, retrotracker | `folder-open` |
| file | `file` | yes | components | `file` |
| refresh | `refresh` |  | components | `refresh-cw` |
| star | `star` | yes | components | `star` |
| pin | `pin` | yes | components | `pin` |
| bell | `bell` | yes | components | `bell` |
| home | `home` | yes | components, a private game, partyboi | `house` |
| columns | `columns-3` | yes | components | `columns-3` |
| keyboard | `keyboard` | yes | components | `keyboard` |
| light-theme | `sun` | yes | components | `sun` |
| dark-theme | `moon` | yes | components | `moon` |
| audio-waveform | `waveform` |  | retrotracker | `audio-waveform` |
| book-open | `book` | yes | retrotracker, tablekeeper | `book-open` |
| calculator | `calculator` | yes | retrotracker | `calculator` |
| paste | `clipboard` | yes | retrotracker | `clipboard-paste` |
| cloud-download | `cloud-download` |  | retrotracker | `cloud-download` |
| cloud-upload | `cloud-upload` |  | retrotracker | `cloud-upload` |
| duplicate | `copy-plus` | yes | retrotracker, a private game | `copy-plus` |
| crop | `crop` |  | retrotracker | `crop` |
| eraser | `eraser` |  | retrotracker | `eraser` |
| file-download | `file-download` | yes | retrotracker | `file-down` |
| file-music | `file-music` | yes | retrotracker | `file-music` |
| file-new | `file-plus` | yes | retrotracker | `file-plus` |
| file-audio | `volume` |  | retrotracker | `file-volume` |
| lightbulb | `bulb` | yes | retrotracker | `lightbulb` |
| playlist | `playlist` | yes | retrotracker, partyboi | `list-music` |
| locate | `current-location` | yes | retrotracker | `locate-fixed` |
| play | `player-play` | yes | retrotracker, a private game | `play` |
| power | `power` |  | retrotracker | `power` |
| repeat | `repeat` |  | retrotracker | `repeat` |
| rotate-ccw | `rotate` |  | retrotracker | `rotate-ccw` |
| cut | `scissors` |  | retrotracker | `scissors` |
| share | `share` |  | retrotracker | `share-2` |
| square | `square` | yes | retrotracker | `square` |
| selection | `square-dashed` |  | retrotracker | `square-dashed` |
| table | `table` | yes | retrotracker | `table-2` |
| magic | `wand` | yes | retrotracker | `wand-sparkles` |
| map-pin | `map-pin` | yes | tablekeeper | `map-pin` |
| castle | `building-castle` | yes | tablekeeper | `castle` |
| route | `route` |  | tablekeeper, mapmaker | `route` |
| theatre | `masks-theater` |  | tablekeeper | `drama` |
| package | `package` | yes | tablekeeper | `package` |
| gem | `diamond` | yes | tablekeeper | `gem` |
| sword | `sword` |  | tablekeeper | `sword` |
| heart-crack | `heart-broken` | yes | tablekeeper | `heart-crack` |
| flag | `flag` | yes | tablekeeper | `flag` |
| scroll | `script` |  | tablekeeper | `scroll-text` |
| skull | `skull` | yes | tablekeeper, a private game | `skull` |
| door-open | `door` |  | tablekeeper | `door-open` |
| ghost | `ghost` | yes | tablekeeper | `ghost` |
| hourglass | `hourglass` | yes | tablekeeper, a private game, partyboi | `hourglass` |
| dice | `dice` | yes | tablekeeper, a private game | `dices` |
| swords | `swords` |  | tablekeeper | `swords` |
| circle | `circle` | yes | tablekeeper | `circle` |
| wrench | `tool` | yes | a private game | `wrench` |
| siren | `urgent` |  | a private game | `siren` |
| rocket | `rocket` |  | a private game | `rocket` |
| megaphone | `speakerphone` |  | a private game, partyboi | `megaphone` |
| package-open | `box` | yes | a private game | `package-open` |
| orbit | `orbit` |  | a private game | `orbit` |
| landmark | `building-bank` |  | a private game | `landmark` |
| gauge | `gauge` | yes | a private game | `gauge` |
| atom | `atom` |  | a private game | `atom` |
| map | `map` |  | tablekeeper | `map` |
| remote-control | `device-remote` | yes | a private app |  |
| sunrise | `sunrise` | yes | a private app |  |
| sunset | `sunset` | yes | a private app |  |
| competition | `trophy` |  | partyboi |  |
| results | `list-numbers` |  | partyboi |  |
| entries | `files` |  | partyboi |  |
| vote | `checkbox` |  | partyboi |  |
| vote-key | `key` |  | partyboi |  |
| users | `users` |  | partyboi |  |
| big-screen | `device-tv` |  | partyboi |  |
| images | `photo` |  | partyboi, mapmaker |  |
| sync | `arrows-exchange` |  | partyboi |  |
| tasks | `list-check` |  | partyboi |  |
| error-log | `bug` |  | partyboi |  |
| text | `article` |  | partyboi |  |
| qr-code | `qrcode` |  | partyboi |  |
| pointer | `pointer` |  | mapmaker |  |
| rectangle | `rectangle` |  | mapmaker |  |
| polygon | `polygon` |  | mapmaker |  |
| pen | `scribble` |  | mapmaker |  |
| stamp | `rubber-stamp` |  | mapmaker |  |
| bolt | `bolt` | yes | mapmaker | `zap` |
<!-- concepts:end -->
