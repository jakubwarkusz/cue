"use client";

/* Icons for the demos, drawn like the ones in @wrksz/docs: 16 px, 1.5 px strokes, filled shapes. */

import { type ComponentProps, type ReactNode, useId } from "react";

type IconProps = ComponentProps<"svg">;

function Solid({ children, ...props }: IconProps & { children: ReactNode }) {
	const mask = `solid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
	return (
		<svg viewBox="0 0 16 16" fill="none" aria-hidden {...props}>
			<mask id={mask}>
				<g
					fill="white"
					stroke="white"
					strokeWidth="1.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					{children}
				</g>
			</mask>
			<rect width="16" height="16" fill="currentColor" mask={`url(#${mask})`} />
		</svg>
	);
}

export function CopyIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<rect x="5.5" y="2.25" width="8.25" height="8.25" rx="2" />
			<rect
				x="2.25"
				y="5.5"
				width="8.25"
				height="8.25"
				rx="2"
				fill="black"
				stroke="black"
				strokeWidth="4.5"
			/>
			<rect x="2.25" y="5.5" width="8.25" height="8.25" rx="2" />
		</Solid>
	);
}

export function CheckIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<path fill="none" d="m3.25 8.5 3.25 3.25 6.25-7.5" />
		</Solid>
	);
}

export function SunIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<circle cx="8" cy="8" r="2.75" />
			<path
				fill="none"
				d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.58 3.58l1.06 1.06M11.36 11.36l1.06 1.06M3.58 12.42l1.06-1.06M11.36 4.64l1.06-1.06"
			/>
		</Solid>
	);
}

export function MoonIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<path d="M13.25 9.75A5.5 5.5 0 0 1 6.25 2.75a5.5 5.5 0 1 0 7 7Z" />
		</Solid>
	);
}

export function SparkIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<path d="M6.75 2.5c.4 2.9 1.35 3.85 4.25 4.25-2.9.4-3.85 1.35-4.25 4.25-.4-2.9-1.35-3.85-4.25-4.25 2.9-.4 3.85-1.35 4.25-4.25Z" />
			<path fill="none" d="M12.25 10.5v3M10.75 12h3" />
		</Solid>
	);
}

/** A page of text: a filled sheet with three lines cut out of it. */
export function PageIcon(props: IconProps) {
	return (
		<Solid {...props}>
			<rect x="3" y="1.5" width="10" height="13" rx="2.25" stroke="none" />
			<path fill="none" stroke="black" d="M5.75 5.5h4.5M5.75 8h4.5M5.75 10.5h2.5" />
		</Solid>
	);
}
