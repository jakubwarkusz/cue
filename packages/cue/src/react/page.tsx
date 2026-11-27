"use client";

import type { ReactElement, ReactNode } from "react";

import { PageContext, useCueSnapshot } from "./context.js";

/** Props for `<Cue.Page>`. */
export type CuePageProps = {
	/** Unique identifier for this nested page. Pass the same `id` to `pushPage({ id, label })`. */
	id: string;
	children: ReactNode;
};

/**
 * Declarative nested page container. Items and groups rendered inside
 * automatically register under `id` and only appear when this page is active.
 */
export function CuePage({ id, children }: CuePageProps): ReactElement | null {
	const snap = useCueSnapshot();
	const isActive = snap.activePageId === id;

	return <PageContext value={id}>{isActive ? children : null}</PageContext>;
}
