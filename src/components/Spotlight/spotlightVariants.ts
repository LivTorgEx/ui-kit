import { cva } from "class-variance-authority";

/**
 * The Spotlight's full-viewport box; it takes no pointer events, so the page stays usable.
 * `body`: portalled to `document.body`, at the assistant layer's z order. `contained`: inside a
 * kit portal container (the assistant layer's host, a dialog), whose order it keeps; there the
 * assistant's column, rendered after it, paints over it, and kit popovers (z-50) above both.
 */
export const spotlightVariants = cva("pointer-events-none fixed inset-0", {
  variants: {
    layer: {
      body: "z-[55]",
      contained: "",
    },
  },
  defaultVariants: { layer: "body" },
});

/**
 * The ring around the target: an emerald frame with a soft emerald halo, square corners. It
 * fades in (instantly with reduced motion) and is placed with a transform every frame.
 */
export const spotlightRingVariants = cva(
  "pointer-events-none absolute left-0 top-0 border-2 border-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.25)] will-change-transform data-[hidden]:invisible motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0 dark:border-emerald-300",
);

/**
 * The hint bubble beside the ring: the kit's square popover surface, placed with a transform. It
 * takes the pointer for its buttons.
 */
export const spotlightHintVariants = cva(
  "pointer-events-auto absolute left-0 top-0 flex w-max max-w-72 flex-col gap-2 border border-gray-200 bg-white p-3 text-gray-900 shadow-lg outline-none will-change-transform data-[hidden]:invisible motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100",
);

export const spotlightHintHeaderVariants = cva("flex items-start justify-between gap-2");

export const spotlightHintActionsVariants = cva("flex items-center justify-end gap-2");

/** End sits apart from Back, Next and Done, at the start of the row. */
export const spotlightHintEndVariants = cva("mr-auto");
