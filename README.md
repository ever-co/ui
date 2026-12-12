# @ever-co/ui

The pieces every Ever website and app shares: the app catalog, the Ever figure in each product's colours, and the
app switcher that opens from it.

| Import                           | What it is                                                                                                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ever-co/ui/catalog`            | `EVER_APPS`: every Ever product in display order (id, short name, full name, one line, links, status, figure). Types, message keys, `everAppLinks(environment)`.                    |
| `@ever-co/ui/tokens`             | The figure palette (`APP_FIGURES`, `FIGURE_SLOTS`, `figureOfApp`) and the colour math the checker uses.                                                                             |
| `@ever-co/ui/mark`               | The figure without a framework: `markSvg()` (a still, self-contained SVG string), `markHtml()` (the live figure), `bump()`.                                                         |
| `@ever-co/ui/mark/react`         | `<EverMark app="gauzy" />`. Safe in server components.                                                                                                                              |
| `@ever-co/ui/app-switcher`       | The switcher's core without a framework: link resolution, the `id=url` parser, the open controller, the keyboard model, placement, the first-visit sequence, the preferences store. |
| `@ever-co/ui/app-switcher/react` | `<EverAppSwitcher />`: the figure button and the list. A client component.                                                                                                          |
| `@ever-co/ui/styles.css`         | The CSS for both (`/mark/mark.css` and `/app-switcher/styles.css` are the two halves).                                                                                              |
| `@ever-co/ui/icons/<id>/…`       | Each product's `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.                                                       |
| `@ever-co/ui/mark/svg/<id>.svg`  | Each product's figure as a still SVG (`<id>-dark.svg` for dark backgrounds).                                                                                                        |

React 18 and 19 both work. No other runtime dependency. The switcher's JavaScript is 9.4 kB gzipped (11 kB with the
catalog), its CSS 3.4 kB.

## Install

The package is not on npm yet (no publish token). Until it is, install the release tag, which carries the built
`dist/` and needs no build step:

```sh
# the tag as a tarball: works everywhere, also in a build image that has no git binary
yarn add @ever-co/ui@https://github.com/ever-co/ui/archive/refs/tags/v0.1.2.tar.gz

# the same tag through git (needs git on the machine that installs)
yarn add @ever-co/ui@git+https://github.com/ever-co/ui.git#v0.1.2
```

Use the tarball line in a Dockerfile: Yarn 1 answers "Couldn't find the binary git" for the git line when the
image has no git (Node's Alpine images do not). The lockfile pins the tarball by its checksum.

Both were checked with yarn 1.22 and pnpm 12 on Node 26, and in a Next.js 16 production build (React 19). The
package has no dependencies and runs no script at install time. TypeScript finds the types under the `node`,
`node16` and `bundler` module resolutions.

## Use it in a Next.js site

```tsx
// app/layout.tsx: once
import '@ever-co/ui/styles.css';
```

```tsx
// the header
import { EverAppSwitcher } from '@ever-co/ui/app-switcher/react';
import { EVER_APPS } from '@ever-co/ui/catalog';

<EverAppSwitcher
	apps={EVER_APPS}
	current="gauzy" // this site's id in the catalog: it gets the check, and the header figure takes its colours
	context="site" // a public website: "+ Create your App", the first-visit sequence, no gear
	environment={siteEnvironment} // 'prod' | 'stage' | 'dev': picks every website's host and Ever Platform's
	links={process.env.NEXT_PUBLIC_EVER_APP_LINKS} // optional: "id=url,id=url" (or a map) wins over the catalog
/>;
```

```tsx
// the figure alone (footer, cards): works in a server component
import { EverMark } from '@ever-co/ui/mark/react';

<EverMark app="gauzy" size={24} />;
```

`EverAppSwitcher` renders the figure button where you put it and the list at the end of `<body>`. On the server it
renders the button only, so there is nothing to mismatch and nothing shifts.

### Props

| Prop                                        | Default             |                                                                                                                      |
| ------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `apps`                                      | required            | `EVER_APPS`, or a host's own list in the same shape.                                                                 |
| `current`                                   | none                | The catalog id of the site or app the person is in.                                                                  |
| `context`                                   | `'site'`            | `'site'` or `'app'`. In an app the add item reads "Add", the gear shows, and the first-visit sequence never runs.    |
| `environment`                               | `'prod'`            | `'prod'`, `'stage'` or `'dev'`.                                                                                      |
| `links`                                     | none                | Overrides by id: a string of `id=url` pairs (commas, semicolons or new lines) or a map. Only http(s) links are kept. |
| `exclude`                                   | none                | Ids this host never lists. `app.ever.tech` and `ever.tech` pass `['one', 'ops']`.                                    |
| `lines`, `strings`                          | English             | Translated lines by id, and translated interface strings (`SwitcherStrings`).                                        |
| `platformUrl`                               | none                | In an app: the Ever Platform it is connected to. Without it the add item leads to the app's own settings.            |
| `organizationHandle`                        | none                | Inside Ever Platform with an organization open: the add item leads to `/o/<handle>/apps?add=app`.                    |
| `settingsHref`                              | none                | In an app: the Apps settings page. The gear shows when it is set.                                                    |
| `addHref`                                   | computed            | Replaces where the add item leads (a site that wants Ever Platform's `/start`).                                      |
| `unlinked`                                  | `'soon'`            | In an app, an entry with no link: listed with a "Soon" chip, or `'hide'`.                                            |
| `intro`                                     | on for sites        | `false` turns the first-visit sequence off.                                                                          |
| `theme`                                     | follows the page    | `'light'` or `'dark'` pins the look. Otherwise a `.dark` or `[data-theme="dark"]` ancestor decides.                  |
| `markSize`, `mark`                          | `32`, the product's | The header figure's size, and its colours when the current app is not an Ever product.                               |
| `className`, `panelClassName`, `panelStyle` | none                | A class on the button; a class and a style on the list.                                                              |
| `onNavigate`                                | none                | Called before a link is followed; `event.preventDefault()` takes over (a desktop shell).                             |

### Where the links lead

- **On a site** each entry leads to its website: the production one, or on `stage` and `dev` the website of that
  environment. A "Soon" entry is listed without a link. "+ Create your App" leads to Ever Platform's add page
  (`app.ever.co/apps?add=app`, `app-stage.ever.co/…`, `app-dev.ever.co/…`); `addHref` points it elsewhere, for
  the day the start page without sign-up can create an app.
- **In an app on Ever's hosting** pass `EVER_APPS`: each entry leads to its app for the environment, or to its
  website when it has no app. "Add" leads to `<platformUrl>/apps?add=app`.
- **In a self-hosted app** pass entries without `site` and `app` (or your own list) and the links your
  deployment has, as `links`. Nothing leads to Ever's hosting unless your configuration says so.

Every link opens in the same tab.

### Theming

Set these on `:root` (the list is rendered at the end of `<body>`), or pass them in `panelStyle`. Each has a light
and a dark default.

| Property                                                   |                                                        |
| ---------------------------------------------------------- | ------------------------------------------------------ |
| `--ever-sw-bg`, `--ever-sw-fg`, `--ever-sw-muted`          | The surface, the names, the lines and chips.           |
| `--ever-sw-title`                                          | The title's colour (a site's accent).                  |
| `--ever-sw-border`, `--ever-sw-shadow`, `--ever-sw-radius` | Hairlines, the surface's shadow and corner.            |
| `--ever-sw-hover`, `--ever-sw-ring`                        | The tint under the pointer, the focus ring.            |
| `--ever-sw-tile-bg`                                        | The tile behind each figure (white in both themes).    |
| `--ever-sw-font`, `--ever-sw-z`                            | The typeface (inherits) and the stacking level (1000). |
| `--ever-sw-intro-ring`                                     | The ring the first-visit press sends out.              |

A site on Tailwind tokens can map them once:

```css
:root {
	--ever-sw-bg: hsl(var(--popover));
	--ever-sw-fg: hsl(var(--foreground));
	--ever-sw-muted: hsl(var(--muted-foreground));
	--ever-sw-border: hsl(var(--border));
	--ever-sw-title: hsl(var(--primary-ink));
}
```

### What it does

- **Opens** on hover with a mouse (120 ms in, 200 ms out), pins on a click or tap, closes on Escape, a press
  outside or a second press. Escape gives focus back to the figure.
- **The list**: two columns from 480 px of window width, one below. Short names on screen ("Gauzy"), full names
  for assistive technology ("Ever Gauzy: ERP, CRM and HR in one app"). The current product is checked and is not
  a link. When the rows do not fit, they scroll between the title and the footer row, with a cue at the edge
  that has more.
- **Keyboard**: the grid is one tab stop. Arrows move by cell and do not wrap, Home and End jump, a letter jumps
  to the next product starting with it, Enter and Space follow the link, Tab goes to the footer row and on.
- **First visit** (public sites only): on a visitor's first page load a drawn pointer glides to the figure and
  presses it, the figure bumps, the list opens for 2.5 s and closes. It runs once per visitor per site
  (`localStorage` key `ever-switcher-intro-seen`, written at that first load) and never again; without usable
  storage it never runs. Any mouse move over the header, scroll, key or touch ends it. With reduced motion it is
  a still ring around the figure for three seconds. Only `transform` and `opacity` change.

## Without React

```js
import '@ever-co/ui/mark/mark.css';
import { EVER_APPS } from '@ever-co/ui/catalog';
import { markHtml } from '@ever-co/ui/mark';
import { resolveAddItem, resolveEntries } from '@ever-co/ui/app-switcher';

header.insertAdjacentHTML('afterbegin', markHtml({ app: 'async', size: 32 }));
const cells = resolveEntries({ apps: EVER_APPS, context: 'site', current: 'async', environment: 'prod' });
const add = resolveAddItem({ apps: EVER_APPS, context: 'site', environment: 'prod' });
```

`createOpenController`, `moveInGrid`, `typeaheadIndex`, `placePanel` and `startIntro` are the same pieces the React
renderer is built from. A custom element that wraps them (`@ever-co/ui/app-switcher/element`) comes next.

## The catalog

`catalog/apps.json` is the one source. Edit it, run `pnpm gen`, commit both. Rules, all tested:

- `line` is plain and at most 42 characters, without a full stop.
- `slot` names a figure in `tokens/palette.json`. No two entries share a slot, and an entry without one fails:
  a new product needs a free slot first (`pnpm check:palette` lists them).
- `EVER_APP_DRAFTS` lists, by id, the fields that still wait for the owner's yes.
- Ever Zero is never listed.

## The palette

Ever Platform keeps `#FF1CF7 → #00F0FF`. Every other product takes one slot from four families (violet, magenta,
pink, rose) in five or six depths. `pnpm check:palette` enforces: no stop in the blue band (OKLCH hue 195° to
285°), any two figures at least ΔE2000 10 apart at their mid-colour and 8 at their first stop, at least 3:1
contrast on white and on black (a figure too dark for a black header carries a paler `onDark` pair), unique slots.
`docs/palette-sheet.html` shows every figure where it is seen (`pnpm sheet` rebuilds it).

## Develop

Node 26 and pnpm.

```sh
pnpm install
pnpm build              # gen + dist/ (ESM, CJS, types, CSS, still SVGs); add --icons for the icon files
pnpm typecheck
pnpm lint
pnpm test               # build + unit tests (node --test)
pnpm check:palette
pnpm check:size         # after a build: the gzip budget (15 kB for the switcher)
pnpm playground:build && pnpm test:e2e   # Playwright in the installed Chrome: pictures, axe, keyboard, the sequence
pnpm playground         # http://localhost:4319
```

The pictures in `tests/e2e/__screenshots__` were taken on Windows; on another system take new ones with
`pnpm test:e2e --update-snapshots`.

### Release

`develop` is the working branch, `main` holds releases. A release tag carries `dist/`, so sites install it with no
build step: on `main`, merge `develop`, run `pnpm build --icons`, commit `dist/` with `git add -f dist`, tag
`vX.Y.Z`, push the branch and the tag. `package.json` has no `prepare` or `postinstall` script on purpose: package
managers run those for git installs.

## Licence

- **Code:** [Apache License 2.0](LICENSE). Copyright © 2026-present, Ever Co. LTD (see [NOTICE](NOTICE)).
- **Ever brand assets** (the figure, each product's colours, the icons, the product names and lines, the "ever" wordmark): not under that licence, all rights reserved. What they are and how they may be used: [TRADEMARKS.md](TRADEMARKS.md).
- A fork of this software must replace the brand assets with its own.
