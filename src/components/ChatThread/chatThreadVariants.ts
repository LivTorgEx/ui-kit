import { cva } from "class-variance-authority";

/** The thread fills its parent: a flex column (such as a `FloatingPanel` body) or a set height. */
export const chatThreadVariants = cva("relative flex h-full min-h-0 flex-1 flex-col");

/**
 * The scrolled list. Keyboard-scrollable (it takes focus, with the inset focus ring of scroll
 * regions), and scrolling at its ends does not scroll the page behind.
 */
export const chatThreadScrollerVariants = cva(
  "min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
);

/** The messages in order, or the empty state centred in the thread. */
export const chatThreadContentVariants = cva("flex min-h-full flex-col px-3 py-4", {
  variants: {
    empty: {
      true: "items-center justify-center",
      false: "gap-4",
    },
  },
  defaultVariants: {
    empty: false,
  },
});

/** Holds "Jump to latest" over the bottom of the list; only the button takes the pointer. */
export const chatThreadJumpVariants = cva(
  "pointer-events-none absolute inset-x-0 bottom-3 flex justify-center",
);
