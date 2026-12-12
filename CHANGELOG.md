# Changelog

## 0.1.0 (2026-12-12)

First release: milestone M1 of the Ever app switcher v2.

- `@ever-co/ui/catalog`: 22 Ever products in display order, with short name, full name, one line, hosts,
  status and figure. Ever Zero is never listed.
- `@ever-co/ui/tokens`: the figure palette (four hue families between violet and rose, by depth; Ever Platform
  alone keeps pink → cyan) and the colour math behind `tools/check-palette.mjs`.
- `@ever-co/ui/mark` and `/mark/react`: the Ever figure. Unique gradient ids, one turn in nine seconds, a
  250 ms bump, a dark-background pair, still under reduced motion, and a self-contained SVG export.
- `@ever-co/ui/app-switcher` and `/app-switcher/react`: the popup. Two columns (one under 480 px), short names
  with full-name labels, the current app checked, "Soon" and "Beta" chips, a footer row with the add item, the
  keyboard model, same-tab links, and the first-visit sequence (once per visitor per site).
- `tools/gen-icons.mjs`: favicon and app icons per product.
