import { cva } from "class-variance-authority";

/**
 * The inline row: favorite buttons, then the menu trigger, with no gap between them. It is as wide
 * as its buttons, so none of them is covered by what follows it.
 */
export const timeframePickerVariants = cva("inline-flex items-center gap-0");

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

/**
 * The menu popover, layered over `menuContentVariants`: a column of sections, wide enough that a
 * chip shows its whole label ("12h", "1000R") beside its star.
 */
export const timeframePickerMenuVariants = cva(
  "flex max-h-[min(36rem,var(--radix-popover-content-available-height))] w-80 max-w-[calc(100vw-1rem)] flex-col gap-2 overflow-y-auto p-2",
);

/** The menu body: its rows stack in the menu's column. */
export const timeframePickerMenuBodyVariants = cva("contents");

/** The menu's title row: the title, then the edit-list pencil at the end. */
export const timeframePickerMenuHeaderVariants = cva("flex min-h-7 items-center gap-2 pl-1", {
  variants: {
    title: {
      true: "justify-between",
      false: "justify-end",
    },
  },
  defaultVariants: {
    title: true,
  },
});

/** One menu section: its heading, the chip grid and the disabled reasons. */
export const timeframePickerSectionVariants = cva("flex flex-col gap-1");

/** A section heading, aligned with the chips. */
export const timeframePickerHeadingVariants = cva("px-1 pt-1");

/** A disabled reason under a section's chips, and the text when nothing matches the search. */
export const timeframePickerNoteVariants = cva("px-1");

/** The chips of a section, four per row. */
export const timeframePickerChipGridVariants = cva("grid grid-cols-4 gap-1");

/** A chip cell: the chip button with its trailing star or remove button over its end. */
export const timeframePickerChipCellVariants = cva("group/chip relative min-w-0");

/**
 * The chip, layered over the `secondary` `Button`: the cell's width with the short label
 * centred; room for the trailing button when there is one; the current entry in the accent;
 * `active` marks the chip Enter picks while searching.
 */
export const timeframePickerChipVariants = cva("w-full min-w-0 gap-0.5 font-normal", {
  variants: {
    action: {
      true: "px-5",
      false: "px-1",
    },
    selected: {
      true: "border-emerald-600/40 bg-emerald-50 text-emerald-700 hover:border-emerald-600/60 hover:bg-emerald-100 hover:text-emerald-800 dark:border-emerald-400/50 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:border-emerald-400/70 dark:hover:bg-emerald-400/15 dark:hover:text-emerald-200",
      false: "",
    },
    active: {
      true: "ring-1 ring-inset ring-emerald-400/60",
      false: "",
    },
  },
  defaultVariants: {
    action: false,
    selected: false,
    active: false,
  },
});

/**
 * The star or remove button at a chip's end. `hover`: an inactive star, shown while the chip is
 * hovered or holds focus; `always`: an active star or a remove button.
 */
export const timeframePickerChipActionVariants = cva(
  "absolute right-1 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-gray-400 transition-colors hover:text-gray-900 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-400/60 dark:text-gray-500 dark:hover:text-white",
  {
    variants: {
      visibility: {
        always: "",
        hover: "invisible group-focus-within/chip:visible group-hover/chip:visible",
      },
      tone: {
        default: "",
        favorite:
          "text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300",
      },
    },
    defaultVariants: {
      visibility: "always",
      tone: "default",
    },
  },
);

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
