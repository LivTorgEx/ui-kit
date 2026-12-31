import { cva, type VariantProps } from "class-variance-authority";

/**
 * The card: a square surface with an accent bar on its start edge, emerald for a regular action
 * and rose with a rose border for a risky one (`danger`). It takes focus from a button that
 * turns disabled, with the inset focus ring of the chat surfaces.
 */
export const actionConfirmCardVariants = cva(
  "flex min-w-0 flex-col border border-l-2 bg-white p-4 text-gray-900 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60 dark:bg-gray-900 dark:text-gray-100",
  {
    variants: {
      intent: {
        default:
          "border-gray-200 border-l-emerald-500 dark:border-gray-700 dark:border-l-emerald-400",
        danger: "border-rose-300 border-l-rose-500 dark:border-rose-500/40 dark:border-l-rose-400",
      },
    },
    defaultVariants: {
      intent: "default",
    },
  },
);

export const actionConfirmCardIconVariants = cva(
  "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4",
  {
    variants: {
      intent: {
        default: "text-emerald-600 dark:text-emerald-400",
        danger: "text-rose-600 dark:text-rose-400",
      },
    },
    defaultVariants: {
      intent: "default",
    },
  },
);

export const actionConfirmCardTitleVariants = cva("text-sm font-semibold");

export const actionConfirmCardSummaryVariants = cva(
  "mt-1 text-sm text-gray-600 dark:text-gray-300",
);

/** The live status line: a badge and the message, after the details once the action ended. */
export const actionConfirmCardStatusVariants = cva(
  "flex flex-wrap items-center gap-x-2 gap-y-1 text-xs [&:not(:empty)]:mt-3",
);

/** The status message; a failure reads in rose, an unknown outcome in amber. */
export const actionConfirmCardMessageVariants = cva("min-w-0", {
  variants: {
    tone: {
      muted: "text-gray-600 dark:text-gray-400",
      error: "text-rose-700 dark:text-rose-300",
      warning: "text-amber-700 dark:text-amber-300",
    },
  },
  defaultVariants: {
    tone: "muted",
  },
});

export type ActionConfirmCardMessageTone = NonNullable<
  VariantProps<typeof actionConfirmCardMessageVariants>["tone"]
>;

/** The expiry and the Reject / Confirm buttons at the end. */
export const actionConfirmCardFooterVariants = cva("mt-4 flex flex-wrap items-center gap-2");

export const actionConfirmCardExpiryVariants = cva(
  "flex min-w-0 items-center gap-1 text-xs tabular-nums text-gray-500 dark:text-gray-400",
);
