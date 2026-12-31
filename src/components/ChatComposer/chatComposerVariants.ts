import { cva } from "class-variance-authority";

/**
 * The composer: the field, then a row with the leading slot at the start and the length hint,
 * trailing slot and Send (or Stop) at the end. `divider` draws a hairline above it.
 */
export const chatComposerVariants = cva("flex shrink-0 flex-col gap-2 p-3", {
  variants: {
    divider: {
      true: "border-t border-gray-200 dark:border-gray-800",
      false: "",
    },
  },
  defaultVariants: {
    divider: true,
  },
});

export const chatComposerBarVariants = cva("flex min-w-0 items-center gap-2");

/** The leading slot takes the room left and gives way first. */
export const chatComposerLeadingVariants = cva("flex min-w-0 flex-1 items-center gap-1");

export const chatComposerTrailingVariants = cva("flex shrink-0 items-center gap-1");

/** The length hint near and at `maxLength`. */
export const chatComposerCountVariants = cva("shrink-0 text-xs tabular-nums", {
  variants: {
    full: {
      true: "text-rose-700 dark:text-rose-300",
      false: "text-gray-500 dark:text-gray-400",
    },
  },
  defaultVariants: {
    full: false,
  },
});
