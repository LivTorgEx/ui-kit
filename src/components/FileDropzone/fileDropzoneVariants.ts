import { cva } from "class-variance-authority";

/** The region; the overlay is positioned on it. */
export const fileDropzoneVariants = cva("relative min-w-0");

/**
 * Covers the region while files are dragged over it; clicks and drags pass through.
 * Square corners by design (first release): no `rounded-*` on the overlay.
 */
export const fileDropzoneOverlayVariants = cva(
  "pointer-events-none absolute inset-0 z-20 border-2 border-dashed border-emerald-500 bg-white/80 dark:border-emerald-400 dark:bg-gray-950/80",
);

/**
 * Holds the label in view: as tall as the region, at most the viewport, and stuck to the top
 * while a tall region (a whole page) is scrolled.
 */
export const fileDropzoneLabelAreaVariants = cva(
  "sticky top-0 flex h-full max-h-dvh items-center justify-center p-4",
);

export const fileDropzoneLabelVariants = cva(
  "flex items-center gap-2 border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-900 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0 [&>svg]:text-emerald-600 dark:[&>svg]:text-emerald-400",
);
