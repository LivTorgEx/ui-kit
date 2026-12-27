import { cva } from "class-variance-authority";

/** The dialog body: the stage and the live region. */
export const lightboxBodyVariants = cva("flex min-h-0 min-w-0 flex-1");

/**
 * The area the item shows in. Its direct child is centred while it is smaller than the stage.
 * - `fit`: the child fits the stage without growing past its own size.
 * - `actual`: the child keeps its own size and the stage scrolls in both directions.
 * Square corners by design (first release): no `rounded-*` on the stage.
 */
export const lightboxStageVariants = cva(
  "flex min-h-0 min-w-0 flex-1 p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60 [&>*]:m-auto",
  {
    variants: {
      zoom: {
        fit: "overflow-hidden [&>*]:max-h-full [&>*]:max-w-full [&>img]:object-contain",
        actual: "overflow-auto [&>*]:max-h-none [&>*]:max-w-none [&>*]:shrink-0",
      },
    },
    defaultVariants: {
      zoom: "fit",
    },
  },
);

export const lightboxTitleVariants = cva("flex min-w-0 items-baseline gap-2");

export const lightboxCounterVariants = cva("shrink-0 font-normal tabular-nums text-gray-400");

/** Bottom toolbar; the border matches `DialogActions`. */
export const lightboxToolbarVariants = cva(
  "flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-t border-gray-800 px-4 py-3",
);

export const lightboxNavVariants = cva("flex items-center gap-1");

/** Prev and Next stay focusable at the ends (`aria-disabled`), so focus is never lost. */
export const lightboxNavButtonVariants = cva(
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
);

export const lightboxFooterVariants = cva("min-w-0 flex-1 text-xs text-gray-400");

export const lightboxActionsVariants = cva("flex flex-wrap items-center gap-2");
