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
export interface FigureSlot {
    family: 'violet' | 'magenta' | 'pink' | 'rose';
    /** 1 is the brightest of its family; larger numbers are darker. */
    depth: number;
    from: string;
    to: string;
    onDark?: {
        from: string;
        to: string;
    };
}
