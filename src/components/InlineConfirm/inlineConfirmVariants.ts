import { cva } from "class-variance-authority";

/**
 * The confirm row that replaces a list row in place: a tinted square strip, the question and
 * its buttons on one line (they wrap under it when narrow), the error under them.
 */
export const inlineConfirmVariants = cva("flex min-w-0 flex-col gap-1.5 px-3 py-2", {
  variants: {
    intent: {
      default: "bg-gray-50 dark:bg-gray-900",
      danger: "bg-rose-50 dark:bg-rose-400/10",
    },
  },
  defaultVariants: { intent: "default" },
});

export const inlineConfirmRowVariants = cva("flex min-w-0 flex-wrap items-center gap-2");

/** The question: it takes the room left beside the buttons. */
export const inlineConfirmMessageVariants = cva(
  "min-w-0 flex-1 text-xs text-gray-900 dark:text-gray-100",
);

export const inlineConfirmActionsVariants = cva("ml-auto flex shrink-0 items-center gap-2");

/** Why the confirmed action failed, in rose. */
export const inlineConfirmErrorVariants = cva("text-xs text-rose-700 dark:text-rose-300");
