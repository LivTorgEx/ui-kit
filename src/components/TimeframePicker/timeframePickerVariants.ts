import { cva } from "class-variance-authority";

/** The inline row: favorite buttons, then the menu trigger, with no gap between them. */
export const timeframePickerVariants = cva("inline-flex min-w-0 items-center gap-0");

/**
 * The inline button, layered over the `ghost` `Button`: the Button's height and text size with
 * compact side padding, so the short labels sit close together; the selected one in the accent.
 */
export const timeframePickerButtonVariants = cva("whitespace-nowrap", {
  variants: {
    size: {
      xs: "px-1",
      sm: "px-1.5",
      md: "px-2",
    },
    selected: {
      true: "text-emerald-600 hover:text-emerald-700 dark:text-emerald-300 dark:hover:text-emerald-200",
      false: "",
    },
  },
  defaultVariants: {
    size: "sm",
    selected: false,
  },
});

/** The menu list, layered over `menuContentVariants`. */
export const timeframePickerMenuVariants = cva("flex flex-col py-1");

/** One menu row: the timeframe button, then its favorite star. */
export const timeframePickerRowVariants = cva("flex items-center gap-1 pr-1");

/** The timeframe button of a menu row, layered over `menuOptionVariants`. */
export const timeframePickerRowButtonVariants = cva("min-w-0 flex-1");

/** The check before the current timeframe; other rows keep its space empty. */
export const timeframePickerCheckVariants = cva("", {
  variants: {
    selected: {
      true: "visible",
      false: "invisible",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

/** The menu trigger's chevron points up while the menu is open. */
export const timeframePickerChevronVariants = cva("transition-transform", {
  variants: {
    open: {
      true: "rotate-180",
      false: "",
    },
  },
  defaultVariants: {
    open: false,
  },
});
