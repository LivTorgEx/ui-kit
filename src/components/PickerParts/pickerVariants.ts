import { cva } from "class-variance-authority";

/** Label, trigger and message column; `block` fills the parent's width and height. */
export const pickerRootVariants = cva("min-w-0", {
  variants: {
    block: {
      false: "",
      true: "flex h-full w-full flex-col",
    },
  },
  defaultVariants: {
    block: false,
  },
});

/** The selection without a picker (`disabled`, or nothing to pick), at the trigger's size. */
export const pickerStaticTriggerVariants = cva("flex min-w-0 items-center gap-3", {
  variants: {
    block: {
      false: "h-9 w-full px-4",
      true: "h-full w-full px-4",
    },
  },
  defaultVariants: {
    block: false,
  },
});

/**
 * Popover width. `default` is a wide panel (two panes with the provider pane); `full` takes the
 * trigger's width, but from `sm` never less than the layout needs.
 */
export const pickerPopoverVariants = cva("max-w-[calc(100vw-2rem)] overflow-hidden p-0", {
  variants: {
    size: {
      default: "",
      full: "w-[var(--radix-popover-trigger-width)] rounded-none",
    },
    pane: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { size: "default", pane: true, className: "w-[45rem]" },
    { size: "default", pane: false, className: "w-[32rem]" },
    { size: "full", pane: true, className: "sm:min-w-[min(40rem,calc(100vw-2rem))]" },
    { size: "full", pane: false, className: "sm:min-w-[min(26rem,calc(100vw-2rem))]" },
  ],
  defaultVariants: {
    size: "default",
    pane: false,
  },
});

/** Provider pane: a row that scrolls sideways below `sm`, a scrolling column from `sm`. */
export const pickerProviderPaneVariants = cva(
  "flex shrink-0 gap-1 overflow-x-auto border-b border-gray-200 p-1 dark:border-gray-800 sm:w-48 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:border-b-0 sm:border-r",
);

/** One provider in the pane: label and count; full width in the `sm` column. */
export const pickerProviderItemVariants = cva(
  "shrink-0 justify-between gap-3 font-normal sm:w-full",
);

/** One list row; `active` is the keyboard-highlighted row. */
export const pickerRowVariants = cva(
  "absolute inset-x-0 flex select-none items-center gap-2 px-2",
  {
    variants: {
      active: {
        true: "bg-gray-100 dark:bg-gray-800",
        false: "hover:bg-gray-50 dark:hover:bg-gray-900",
      },
      disabled: {
        true: "cursor-not-allowed opacity-50",
        false: "cursor-pointer",
      },
    },
    defaultVariants: {
      active: false,
      disabled: false,
    },
  },
);

/**
 * A group heading row; `pinned` is the copy that stays at the top of the list viewport, opaque
 * over the rows that scroll under it.
 */
export const pickerHeadingVariants = cva("absolute inset-x-0 flex items-end px-2 pb-1", {
  variants: {
    pinned: {
      true: "bg-white dark:bg-gray-950",
      false: "",
    },
  },
  defaultVariants: {
    pinned: false,
  },
});

/** The zero-height sticky layer at the top of the list that holds the pinned heading. */
export const pickerPinnedLayerVariants = cva("sticky top-0 z-10 h-0");

/** Header row and list rows share these column widths, so the cells line up. */
export const pickerColumnVariants = cva("shrink-0", {
  variants: {
    column: {
      star: "w-7",
      label: "min-w-0 flex-1",
      cell: "w-24",
      check: "w-4",
    },
  },
});

/** A header cell: the column's width, its sort button at the start or (caller columns) the end. */
export const pickerHeaderCellVariants = cva("flex", {
  variants: {
    column: {
      label: "min-w-0 flex-1 justify-start",
      cell: "w-24 shrink-0 justify-end",
    },
  },
});

/** The selected-row check keeps its space when hidden, so the labels stay aligned. */
export const pickerCheckVariants = cva("shrink-0", {
  variants: {
    selected: {
      true: "",
      false: "invisible",
    },
  },
  defaultVariants: {
    selected: false,
  },
});

/**
 * The `side` trigger layout: the label lines (truncating) and, after a gap, the value column.
 */
export const pickerTriggerSideVariants = cva("flex min-w-0 flex-1 items-center gap-3");

/** The trigger's value column: one value per line, right-aligned, never truncated. */
export const pickerTriggerValuesVariants = cva("flex shrink-0 flex-col items-end text-right");
