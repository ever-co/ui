/** Where the popup sits: under the figure, its left edges aligned, kept inside the window. */
export interface PanelPlacement {
	left: number;
	top: number;
	/** The room the popup may take; its body scrolls inside, its title and footer row do not. */
	maxHeight: number;
	/** The figure's centre relative to the popup's corner: the point the list unfolds from. */
	originX: number;
	originY: number;
	side: 'bottom' | 'top';
	/** False when the figure is outside the window (a header that slid away): the popup hides. */
	anchored: boolean;
}

export interface RectLike {
	left: number;
	top: number;
	right: number;
	bottom: number;
	width: number;
	height: number;
}

export const PANEL_GAP = 8;

/** The least room between the popup and the window's top and bottom edges. */
export const PANEL_PADDING = 8;

/** The least room at the sides: half of what the popup's width leaves on a phone, so it sits centred there. */
export const PANEL_MARGIN_X = 12;

const MIN_USEFUL_HEIGHT = 220;

export function placePanel(
	trigger: RectLike,
	viewport: { width: number; height: number },
	panel: { width: number; height: number }
): PanelPlacement {
	const maxLeft = Math.max(PANEL_MARGIN_X, viewport.width - panel.width - PANEL_MARGIN_X);
	const left = Math.min(Math.max(PANEL_MARGIN_X, trigger.left), maxLeft);
	const below = viewport.height - trigger.bottom - PANEL_GAP - PANEL_PADDING;
	const above = trigger.top - PANEL_GAP - PANEL_PADDING;
	const side = below < MIN_USEFUL_HEIGHT && above > below ? 'top' : 'bottom';
	const maxHeight = Math.max(120, side === 'bottom' ? below : above);
	const height = Math.min(panel.height, maxHeight);
	const top = side === 'bottom' ? trigger.bottom + PANEL_GAP : trigger.top - PANEL_GAP - height;
	const centerX = trigger.left + trigger.width / 2;
	const centerY = trigger.top + trigger.height / 2;
	const anchored = trigger.bottom > 0 && trigger.top < viewport.height && trigger.right > 0 && trigger.left < viewport.width;
	return { left, top, maxHeight, originX: centerX - left, originY: centerY - top, side, anchored };
}
