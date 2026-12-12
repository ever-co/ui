/** The two stops of a figure's gradient, and the pair it uses on a dark background when the first cannot be seen there. */
export interface EverFigure {
    /** The palette slot these colours come from: "platform", "violet-3", … */
    slot: string;
    from: string;
    to: string;
    via?: string;
    onDark?: {
        from: string;
        to: string;
    };
}
/**
 * The tile a product's figure sits on in the switcher, the rail and the settings blocks: a rounded square, the
 * same in a light and a dark theme. Colours only, as CSS values.
 */
export interface EverTile {
    /** The tile's background: the product's own near-black tint. Ever Platform's is pure black. */
    bg: string;
    /** The hairline around the tile, one pixel wide. */
    border: string;
    /** What the figure on it is drawn in: plain white, or (Ever Platform only) its pink → cyan gradient. */
    figure: 'white' | 'gradient';
}
export interface FigureSlot {
    family: 'violet' | 'magenta' | 'pink' | 'rose' | 'blue';
    /** 1 is the brightest of its family; larger numbers are darker. */
    depth: number;
    from: string;
    to: string;
    onDark?: {
        from: string;
        to: string;
    };
}
