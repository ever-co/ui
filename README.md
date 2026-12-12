# @ever-co/ui

The pieces every Ever website and app shares: the app catalog, the Ever figure in each product's colours, and the
app switcher that opens from it.

| Import                              | What it is                                                                                                                                                                                                                              |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@ever-co/ui/catalog`               | `EVER_APPS`: every Ever product in display order (id, short name, full name, one line, links, status, group, figure slot, tile). `EVER_APP_GROUPS`: the two lists the switcher draws. Types, message keys, `everAppLinks(environment)`. |
| `@ever-co/ui/catalog/apps`          | Each product as its own export (`EVER_GAUZY`, `EVER_TEAMS`, …; also `@ever-co/ui/catalog/apps/<id>`), for a host that must not ship some of them. See "The catalog".                                                                    |
| `@ever-co/ui/catalog/about`         | `EVER_APP_ABOUT`: a sentence or two on each product, for the details drawer of the Apps settings page.                                                                                                                                  |
| `@ever-co/ui/tokens`                | The figure palette (`APP_FIGURES`, `FIGURE_SLOTS`, `figureOfApp`), the tile palette (`APP_TILES`, `TILE_TINTS`, `TILE_BORDER`, `PLATFORM_TILE`, `DEFAULT_TILE`, `tileOfApp`) and the colour math the checker uses.                      |
| `@ever-co/ui/mark`                  | The figure without a framework: `markSvg()` (a still, self-contained SVG string), `markHtml()` (the live figure), `bump()`; `tileSvg()`, the product's tile as one SVG string.                                                          |
| `@ever-co/ui/mark/react`            | `<EverMark app="gauzy" />` and `<EverAppTile app="gauzy" size={32} />`. Safe in server components.                                                                                                                                      |
| `@ever-co/ui/app-switcher`          | The core without a framework: link resolution, sections, the keyboard model, placement, the first-visit sequence, preferences (stores, session, settings logic).                                                                        |
| `@ever-co/ui/app-switcher/react`    | `<EverAppSwitcher />`: the figure button and the list. A client component.                                                                                                                                                              |
| `@ever-co/ui/app-switcher/rail`     | `<EverAppRail />`: the vertical bar for an app's left edge. A client component.                                                                                                                                                         |
| `@ever-co/ui/app-switcher/settings` | `<EverAppsSettings />` and its four blocks, and `useLauncherPrefs()`. Client components.                                                                                                                                                |
| `@ever-co/ui/app-switcher/element`  | The same as custom elements, for Angular, SolidJS and plain pages: `<ever-mark>`, `<ever-app-tile>`, `<ever-app-switcher>`, `<ever-app-rail>`, `<ever-apps-settings>`.                                                                  |
| `@ever-co/ui/app-switcher/dom`      | The renderers under both: `mountSwitcher`, `mountRail`, `mountSettings`, and their markup as strings for a server.                                                                                                                      |
| `@ever-co/ui/styles.css`            | The CSS a site needs: the figure and the list (`/mark/mark.css` and `/app-switcher/styles.css` are the two halves).                                                                                                                     |
| `@ever-co/ui/app.css`               | The CSS an app needs: the above plus the rail and the settings blocks (`/app-switcher/rail.css`, `/app-switcher/settings.css`).                                                                                                         |
| `@ever-co/ui/icons/<id>/…`          | Each product's `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`.                                                                                                           |
| `@ever-co/ui/mark/svg/<id>.svg`     | Each product's figure as a still SVG (`<id>-dark.svg` for dark backgrounds).                                                                                                                                                            |

React 18 and 19 both work. No other runtime dependency. On a site the switcher's JavaScript is 13.6 kB
gzipped with the catalog (15.0 kB as custom elements, which need no React) and its CSS 4.1 kB. An
app's shell with the rail is 17.4 kB; the settings blocks are 11.3 kB more, loaded by the settings page
only.

## Install

The package is not on npm yet (no publish token). Until it is, install the release tag, which carries the built
`dist/` and needs no build step:

```sh
# the tag as a tarball: works everywhere, also in a build image that has no git binary
yarn add @ever-co/ui@https://github.com/ever-co/ui/archive/refs/tags/v0.2.2.tar.gz

# the same tag through git (needs git on the machine that installs)
yarn add @ever-co/ui@git+https://github.com/ever-co/ui.git#v0.2.2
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

| Prop                                        | Default             |                                                                                                                                                                                                                                          |
| ------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps`                                      | required            | `EVER_APPS`, or a host's own list in the same shape.                                                                                                                                                                                     |
| `current`                                   | none                | The catalog id of the site or app the person is in.                                                                                                                                                                                      |
| `context`                                   | `'site'`            | `'site'` or `'app'`. In an app the add item reads "Add", the gear shows, and the first-visit sequence never runs.                                                                                                                        |
| `environment`                               | `'prod'`            | `'prod'`, `'stage'` or `'dev'`.                                                                                                                                                                                                          |
| `links`                                     | none                | Overrides by id: a string of `id=url` pairs (commas, semicolons or new lines) or a map. Only http(s) links are kept.                                                                                                                     |
| `exclude`                                   | none                | Ids this host never lists. The entries are still in the page's JavaScript: a host that must not ship them builds its list from `@ever-co/ui/catalog/apps` instead (see "The catalog").                                                   |
| `lines`, `strings`                          | English             | Translated lines by id, and translated interface strings (`SwitcherStrings`).                                                                                                                                                            |
| `platformUrl`                               | none                | In an app: the Ever Platform it is connected to. Without it the add item leads to the app's own settings.                                                                                                                                |
| `organizationHandle`                        | none                | Inside Ever Platform with an organization open: the add item leads to `/o/<handle>/apps?add=app`.                                                                                                                                        |
| `settingsHref`                              | none                | In an app: the Apps settings page. The gear shows when it is set.                                                                                                                                                                        |
| `addHref`                                   | computed            | Replaces where the add item leads (a site that wants Ever Platform's `/start`).                                                                                                                                                          |
| `browseHref`                                | computed            | On a site: where "Browse All Apps" in the footer row leads. Default: the ever.co website of the environment plus `/apps`. ever.co itself passes `/apps`; `false` leaves the link out. Never shown in an app.                             |
| `unlinked`                                  | `'soon'`            | In an app, an entry with no link: listed with a "Soon" chip and without a link, or `'hide'`.                                                                                                                                             |
| `intro`                                     | on for sites        | `false` turns the first-visit sequence off.                                                                                                                                                                                              |
| `cancelZone`                                | the header          | The area whose mouse movement ends the first-visit sequence: an element or a selector. Default: the closest ancestor with `data-ever-sw-cancel-zone`, else the `<header>` or `role="banner"` the figure is in, else the closest `<nav>`. |
| `introDeferWhile`                           | none                | Optional. A selector for a layer over the place where the list opens that the package does not find by itself (see "First visit and a cookie box"): while it is on screen there, the first-visit sequence waits.                         |
| `yourApps`, `prefs`                         | none                | In an app: the person's own apps, and what they hid, pinned and moved. See "Use it in an app".                                                                                                                                           |
| `theme`                                     | follows the page    | `'light'` or `'dark'` pins the look. Otherwise a `.dark` or `[data-theme="dark"]` ancestor decides.                                                                                                                                      |
| `markSize`, `mark`                          | `32`, the product's | The header figure's size, and its colours when the current app is not an Ever product.                                                                                                                                                   |
| `className`, `panelClassName`, `panelStyle` | none                | A class on the button; a class and a style on the list.                                                                                                                                                                                  |
| `onNavigate`                                | none                | Called before a link is followed; `event.preventDefault()` takes over (a desktop shell).                                                                                                                                                 |

### Where the links lead

- **On a site** each entry leads to its website: the production one, or on `stage` and `dev` the website of that
  environment. A product marked "Soon" carries the chip and is still a link: it has a website. "Browse All Apps"
  leads to the ever.co website of the environment (`ever.co/apps`, `website-stage.ever.co/apps`,
  `website-dev.ever.co/apps`); `browseHref` points it elsewhere. "+ Create your App" leads to Ever Platform's add page
  (`app.ever.co/apps?add=app`, `app-stage.ever.co/…`, `app-dev.ever.co/…`); `addHref` points it elsewhere, for
  the day the start page without sign-up can create an app.
- **In an app on Ever's hosting** pass `EVER_APPS`: each entry leads to its app for the environment, or to its
  website when it has no app. "Add" leads to `<platformUrl>/apps?add=app`.
- **In a self-hosted app** pass entries without `site` and `app` (or your own list) and the links your
  deployment has, as `links`. Nothing leads to Ever's hosting unless your configuration says so.

Every link opens in the same tab.

### Theming

Set these on `:root` (the list and the rail's tooltips are rendered at the end of `<body>`), or pass them in
`panelStyle`. Each has a light and a dark default. The rail and the settings blocks read the same properties.

| Property                                                   |                                                                                                                                                                                                      |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--ever-sw-bg`, `--ever-sw-fg`, `--ever-sw-muted`          | The surface, the names, the lines and chips.                                                                                                                                                         |
| `--ever-sw-title`                                          | The title's colour (a site's accent).                                                                                                                                                                |
| `--ever-sw-border`, `--ever-sw-shadow`, `--ever-sw-radius` | Hairlines, the surface's shadow and corner.                                                                                                                                                          |
| `--ever-sw-hover`, `--ever-sw-ring`                        | The tint under the pointer, the focus ring.                                                                                                                                                          |
| `--ever-sw-tile-bg`, `--ever-sw-tile-border`               | The tile of an app that is not an Ever product and has no picture: its first letter in white on this near-black (`#1f1f21`) with this hairline. An Ever product's tile is its own and is not themed. |
| `--ever-sw-font`, `--ever-sw-z`                            | The typeface (inherits) and the stacking level (1000).                                                                                                                                               |
| `--ever-sw-intro-ring`                                     | The ring the first-visit press sends out.                                                                                                                                                            |
| `--ever-rail-bg`, `--ever-rail-width`                      | The rail's surface (default: the list's surface; `transparent` to sit on a sidebar) and its width (56 px).                                                                                           |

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
  a link. Ever's products come in two lists, the second (Now, Tech, Labs, Open) under a hairline. Every row has
  the same height: a line that is too long for its row is cut with an ellipsis and kept whole in `title`.
- **Tiles**: each product sits on its own tile, the same in light and dark: a near-black square in the product's
  tint, a thin light border and the figure in white. Ever Platform's is black with the figure in its two colours.
- **The footer row**: the add item, and on a site "Browse All Apps"; in an app the gear. When the rows do not fit, they scroll between the title and the footer row, with a cue at the edge
  that has more.
- **Keyboard**: the lists are one tab stop. Arrows move by cell and do not wrap, Home and End jump, a letter jumps
  to the next product starting with it, Enter and Space follow the link, Tab goes to the footer row and on.
- **First visit** (public sites only): on a visitor's first page load a drawn pointer glides to the figure and
  presses it, the figure bumps, the list opens for 2.5 s and closes. It runs once per visitor per site
  (`localStorage` key `ever-switcher-intro-seen`, written at that first load) and never again; without usable
  storage it never runs. A page loaded in a tab nobody is looking at waits, and decides when the tab is first
  seen. To look at it again on any site, add `?ever-intro=1` to the address: it plays on that load and stores
  nothing. Any mouse move over the header (`cancelZone`), scroll, key or touch ends it. With reduced motion it is
  a still ring around the figure for three seconds. Only `transform` and `opacity` change.
- **First visit and a cookie box**: while a consent box or a dialog covers the place where the list opens, the
  sequence waits, and nothing is stored. It runs when the box has been answered, on the same page load. A box
  that comes up after the page is waited for too, as long as it is there before the pointer presses the figure
  (1.5 s after the figure is on the page); one that comes later finds the list open. A
  visitor who goes on with the page instead (a press, a key or the wheel outside the box, or opening the list)
  sees nothing on that load, and the next load is still their first. What counts without any setup: a box
  with `position: fixed` that lies over that place, whatever its markup (most cookie boxes); `role="dialog"`,
  `role="alertdialog"`, `aria-modal="true"`, an open `<dialog>`; and any element marked `data-ever-sw-defer`.
  Name another layer with `introDeferWhile` (a selector). A layer that is not on screen, or that does not reach
  the 544 × 640 px under the figure, holds nothing back.
- **How a fixed box is found, and what is left alone**: the package looks at what is on top at twelve points of
  the place where the list opens. A `position: fixed` box that is on top at two of them or more is a layer. So
  a chat button or a "to top" button is none, nor is the header the figure is in, a sticky part of the page
  (a side column, a second navigation row), or anything inside `aria-hidden="true"`. A fixed bar of the site's
  own that stays under the figure for good (a navigation bar along the bottom of a phone) would hold the
  sequence back on every load: put `data-ever-sw-defer="false"` on it. A cookie bar that is `position: sticky`
  is not found: mark it `data-ever-sw-defer`.

## Use it in an app (React)

An app shows the switcher in its shell (as the figure in the sidebar or top bar, or as a rail on the left edge)
and has an Apps settings page where each person arranges it.

```tsx
// once, in the app's root
import '@ever-co/ui/app.css';
```

```tsx
// the shell
import { createAccountPrefsStore, createPrefsSession } from '@ever-co/ui/app-switcher';
import { EverAppRail } from '@ever-co/ui/app-switcher/rail';
import { EverAppSwitcher } from '@ever-co/ui/app-switcher/react';
import { useLauncherPrefs } from '@ever-co/ui/app-switcher/settings';
import { EVER_APPS } from '@ever-co/ui/catalog';

// One session per signed-in person, made where the app knows who that is. `api` is this app's own client.
const session = createPrefsSession({
	userId: user.id,
	store: createAccountPrefsStore({
		read: (userId) => api.get('/launcher/prefs'),
		write: (userId, next, baseVersion) => api.put('/launcher/prefs', { ...next, baseVersion })
	})
});

function Shell({ children }) {
	const { prefs } = useLauncherPrefs(session);
	const switcher = {
		apps: EVER_APPS,
		current: 'gauzy',
		environment,
		platformUrl: 'https://app.ever.co', // absent in an install that is not connected to Ever Platform
		settingsHref: '/settings/apps',
		yourApps, // the person's own apps: [{ id, name, line, href, icon }]
		prefs
	};
	const placement = prefs.placement ?? 'rail'; // the app's own default until the person chooses
	return (
		<div className="shell">
			{placement === 'rail' ? <EverAppRail {...switcher} onNavigate={go} /> : null}
			<header>{placement !== 'rail' ? <EverAppSwitcher {...switcher} context="app" /> : null}</header>
			{children}
		</div>
	);
}
```

```tsx
// the page at /settings/apps
import { EverAppsSettings } from '@ever-co/ui/app-switcher/settings';
import { EVER_APP_ABOUT } from '@ever-co/ui/catalog/about';

<h1>Apps settings</h1>
<EverAppsSettings
	apps={EVER_APPS}
	current="gauzy"
	environment={environment}
	platformUrl="https://app.ever.co"
	yourApps={yourApps}
	session={session} // shows the person's set and stores every change
	placements={['sidebar', 'header', 'rail']} // the places this app can show the switcher in
	defaultPlacement="rail"
	about={EVER_APP_ABOUT}
	docsHref="/docs/apps"
/>;
```

### In an app the list has sections

With `context="app"` the list shows up to three grids: **Pinned**, **Ever apps** and **Your apps** (`yourApps`).
An empty grid is not drawn, and a grid that is the only one has no heading. The footer row has "Add" and, when
`settingsHref` is set, the gear. The app the person is in is checked and is not a link. An entry the deployment
has no link for is listed with a "Soon" chip, or left out with `unlinked="hide"`. `prefs` decides what is hidden,
pinned and in which order.

### The rail

`<EverAppRail>` is a 56 px column with 40 px tiles. Give it the height of the shell.

- **Three zones.** On top, fixed: the app the person is in, then what they pinned. In the middle: every other
  app, scrolling when they do not fit, with a fade on the edge that has more. At the bottom, always in view: the
  add tile and the gear. 25 entries work in a window 695 px high.
- **Tooltips.** Each tile shows its full name and its line after the mouse rests on it for 300 ms, and at once
  on keyboard focus. The tooltip is drawn at the end of `<body>`, so the scroll area never clips it. Escape hides
  it. A tap shows none. The tooltip is for the eye: each tile's accessible name is the product's name and its
  description is the line, whether or not a tooltip shows.
- **Keyboard.** The top zone and the middle zone are one tab stop each; arrows walk every tile and do not wrap;
  Home, End and letters jump; Enter and Space follow the tile. Add and the gear are the next two tab stops.
- It takes the props of the switcher that make sense for it (`apps`, `current`, `environment`, `links`, `lines`,
  `strings`, `platformUrl`, `organizationHandle`, `settingsHref`, `addHref`, `unlinked`, `exclude`, `yourApps`,
  `prefs`, `theme`, `onNavigate`), plus `className` and `style`.
- The server renders the same markup the browser draws: nothing shifts when the page wakes up.

Two more CSS properties, on the rail or on `:root`: `--ever-rail-bg` (the column's surface; `transparent` to sit
on a sidebar) and `--ever-rail-width`.

### Preferences

```ts
interface LauncherPrefs {
	version: number;
	hidden: string[];
	pinned: string[];
	order: string[];
	placement?: 'sidebar' | 'header' | 'rail';
}
interface LauncherPrefsStore {
	mode: 'account' | 'standalone' | 'browser';
	read(userId: string): Promise<LauncherPrefs | null>;
	write(userId: string, next: LauncherPrefs, baseVersion: number): Promise<LauncherPrefs>; // rejects on a version conflict
}
```

| Store                                   | When                                                 | Where the set lives                                                              |
| --------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| `createAccountPrefsStore(transport)`    | connected to Ever Platform, signed in with Ever ID   | the Ever account: one set for every Ever app                                     |
| `createStandalonePrefsStore(transport)` | a self-hosted install not connected to Ever Platform | the app's own API and database, per user                                         |
| `createBrowserPrefsStore()`             | signed out, or the backend cannot be read            | `localStorage`, under `ever-launcher:<userId>`; signed out, `ever-launcher:anon` |

The package never calls a host. `transport` is two functions your app passes in: `read(userId)` and
`write(userId, next, baseVersion)`. Answer a version conflict by rejecting with `status: 409` or `412` (an HTTP
client's error already has it; `code: 'stale_version'` counts too) or by throwing `PrefsConflictError`.

`createPrefsSession({ userId, store })` is what the components use. It carries the rules, each one tested:

- The first paint uses this person's own key in this browser, or the default. Never another person's: two people
  on one browser never see each other's set, and signing out has nothing to clear.
- A read that failed never leads to a write to the backend. Until a read succeeds, changes stay in this browser
  (`status: 'offline'`), and the saved set takes their place once it loads again.
- What a visitor set before signing in (`ever-launcher:anon`) is copied into their set once, and only when they
  have none yet (version 0).
- A change shows at once and is undone if it cannot be stored. Writes go one after another. A version conflict is
  settled by reading the newer set and making the same change on top of it.
- An id this app does not know (another Ever app listed it) is never dropped from the set.

`session.snapshot()` gives `{ prefs, status, mode }`, `session.update((prefs) => next)` changes it, and
`session.reset()` goes back to the default. Without React, `session.subscribe(listener)` tells you of changes.

**Connecting a standalone install later.** On the first sign-in with Ever ID after a platform link appears:

```ts
import { connectLater } from '@ever-co/ui/app-switcher';

const { outcome } = await connectLater({
	userId,
	account, // createAccountPrefsStore(…)
	standalone, // createStandalonePrefsStore(…)
	confirm: () => ask('Use your switcher settings from this app in your Ever account?')
});
// 'merged' | 'declined' | 'asked-before' | 'nothing-to-merge' | 'unreachable'
```

It asks once per person per browser. The account wins field by field where it already has a value
(`mergeOnConnect`), and the standalone copy is left as it is.

### The Apps settings page

`<EverAppsSettings>` draws four blocks under your page's own title:

1. **Your switcher**: every app as a row with its figure, name and line, a **Show** switch, a **Pin** toggle (six
   at most), a drag handle, "Move up" and "Move down" buttons, and **Details**, which opens a drawer with the
   `about` text, the status, the website and "Open app". The app the person is in cannot be hidden. Reordering
   works by dragging the handle (the page scrolls on at its edges), by the two buttons, and by the Up and Down
   arrow keys on the handle. Every move is announced to assistive technology.
2. **Where it shows**: one choice for each place in `placements`. Not drawn with fewer than two.
3. **Add an app** (`id="add-an-app"`, where the switcher's add item lands in a standalone install): a short text,
   the add button, and a link to `docsHref`. Connected to Ever Platform it is a link to the platform's add page.
   On its own, pass `addHref` (your own add page) or handle `onNavigate` for `kind: 'add'`.
4. **Reset to default**, which asks first.

`parts={['list']}` draws some of them only; `EverAppsList`, `EverPlacementPicker`, `EverAddApp` and
`EverAppsReset` are the four on their own, for a page that lays them out itself. `headingLevel` sets the level of
the blocks' headings (default 2). `settingsStrings` takes translated strings (`SettingsStrings`).

Without a `session`, pass `prefs` and `onPrefsChange(next)` and store the set your own way. The logic alone is in
the core: `settingsRows`, `setHidden`, `setPinned`, `moveEntry`, `moveEntryBy`, `setPlacement`, `resetPrefs`.

## Without React: custom elements

For Angular, SolidJS and plain pages. The elements draw into their own light DOM, so the same stylesheets and
`--ever-sw-*` properties style them, and they behave exactly as the React components do.

```ts
import '@ever-co/ui/app.css';
import { defineEverElements } from '@ever-co/ui/app-switcher/element';

defineEverElements(); // <ever-mark>, <ever-app-switcher>, <ever-app-rail>; does nothing on a server
```

- Text settings are attributes and properties: `current`, `context`, `environment`, `links`, `platform-url`,
  `organization-handle`, `settings-href`, `add-href`, `unlinked`, `exclude` (comma separated), `theme`; on the
  switcher also `browse-href` (`"false"` leaves the link out), `intro`, `cancel-zone`, `intro-defer-while`, `mark-size`,
  `trigger-class`, `panel-class`, `panel-style`. The property has the
  camelCase name (`platformUrl`).
- Lists and objects are properties: `apps`, `yourApps`, `prefs`, `lines`, `strings`, `mark`, and `session`.
- Properties set before the element is defined or connected are kept.
- Events, all bubbling: `ever-navigate` (`detail: { kind: 'app' | 'add' | 'browse' | 'settings', href, id?, entry? }`,
  cancelable: call `preventDefault()` to navigate with your router), `ever-open-change`
  (`detail: { open, reason }`) and `ever-prefs-change` (`detail: { prefs, status, mode }`).
- Give an element a `session` and it follows it by itself. Or bind `prefs` and keep the session in your own state.
- A public site needs the figure and the switcher only: call `defineEverMark()` and `defineEverAppSwitcher()`
  and the rail's code stays out of the page. The Apps settings page calls `defineEverAppsSettings()` itself.
- `<ever-app-tile app="gauzy" size="48">` draws a product's tile anywhere (a page of all apps, a card). It is
  registered by `defineEverAppTile()`, not by `defineEverElements()`.

### Angular

```ts
// main.ts
import { defineEverElements } from '@ever-co/ui/app-switcher/element';
defineEverElements();
```

```ts
// shell.component.ts
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { EVER_APPS } from '@ever-co/ui/catalog';

@Component({
	selector: 'app-shell',
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
	template: `
		<ever-app-rail
			current="gauzy"
			settings-href="/settings/apps"
			[attr.platform-url]="platformUrl"
			[apps]="apps"
			[yourApps]="yourApps()"
			[prefs]="prefs()"
			(ever-navigate)="go($event)"
		></ever-app-rail>
	`
})
export class ShellComponent {
	private readonly router = inject(Router);
	private readonly launcher = inject(LauncherPrefsService); // holds createPrefsSession(…)
	readonly apps = EVER_APPS;
	readonly platformUrl = environment.platformUrl;
	readonly yourApps = signal([]);
	readonly prefs = this.launcher.prefs; // a signal fed by session.subscribe()

	go(event: CustomEvent<{ kind: string; href: string }>) {
		if (event.detail.href.startsWith('/')) {
			event.preventDefault();
			void this.router.navigateByUrl(event.detail.href);
		}
	}
}
```

```ts
// apps-settings.component.ts (a lazily loaded route)
import { defineEverAppsSettings } from '@ever-co/ui/app-switcher/element';
import { EVER_APP_ABOUT } from '@ever-co/ui/catalog/about';
defineEverAppsSettings();

// template:
// <ever-apps-settings current="gauzy" placements="sidebar,header,rail" default-placement="sidebar"
//   docs-href="/docs/apps" [apps]="apps" [yourApps]="yourApps()" [about]="about" [session]="launcher.session">
// </ever-apps-settings>
```

Property bindings (`[apps]`) set properties; `[attr.platform-url]` sets an attribute. With `[session]` the settings
element stores every change through the session. Without it, bind `[prefs]` and store what
`(ever-prefs-change)` carries in `$event.detail.prefs`.

### SolidJS

```tsx
import '@ever-co/ui/app.css';
import { defineEverElements } from '@ever-co/ui/app-switcher/element';
import { EVER_APPS } from '@ever-co/ui/catalog';
import { useNavigate } from '@solidjs/router';

defineEverElements();

export function Shell(props) {
	const navigate = useNavigate();
	return (
		<ever-app-rail
			current="platform"
			settings-href="/settings/apps"
			prop:apps={EVER_APPS}
			prop:yourApps={props.yourApps}
			prop:session={props.session}
			on:ever-navigate={(event) => {
				if (event.detail.href.startsWith('/')) {
					event.preventDefault();
					navigate(event.detail.href);
				}
			}}
		/>
	);
}
```

Use `prop:` for lists and objects and `on:` for the events (the names have a hyphen). For TypeScript, add the
elements to Solid's JSX types once:

```ts
import type {
	EverAppRailElement,
	EverAppSwitcherElement,
	EverAppsSettingsElement,
	EverMarkElement
} from '@ever-co/ui/app-switcher/element';

declare module 'solid-js' {
	namespace JSX {
		interface IntrinsicElements {
			'ever-mark': Partial<EverMarkElement> & JSX.HTMLAttributes<EverMarkElement>;
			'ever-app-switcher': Partial<EverAppSwitcherElement> & JSX.HTMLAttributes<EverAppSwitcherElement>;
			'ever-app-rail': Partial<EverAppRailElement> & JSX.HTMLAttributes<EverAppRailElement>;
			'ever-apps-settings': Partial<EverAppsSettingsElement> & JSX.HTMLAttributes<EverAppsSettingsElement>;
		}
	}
}
```

On a server (SolidStart, Angular SSR) the elements are plain unknown tags until the browser defines them. The
rail holds its 56 px column from the first paint, so nothing shifts. To send the markup itself, use the strings
below.

## Without a framework

```js
import '@ever-co/ui/app.css';
import { mountRail, mountSettings, mountSwitcher } from '@ever-co/ui/app-switcher/dom';
import { EVER_APPS } from '@ever-co/ui/catalog';

const switcher = mountSwitcher(document.querySelector('#brand'), { apps: EVER_APPS, current: 'async', context: 'site' });
switcher.update({ apps: EVER_APPS, current: 'async', context: 'site', theme: 'dark' });
switcher.destroy();
```

Each `mount…` draws into the element you give it and returns `{ update, destroy }`. `triggerHtml`, `railHtml` and
`settingsHtml` give the same markup as strings for a server; the `mount…` function then takes it over as it is.
The smaller pieces are in the core: `resolveEntries`, `resolveSections`, `resolveRailZones`, `resolveAddItem`,
`createOpenController`, `moveInSections`, `typeaheadIndex`, `placePanel`, `startIntro`, and for the figure
`markHtml` and `markSvg` in `@ever-co/ui/mark`.

## The catalog

`catalog/apps.json` is the one source. Edit it, run `pnpm gen`, commit both. Rules, all tested:

- `line` is plain and at most 42 characters, without a full stop. It must fit one row of the list's two-column
  layout; the e2e suite fails when one is cut at 1470 or 1536 px.
- `group` is `main` or `more`. The order of the file is the order on screen, within each group;
  `EVER_APP_GROUPS` gives both lists by id, for a page that shows the same grouping.
- `status: "soon"` puts the "Soon" chip on a product. It stays a link wherever it has an address.
- `tile` names the product's tint in `tokens/palette.json`. In `EVER_APPS` it arrives as
  `tile: { bg, border, figure: 'white' | 'gradient' }`.
- An entry without `siteEnv` has one website for every environment (Ever Pinler has no stage or dev website).
- `slot` names a figure in `tokens/palette.json`. No two entries share a slot, and an entry without one fails:
  a new product needs a free slot first (`pnpm check:palette` lists them).
- `EVER_APP_DRAFTS` lists, by id, the fields that still wait for the owner's yes.
- Ever Zero is never listed.

`EVER_APPS`, `EVER_APP_GROUPS` and the colour tables are frozen at run time.

### A host that must not ship some products

`exclude` keeps a product out of the list, not out of the page's JavaScript. A host that may not carry a
product's name anywhere imports the others by name and passes its own list, in the order it wants:

```ts
import {
	EVER_SI,
	EVER_PLATFORM,
	EVER_WORKS,
	EVER_TEAMS,
	EVER_GAUZY /* … every product but the ones left out */
} from '@ever-co/ui/catalog/apps';

export const APPS = [EVER_SI, EVER_PLATFORM, EVER_WORKS, EVER_TEAMS, EVER_GAUZY /* … */];
// <EverAppSwitcher apps={APPS} … />
```

Each product is one module (`@ever-co/ui/catalog/apps/<id>` is the same thing by path), and the package is marked
free of side effects, so a bundler drops the ones that are not imported. Such a host does not import
`@ever-co/ui/catalog` (`EVER_APPS`, `getEverApp`, `everAppLinks`) or `@ever-co/ui/catalog/about`: those hold every
product. A unit test builds such a bundle and looks for the left-out products' names, lines and addresses.

## The palette

Ever Platform keeps `#FF1CF7 → #00F0FF`. Every other product takes one slot from four families (violet, magenta,
pink, rose) in five or six depths, but Ever Gauzy: its figure is the palette's one blue (`blue-1`, a deep blue
on light headers and a brighter one on dark headers). `pnpm check:palette` enforces: no stop in the blue band
(OKLCH hue 195° to 285°) except Platform's cyan and Gauzy's blue, which stays between 245° and 270°, any two
figures at least ΔE2000 10 apart at their mid-colour and 8 at their first stop, at least 3:1
contrast on white and on black (a figure too dark for a black header carries a paler `onDark` pair), unique slots.
`docs/palette-sheet.html` shows every figure and every tile where it is seen (`pnpm sheet` rebuilds it).

The figure colours are for the figure on its own: beside the wordmark in a header, in a favicon. In the list,
the rail and the settings blocks a product is drawn as its **tile**: `tiles` in `tokens/palette.json` is one
near-black tint for each product, with a 1 px border of white at 18% and the figure in white; Ever Platform's
tile is pure black with its two-colour figure. The checker enforces: OKLCH lightness 0.14 to 0.25, chroma at
most 0.09, no hue between 330° and 40° (no reds), none pure black but Platform's, any two tiles at least ΔE2000
6 apart, white on each at 12:1 or more, and the border readable on the tile and around it on a dark surface.
It prints the table and the pairs that are most alike. To draw a tile outside the switcher use `<EverAppTile>`,
`<ever-app-tile>` or `tileSvg()`; none of them needs the switcher's CSS.

## Develop

Node 26 and pnpm.

```sh
pnpm install
pnpm build              # gen + dist/ (ESM, CJS, types, CSS, still SVGs); add --icons for the icon files
pnpm typecheck
pnpm lint
pnpm test               # build + unit tests (node --test)
pnpm check:palette
pnpm check:size         # after a build: the gzip budgets (15 kB for what a React site ships, 15.75 kB with the custom elements)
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

A pushed tag is never moved and never cut again. Sites pin the tag's tarball by its checksum in their lockfiles,
so a tag that changes breaks every install that already has it. A mistake in a release is fixed by the next
version.

## Licence

- **Code:** [Apache License 2.0](LICENSE). Copyright © 2026-present, Ever Co. LTD (see [NOTICE](NOTICE)).
- **Ever brand assets** (the figure, each product's colours, the icons, the product names and lines, the "ever" wordmark): not under that licence, all rights reserved. What they are and how they may be used: [TRADEMARKS.md](TRADEMARKS.md).
- A fork of this software must replace the brand assets with its own.
