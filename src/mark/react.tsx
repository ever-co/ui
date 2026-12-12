import { type CSSProperties, forwardRef, type SVGProps, useId } from 'react';

import { MARK_DEFAULT_SIZE, MARK_GRADIENT, MARK_PATH, MARK_VIEW_BOX, type MarkColorInput, markColors, markStyle } from './index.js';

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
