# Changelog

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
