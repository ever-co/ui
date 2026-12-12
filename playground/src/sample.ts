import type { YourApp } from '../../src/app-switcher/index.js';

const picture = (fill: string, glyph: string) =>
	`data:image/svg+xml,${encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="${fill}"/><path d="${glyph}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
	)}`;

/** A person's own apps, as a host would pass them: two with a picture, the others with their first letter. */
export const YOUR_APPS: ReadonlyArray<YourApp> = [
	{
		id: 'own-shop',
		name: 'Corner Shop',
		line: 'Orders and stock',
		href: 'https://shop.example.test/',
		icon: picture('#0f766e', 'M6 9h12l-1 9H7zM9 9a3 3 0 0 1 6 0')
	},
	{
		id: 'own-wiki',
		name: 'Team Wiki',
		shortName: 'Wiki',
		line: 'How we work',
		href: 'https://wiki.example.test/',
		icon: picture('#b45309', 'M7 6h10v12H7zM10 10h4M10 13h4')
	},
	{ id: 'own-desk', name: 'Help Desk', line: 'Questions from customers', href: 'https://desk.example.test/' },
	{
		id: 'own-fleet',
		name: 'Fleet Board',
		shortName: 'Fleet',
		line: 'Vans, routes and drivers',
		href: 'https://fleet.example.test/',
		chip: 'Deploying'
	},
	{ id: 'own-notes', name: 'Field Notes', shortName: 'Notes', line: 'Site visits, written down', href: 'https://notes.example.test/' },
	{ id: 'own-ledger', name: 'Ledger', line: 'Invoices in and out', href: 'https://ledger.example.test/' }
];
