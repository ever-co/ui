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
export declare const PANEL_GAP = 8;
/** The least room between the popup and the window's top and bottom edges. */
export declare const PANEL_PADDING = 8;
/** The least room at the sides: half of what the popup's width leaves on a phone, so it sits centred there. */
export declare const PANEL_MARGIN_X = 12;
export declare function placePanel(trigger: RectLike, viewport: {
    width: number;
    height: number;
}, panel: {
    width: number;
    height: number;
}): PanelPlacement;
