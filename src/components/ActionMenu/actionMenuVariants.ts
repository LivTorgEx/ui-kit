import { cva } from "class-variance-authority";

/** Tone layered over `menuOptionVariants` for action items. */
export const actionMenuItemVariants = cva("", {
  variants: {
    tone: {
      default: "",
      danger:
        "text-rose-300 hover:bg-rose-400/10 hover:text-rose-200 focus-visible:bg-rose-400/10 focus-visible:text-rose-200",
    },
  },
  defaultVariants: {
    tone: "default",
  },
});

export const actionMenuLabelVariants = cva(
  "select-none font-medium uppercase tracking-[0.12em] text-gray-500",
  {
    variants: {
      size: {
        default: "px-2.5 pb-1 pt-2 text-[11px]",
        compact: "px-2 pb-0.5 pt-1.5 text-[10px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/**
 * The rows of one menu level, layered over `menuContentVariants`: at least the menu width of
 * `menuContentVariants`, wider for rows with long labels, shortcuts or descriptions (up to the
 * viewport, then labels truncate). A level taller than the space the popover has on screen
 * scrolls; its rows keep their height instead of shrinking to fit.
 * Square corners by design (first release): no `rounded-*` on the menu.
 */
export const actionMenuListVariants = cva(
  "flex max-h-[var(--radix-popover-content-available-height)] w-max flex-col overflow-y-auto py-1 [&>*]:shrink-0",
  {
    variants: {
      size: {
        default: "min-w-56",
        compact: "min-w-48",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/** A run of radio rows (`role="group"`) inside a menu level. */
export const actionMenuGroupVariants = cva("flex flex-col");

export const actionMenuSeparatorVariants = cva("my-1 h-px bg-gray-800");

/** A row with a favourite star: the row button, then the star. */
export const actionMenuRowVariants = cva("group/row flex items-stretch");

/** The row button of a row with a favourite star, layered over `menuOptionVariants`. */
export const actionMenuRowButtonVariants = cva("min-w-0 flex-1");

/** The leading part of a row: check column, icon, then the label and description. */
export const actionMenuRowContentVariants = cva("flex min-w-0 items-center gap-2");

/** The label and its description line. */
export const actionMenuRowTextVariants = cva("flex min-w-0 flex-col items-start");

export const actionMenuRowLabelVariants = cva("min-w-0 max-w-full truncate");

export const actionMenuDescriptionVariants = cva(
  "mt-0.5 font-normal leading-4 text-gray-500 transition-colors group-hover:text-gray-400 group-focus-visible:text-gray-400",
  {
    variants: {
      size: {
        default: "text-[11px]",
        compact: "text-[10px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

/**
 * The check column of a menu with checkbox or radio rows: the check shows on checked rows; other
 * rows keep its space empty, so the labels line up.
 */
export const actionMenuCheckVariants = cva("shrink-0 text-emerald-300", {
  variants: {
    checked: {
      true: "visible",
      false: "invisible",
    },
  },
  defaultVariants: {
    checked: false,
  },
});

/** The trailing part of a row: shortcut keys, switch or submenu chevron. */
export const actionMenuTrailingVariants = cva("flex shrink-0 items-center gap-2");

/** The keys of a row's shortcut. */
export const actionMenuShortcutVariants = cva("flex shrink-0 items-center gap-0.5");

/** The switch of a toggle row, with the track colours of `ToggleField`. */
export const actionMenuSwitchTrackVariants = cva(
  "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors",
  {
    variants: {
      checked: {
        true: "bg-teal-600",
        false: "bg-gray-700",
      },
    },
    defaultVariants: {
      checked: false,
    },
  },
);

export const actionMenuSwitchThumbVariants = cva(
  "absolute left-0.5 h-3 w-3 rounded-full bg-white transition-transform",
  {
    variants: {
      checked: {
        true: "translate-x-3",
        false: "translate-x-0",
      },
    },
    defaultVariants: {
      checked: false,
    },
  },
);

/** The submenu chevron. */
export const actionMenuChevronVariants = cva("shrink-0 text-gray-500");

/** A submenu row keeps the hover look while its submenu is open. */
export const actionMenuSubmenuRowVariants = cva("", {
  variants: {
    open: {
      true: "bg-gray-800 text-white",
      false: "",
    },
  },
  defaultVariants: {
    open: false,
  },
});

/**
 * The favourite star after a row: shown on row hover and focus, and always while active, with
 * the icon tones of `Icon` (`warning` active, `muted` otherwise).
 */
export const actionMenuStarVariants = cva(
  "flex w-8 shrink-0 cursor-pointer items-center justify-center outline-none transition-colors hover:bg-gray-800 focus-visible:bg-gray-800 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
  {
    variants: {
      active: {
        true: "text-amber-400",
        false:
          "invisible text-gray-400 hover:text-white group-hover/row:visible group-focus-within/row:visible",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);
