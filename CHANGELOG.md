# Changelog

## 0.2.4 (unreleased)

A site on 0.2.3 changes nothing in its code to take this version, unless it calls `load()` again directly from an
`offline` notification (second point).

- **A preferences session without a backend reads the browser again on every `load()`.** For a signed-out visitor,
  or a site that keeps preferences only in the browser, the first `load()` was the only one that read: every later
  one gave its answer again, so a `load()` after a change made elsewhere on the page did not show it. Now each one
  reads. The first is told as `ready`, a later one only when it found a different set, and none as `loading`: the
  read is over at once. So, without a backend, a listener may call `load()` itself and two sessions on a page may
  follow each other. With `browser: null` and no store, a further `load()` keeps the changes made on the page.
- **A backend's read is shared from its first notification to its last.** A listener that called `load()` when told
  of `loading` started a second read, and one that did so when told of `ready` or `offline` started the next. To try
  again after `offline`, a listener now waits a moment first (a timer). A store that throws at once, or an `onError`
  that throws, no longer keeps later loads from reading.

## 0.2.3 (2026-12-13)

A site on 0.2.2 changes nothing in its code to take this version.

- **The current row's line is no longer cut by its check.** The check sat at the right end of the row and took
  the width the line needed: "Translation management for teams" ended in "…" on the Traduora site at 1470 px.
  The check now takes the chip's place at the right of the name (the current row never has a "Soon" chip), and
  the line under them keeps the row's whole width. The browser test that no line is cut now runs with a current
  row.
- **A cookie box that comes up while the first-visit list is open closes the list.** 0.2.2 waited for a box that
  was up before the press, but on some sites the box loads seconds after the page (3.5 to 9 s on one of them), so
  the list and the box were on screen together. Now the sequence keeps looking while its list is open: a box in
  the list's place, also one under the list, closes it at once, the visitor keeps their one showing, and the
  sequence runs again once the box is answered, as before the press. The new `OpenController.hasVisitorShown()`
  tells the visitor's own openings from the sequence's, so its rerun is not mistaken for a visitor who opened
  the list. `IntroCancelReason` has a new value, `'layer'`.
- **Size.** The custom-element site entry is 15.80 kB, and its budget went from 15.75 to 16 kB for it.

## 0.2.2 (2026-12-12)

A site on 0.2.1 changes nothing in its code to take this version.

- **The first-visit sequence finds a cookie box by itself.** 0.2.1 waited for dialogs and for layers a site
  marked or named. A cookie box is often neither (a fixed box with `role="region"`), so every site had to pass
  `introDeferWhile`. Now a box with `position: fixed` that lies over the place where the list opens counts
  without any setup: the package looks at what is on top at twelve points of that place, and a fixed box that
  is on top at two or more is a layer. A small floating button is none, nor the header the figure is in, a
  sticky part of the page, or anything inside `aria-hidden="true"`. `introDeferWhile` and `data-ever-sw-defer`
  stay for what this does not find; **a site that passed `introDeferWhile` for its cookie box can drop it.**
  New: `data-ever-sw-defer="false"` on a fixed bar of the site's own that stays under the figure for good (a
  navigation bar along the bottom of a phone), which would otherwise hold the sequence back on every load.
- **The mark on brand assets names no licence.** The first line of every generated SVG, the
  `BRAND-ASSETS.txt` files and `$notice` in the data files now read "Ever brand assets — not covered by the
  code licence, see TRADEMARKS.md". These files are copied into sites whose own repositories carry other
  licences. The licence of this package has not changed. **A site that copied icons or figures from an earlier
  tag into its own files copies them again.**
- **Ever Platform first, Ever SI second.** The owner's word (2026-12-12): the first row of the list reads
  "Platform | SI". `EVER_APPS` and `EVER_APP_GROUPS.main` start with `platform`, then `si`. A site that shows its
  own App cards in another order keeps it; only the switcher's order changes.
- **SI's line is shorter:** "Shared intelligence for companies". The old line was cut by an ellipsis at the
  two-column width with some site fonts.
- **Size.** Finding the box costs 0.2 kB gzip. What a React site ships is 14.4 kB (budget 15). The
  custom-element site entry is 15.66 kB, and its budget went from 15.5 to 15.75 kB for it.

## 0.2.1 (2026-12-12)

A site on 0.2.0 changes nothing in its code to take this version.

- **Ever Gauzy's figure is blue.** It leaves the rose family for a slot of its own, `blue-1`: `#005DCA → #00367D`
  on light headers (8.5:1 on white) and `#6FADFF → #278AFF` on dark ones (7.5:1 on black). Its tile stays
  `#001F41`. `EVER_APPS`, `EVER_GAUZY`, `figureOfApp('gauzy')`, `<EverMark app="gauzy">`, the favicon and the
  app icons in `dist/icons/gauzy` all carry it. The palette checker lets this one figure be blue, between 245°
  and 270° of hue (clear of Ever Platform's cyan end and of the violets), and no other. The slot `rose-1` is
  free again. A site that copied Gauzy's old colours or icons into its own files copies them again.
- **The first-visit sequence waits for a cookie box.** While a consent box or a dialog covers the place where
  the list opens, nothing runs and nothing is stored; the sequence runs when the box has been answered, on the
  same page load. A visitor who goes on with the page instead sees nothing on that load and still has their
  first showing. A box that comes up after the page counts until the pointer presses the figure, 1.5 s in. `role="dialog"`, `role="alertdialog"`, `aria-modal="true"`, an open `<dialog>` and
  `data-ever-sw-defer` count without setup; the new prop `introDeferWhile` (attribute `intro-defer-while`, a
  selector) names any other layer. A site whose cookie box has none of these marks adds one of the two.
- **Tiles.** Two tiles moved, to open the three pairs that were closest: Ever One from `#110F17` to `#1E210F`
  (the tint `ink` is now `moss`, so `TILE_TINTS.ink` is gone) and Ever Open from `#040A20` to `#090A19`. The
  closest two tiles are now ΔE 6.15 apart (5.71 before) and the checker's floor is 6 (5.5 before).
- **Preferences.** A write that fails with HTTP 412, or with the code `stale_version`, is a version conflict,
  as 409 and `conflict` are: the session reads again and tries once more.
- **Palette sheet** (`docs/palette-sheet.html`): every tile at 24, 32 and 48 px on black and on both lists, the
  closest pairs of tiles, Gauzy's blue beside its neighbours; the list on the sheet is drawn with the tiles.
- **Size.** The wait costs about 0.5 kB gzip. What a React site ships is 14.2 kB (budget 15). The custom-element
  site entry is 15.5 kB, and its budget went from 15 to 15.5 kB for it.

## 0.2.0 (2026-12-12)

The list after the owner's review, and milestone M2 of the Ever app switcher v2: everything an app needs.

A site on 0.1.x changes nothing in its code to take this version: same imports, same props. What it sees:

- **Tiles.** In the list, the rail and the settings blocks every product sits on its own tile, the same in light
  and dark: a near-black square in the product's tint, a 1 px border of white at 18% and the figure in white.
  Ever Platform's tile is pure black with its two-colour figure. The per-product figure colours stay for the
  figure on its own (the header, favicons, `<EverMark>`). New exports, so nobody copies colours:
  `tile: { bg, border, figure: 'white' | 'gradient' }` on every entry of `EVER_APPS`;
  `APP_TILES`, `TILE_TINTS`, `TILE_BORDER`, `PLATFORM_TILE`, `DEFAULT_TILE`, `tileOfApp(id)` in
  `@ever-co/ui/tokens`; `tileSvg()` in `@ever-co/ui/mark`; `<EverAppTile app size />` in
  `@ever-co/ui/mark/react`; `<ever-app-tile app size>` (`defineEverAppTile()`). `pnpm check:palette` checks the
  tile palette too and prints its table. `--ever-sw-tile-bg` now colours the letter tile of an app that is not
  an Ever product (it was the white tile behind every figure); `--ever-sw-tile-border` is new.
- **Rows of one height.** A product's line is one line: cut with an ellipsis when a row is too narrow, whole in
  `title`. The lines of Demand, Tech and Ops are shorter, so none is cut at 1470 or 1536 px.
- **Two lists.** Now, Tech, Labs and Open follow the others under a hairline, in the list and in the rail.
  The catalog has `group: 'main' | 'more'`; `EVER_APP_GROUPS` exports both lists by id. In the settings blocks
  a person reorders inside each list.
- **"Browse All Apps"** in the footer row on a site, beside "+ Create your App": the ever.co website of the
  environment plus `/apps`. New prop `browseHref` (attribute `browse-href`): another address, or `false` to
  leave it out. New string `browseAll`. `ever-navigate` reports it as `kind: 'browse'`. Not shown in an app.
- **Catalog.** Ever Jobs is gone. Ever SI is listed, first, with `https://ever.si`. "Beta" is now "Soon", and a
  product marked "Soon" is a link wherever it has an address (it was listed without one). In an app an entry
  with no link at all still gets the chip and no link (`unlinked`).
- **First-visit sequence.** A page loaded in a tab nobody is looking at decides, and writes the flag, when the
  tab is first seen. `?ever-intro=1` in the address plays the sequence on that load whatever the visitor has
  seen, and stores nothing. A mouse over the header now stops it also where the header is a `<nav>` or has
  `role="banner"` and there is no `<header>` element around the figure (found on ever.co); a
  `data-ever-sw-cancel-zone` attribute or the new `cancelZone` prop (an element or a selector, attribute
  `cancel-zone`) names the area on any other markup.
- **One module for each product** (`@ever-co/ui/catalog/apps`, `@ever-co/ui/catalog/apps/<id>`): `EVER_GAUZY`,
  `EVER_TEAMS`, … A host that must not ship some products builds its list from these; `exclude` only keeps a
  product off the screen. `EVER_APPS`, `EVER_APP_GROUPS` and the colour tables are frozen at run time.
  Draft notes moved from the entries to `EVER_APP_DRAFTS`.

For apps (new in this version; the settings blocks and the custom elements may still change in 0.2.x):

- **Rail** (`@ever-co/ui/app-switcher/rail`, `rail.css`): `<EverAppRail>`, a 56 px column with three zones. On
  top the app the person is in and what they pinned; in the middle the rest, scrolling with a fade on the edge
  that has more; at the bottom, always in view, the add tile and the gear. Tooltips at the end of `<body>` show
  the full name and the line after 300 ms of rest and at once on keyboard focus. 25 entries work at 695 px.
- **Sections in apps**: with `context="app"` the list shows Pinned, Ever apps (its second list under a hairline)
  and Your apps (the host passes `yourApps`), and takes `prefs`. A person's own app shows its picture or its
  first letter.
- **Preferences**: `LauncherPrefs` with `placement: 'sidebar' | 'header' | 'rail'`, and three stores:
  `createAccountPrefsStore(transport)`, `createStandalonePrefsStore(transport)` (the host passes the two
  functions; the package calls no host) and `createBrowserPrefsStore()` (`ever-launcher:<userId>`,
  `ever-launcher:anon`). `createPrefsSession` carries the rules: a person's own key for the first paint, no
  backend write after a failed read, the signed-out set copied once into an account that has none, version
  conflicts settled by re-reading, optimistic changes with rollback. `connectLater` and `mergeOnConnect` for a
  standalone install that gets a platform link.
- **Apps settings blocks** (`@ever-co/ui/app-switcher/settings`, `settings.css`): `<EverAppsSettings>` with
  "Your switcher" (show, pin, reorder by drag, by buttons and by the arrow keys, a details drawer with `about`),
  "Where it shows", "Add an app" and "Reset to default"; each block also on its own; `useLauncherPrefs(session)`.
  The logic without a framework is in the core (`settingsRows`, `setHidden`, `setPinned`, `moveEntry`, …).
- **Custom elements** (`@ever-co/ui/app-switcher/element`): `<ever-mark>`, `<ever-app-switcher>`,
  `<ever-app-rail>` and `<ever-apps-settings>` for Angular, SolidJS and plain pages. Attributes for text,
  properties for lists and objects, the events `ever-navigate` (cancelable), `ever-open-change` and
  `ever-prefs-change`. Light DOM, so the same CSS and `--ever-sw-*` properties apply. Importing and calling
  `defineEverElements()` on a server does nothing.
- **Renderers without a framework** (`@ever-co/ui/app-switcher/dom`): `mountSwitcher`, `mountRail`,
  `mountSettings`, and `triggerHtml`, `railHtml`, `settingsHtml` for a server.
- `@ever-co/ui/app.css`: the figure, the list, the rail and the settings blocks in one file.
- `SwitcherApp` and `YourApp` may carry `about`; `siteLink(app, environment)` is exported.
- Size on a site, gzipped with the catalog: 13.62 kB for React, 14.97 kB as custom elements (budget 15). An
  app's shell with the rail: 17.36 kB. The settings blocks: 11.30 kB, loaded by the settings page only.

## 0.1.2 (2026-12-12)

- **Licence:** the code is under the Apache License 2.0 (`LICENSE`, `NOTICE`). Ever's brand assets (the figure,
  each product's colours, the icons, the catalog's names and lines) are not: all rights reserved, terms in
  `TRADEMARKS.md`. `package.json` says `Apache-2.0 AND LicenseRef-Ever-Brand`. Each folder that holds only brand
  assets has a `BRAND-ASSETS.txt`, and each generated SVG starts with the same notice as an XML comment.
- First-visit sequence: scrolling more than 40 px now stops it on pages where `<body>` or a wrapper scrolls and
  the window does not (found on ever.co, where `window.scrollY` stays 0). The distance is read from whichever
  container scrolled, when the figure is inside it; a list scrolling elsewhere on the page does not count.
- README: the tarball install line comes first (a build image without git cannot use the git line).

## 0.1.1 (2026-12-12)

- Catalog: Ever SI is not listed until it launches (19 products). Its slot, `magenta-4`, stays reserved in
  `tokens/palette.json` (`reserved`), and the palette check refuses to give it to another product.
- README: the tarball install line.

## 0.1.0 (2026-12-12)

First release: milestone M1 of the Ever app switcher v2.

- `@ever-co/ui/catalog`: 20 Ever products in display order, with short name, full name, one line, hosts per
  environment, status and figure, and `everAppLinks(environment)`. Ever Zero is never listed.
- `@ever-co/ui/tokens`: the figure palette (four hue families between violet and rose, by depth; Ever Platform
  alone keeps pink → cyan) and the colour math behind `tools/check-palette.mjs`.
- `@ever-co/ui/mark` and `/mark/react`: the Ever figure. Unique gradient ids, one turn in nine seconds, a
  250 ms bump, a dark-background pair, still under reduced motion, a line-weight option for small sizes, and a
  self-contained SVG export.
- `@ever-co/ui/app-switcher` and `/app-switcher/react`: the popup. Two columns (one under 480 px), short names
  with full-name labels, the current app checked, "Soon" and "Beta" chips, a body that scrolls with a cue, a
  footer row with the add item, the keyboard model, same-tab links, links per environment with host overrides,
  an exclude list, and the first-visit sequence (once per visitor per site).
- `@ever-co/ui/icons/<id>/`: favicon and app icons per product (`tools/gen-icons.mjs`).
- `docs/palette-sheet.html`: every figure where it is seen, for the palette's approval.

Not in this release: the rail, the sections and the gear's settings blocks inside apps, the account and standalone
preference stores, and the custom element (`/app-switcher/element`). They are milestone M2.
