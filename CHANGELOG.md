# Changelog

## 0.2.0 (2026-12-12)

Milestone M2 of the Ever app switcher v2: everything an app needs. Nothing changes for a site that only uses the
list and the figure, apart from the fix under "First-visit sequence".

- **Rail** (`@ever-co/ui/app-switcher/rail`, `rail.css`): `<EverAppRail>`, a 56 px column with three zones. On
  top the app the person is in and what they pinned; in the middle the rest, scrolling with a fade on the edge
  that has more; at the bottom, always in view, the add tile and the gear. Tooltips at the end of `<body>` show
  the full name and the line after 300 ms of rest and at once on keyboard focus. 25 entries work at 695 px.
- **Sections in apps**: with `context="app"` the list shows Pinned, Ever apps and Your apps (the host passes
  `yourApps`), and takes `prefs`. A person's own app shows its picture or its first letter.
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
- **First-visit sequence**: a mouse over the header now stops it also where the header is a `<nav>` or has
  `role="banner"` and there is no `<header>` element around the figure (found on ever.co). New `cancelZone`
  (an element or a selector) names the area on any other markup.
- `SwitcherApp` and `YourApp` may carry `about`; `siteLink(app, environment)` is exported.
- Size on a site, gzipped with the catalog: SIZE_SITE_REACT kB for React, SIZE_SITE_ELEMENT kB as custom elements
  (budget 15). An app's shell with the rail: SIZE_APP_REACT kB. The settings blocks: SIZE_SETTINGS kB, loaded by
  the settings page only.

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
