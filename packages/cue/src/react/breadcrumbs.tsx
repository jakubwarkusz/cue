"use client";

import type { HTMLAttributes, ReactElement } from "react";

import { useCueContext, useCueSnapshot } from "./context.js";

/** Props for `<Cue.Breadcrumbs>`. */
export type CueBreadcrumbsProps = HTMLAttributes<HTMLElement> & {
	/**
	 * Label for the root crumb.
	 * @default "Home"
	 */
	rootLabel?: string | undefined;
};

/**
 * Interactive breadcrumb trail reflecting the active nested page stack.
 * Renders nothing when on the root page.
 */
export function CueBreadcrumbs({
	rootLabel = "Home",
	...rest
}: CueBreadcrumbsProps): ReactElement | null {
	const { store } = useCueContext("Cue.Breadcrumbs");
	const snap = useCueSnapshot();

	if (snap.pages.length === 0) return null;

	const popToDepth = (depth: number): void => {
		const toPop = snap.pages.length - depth;
		for (let i = 0; i < toPop; i++) {
			store.popPage();
		}
	};

	return (
		<nav aria-label="Command path" data-cue-breadcrumbs="" {...rest}>
			<button type="button" data-cue-crumb="" onClick={() => store.resetPages()}>
				{rootLabel}
			</button>
			{snap.pages.map((page, index) => {
				const isCurrent = index === snap.pages.length - 1;
				return (
					<span key={page.id} data-cue-crumb-segment="">
						<span aria-hidden="true" data-cue-crumb-sep="">
							/
						</span>
						{isCurrent ? (
							<span aria-current="page" data-cue-crumb="" data-current="">
								{page.label ?? page.id}
							</span>
						) : (
							<button
								type="button"
								data-cue-crumb=""
								onClick={() => popToDepth(index + 1)}
							>
								{page.label ?? page.id}
							</button>
						)}
					</span>
				);
			})}
		</nav>
	);
}
