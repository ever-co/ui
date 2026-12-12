// The line that marks Ever's brand assets: they are not under the code's licence (see TRADEMARKS.md). It names
// no licence: the marked files are copied into sites whose own repositories carry other licences.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const BRAND_NOTICE = 'Ever brand assets — not covered by the code licence, see TRADEMARKS.md';

export const BRAND_NOTICE_FILE = 'BRAND-ASSETS.txt';

/** Puts the notice file into a folder that holds only brand assets. */
export function writeBrandNotice(dir) {
	writeFileSync(join(dir, BRAND_NOTICE_FILE), `${BRAND_NOTICE}\n`);
}

/** An SVG file's text with the notice as an XML comment on its first line. */
export function svgFile(svg) {
	return `<!-- ${BRAND_NOTICE} -->\n${svg}\n`;
}
