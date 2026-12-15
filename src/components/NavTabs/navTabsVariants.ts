import { cva } from "class-variance-authority";

/** Layered over the `tab` / `tab-selected` button styles. */
export const navTabVariants = cva(
  "gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
);

export const navTabsListVariants = cva("flex w-full min-w-0 gap-1");

/** Invisible copy of every tab, measured to decide which tabs fit. */
export const navTabsMeasureVariants = cva(
  "pointer-events-none invisible absolute left-0 top-0 flex w-max gap-1 whitespace-nowrap",
);
