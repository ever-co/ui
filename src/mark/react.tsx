import { type CSSProperties, forwardRef, type SVGProps, useId } from 'react';

import { tileOfApp } from '../tokens/index.js';
import type { EverTile } from '../tokens/types.js';
import {
	MARK_DEFAULT_SIZE,
	MARK_GRADIENT,
	MARK_PATH,
	MARK_VIEW_BOX,
	type MarkColorInput,
	markColors,
	markStyle,
	tileBox
} from './index.js';

export interface EverMarkProps extends MarkColorInput, Omit<SVGProps<SVGSVGElement>, 'from' | 'to' | 'ref'> {
	/** Width and height in pixels; a class such as `size-6` on the figure overrides it. Default 32. */
	size?: number;
	/** The figure turns once in nine seconds. Default true; it always stands still under reduced motion. */
	spin?: boolean;
	/** While true the figure bumps once (1 → 1.18 → 1 in 250 ms). `bump()` from `@ever-co/ui/mark` does the same from code. */
	bumping?: boolean;
	/** Pin the light or the dark pair instead of following a `.dark` / `[data-theme="dark"]` ancestor. */
	theme?: 'light' | 'dark';
	/** An accessible name. Without one the figure is decoration and hidden from assistive technology. */
	title?: string;
	/** Extra line weight in figure units (the figure is 40 wide), for sizes under about 28 px where its lines thin out. */
	weight?: number;
	/** Accepted so today's `<EverMark disableBlend />` keeps compiling. The figure never blends: a blend changes its colour. */
	disableBlend?: boolean;
}

/**
 * The Ever figure. `app` picks a product's colours (`<EverMark app="gauzy" />`); without it the figure is Ever
 * Platform's pink → cyan. Server-safe: no effects, and the gradient id comes from `useId`, so several figures on
 * one page never share a gradient and server and client markup agree. Needs `@ever-co/ui/mark/mark.css`.
 */
export const EverMark = forwardRef<SVGSVGElement, EverMarkProps>(function EverMark(
	{
		app,
		from,
		to,
		via,
		onDark,
		size = MARK_DEFAULT_SIZE,
		spin = true,
		bumping,
		theme,
		title,
		weight = 0,
		className,
		style,
		disableBlend: _disableBlend,
		...rest
	},
	ref
) {
	const reactId = useId();
	const id = `ever-mark-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
	const figure = markColors({ app, from, to, via, onDark });
	const colours = markStyle(figure) as CSSProperties;
	const naming = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };

	return (
		// biome-ignore lint/a11y/noSvgWithoutTitle: the figure is decoration (aria-hidden) unless `title` gives it role="img" and a name
		<svg
			ref={ref}
			xmlns="http://www.w3.org/2000/svg"
			className={className ? `ever-mark ${className}` : 'ever-mark'}
			data-app={app}
			data-spin={spin ? 'true' : 'false'}
			data-bumping={bumping ? 'true' : undefined}
			data-theme={theme}
			width={size}
			height={size}
			viewBox={MARK_VIEW_BOX}
			fill="none"
			style={{ ...colours, ...style }}
			{...naming}
			{...rest}
		>
			<defs>
				<path id={`${id}-p`} fillRule="evenodd" clipRule="evenodd" d={MARK_PATH} />
				<linearGradient
					id={id}
					x1={MARK_GRADIENT.x1}
					y1={MARK_GRADIENT.y1}
					x2={MARK_GRADIENT.x2}
					y2={MARK_GRADIENT.y2}
					gradientUnits="userSpaceOnUse"
				>
					<stop style={{ stopColor: `var(--ever-mark-from, ${figure.from})` }} />
					{figure.via ? <stop offset={0.5} stopColor={figure.via} /> : null}
					<stop offset={1} style={{ stopColor: `var(--ever-mark-to, ${figure.to})` }} />
				</linearGradient>
			</defs>
			<use href={`#${id}-p`} fill="#fff" {...(weight > 0 ? { stroke: '#fff', strokeWidth: weight, strokeLinejoin: 'round' } : null)} />
			<use
				href={`#${id}-p`}
				fill={`url(#${id})`}
				{...(weight > 0 ? { stroke: `url(#${id})`, strokeWidth: weight, strokeLinejoin: 'round' } : null)}
			/>
		</svg>
	);
});

export interface EverTilePictureProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
	/** The tile to draw: `EVER_APPS[n].tile`, or `tileOfApp(id)` from `@ever-co/ui/tokens`. */
	tile: EverTile;
	/** Width and height in pixels. Default 32. */
	size?: number;
	/** Extra line weight in figure units (the figure is 40 wide), for tiles under about 40 px. */
	weight?: number;
	/** An accessible name. Without one the tile is decoration and hidden from assistive technology. */
	title?: string;
}

/**
 * A tile by its colours: a rounded square in a near-black tint, a one-pixel light hairline, the figure on it in
 * white (or, for Ever Platform, in its gradient on black). The same in a light and a dark theme. Needs no CSS.
 * Server-safe.
 */
export function EverTilePicture({ tile, size = MARK_DEFAULT_SIZE, weight = 0, title, className, ...rest }: EverTilePictureProps) {
	const reactId = useId();
	const id = `ever-tile-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
	const box = tileBox(size);
	const isGradient = tile.figure === 'gradient';
	const paint = isGradient ? `url(#${id})` : '#fff';
	const platform = markColors();
	const naming = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
	return (
		// biome-ignore lint/a11y/noSvgWithoutTitle: the tile is decoration (aria-hidden) unless `title` gives it role="img" and a name
		<svg
			xmlns="http://www.w3.org/2000/svg"
			className={className ? `ever-tile ${className}` : 'ever-tile'}
			width={size}
			height={size}
			viewBox={`0 0 ${size} ${size}`}
			fill="none"
			{...naming}
			{...rest}
		>
			<rect x={0.5} y={0.5} width={size - 1} height={size - 1} rx={box.corner - 0.5} fill={tile.bg} stroke={tile.border} />
			<svg x={box.x} y={box.y} width={box.width} height={box.height} viewBox={MARK_VIEW_BOX} overflow="visible" aria-hidden="true">
				{isGradient ? (
					<defs>
						<linearGradient
							id={id}
							x1={MARK_GRADIENT.x1}
							y1={MARK_GRADIENT.y1}
							x2={MARK_GRADIENT.x2}
							y2={MARK_GRADIENT.y2}
							gradientUnits="userSpaceOnUse"
						>
							<stop stopColor={platform.from} />
							<stop offset={1} stopColor={platform.to} />
						</linearGradient>
					</defs>
				) : null}
				<path
					fill={paint}
					fillRule="evenodd"
					clipRule="evenodd"
					d={MARK_PATH}
					{...(weight > 0 ? { stroke: paint, strokeWidth: weight, strokeLinejoin: 'round' } : null)}
				/>
			</svg>
		</svg>
	);
}

export interface EverAppTileProps extends Omit<EverTilePictureProps, 'tile'> {
	/** A catalog id ("gauzy"): that product's tile. An id the palette does not know gets the neutral tile. */
	app?: string;
	/** The tile itself, for an entry that is not in the catalog. Wins over `app`. */
	tile?: EverTile;
}

/**
 * A product's tile as lists draw it: `<EverAppTile app="gauzy" size={48} />`. The product's near-black rounded
 * square, a light hairline, the figure in white; Ever Platform's is black with its gradient figure. The same in
 * a light and a dark theme, and it needs no CSS. Server-safe.
 */
export function EverAppTile({ app, tile, ...rest }: EverAppTileProps) {
	return <EverTilePicture tile={tile ?? tileOfApp(app)} {...rest} />;
}
