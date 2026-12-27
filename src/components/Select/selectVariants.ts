import { cva } from "class-variance-authority";

/** Holds the trigger and, under it, the hidden native select that forms and validation use. */
export const selectRootVariants = cva("relative", {
  variants: {
    inputGroup: {
      true: "h-full",
      false: "",
    },
  },
  defaultVariants: {
    inputGroup: false,
  },
});

/** Under the trigger: invisible, but the browser can still anchor a `required` message to it. */
export const selectNativeVariants = cva(
  "pointer-events-none absolute inset-0 h-full w-full opacity-0",
);

/** Layout added to the field's own control classes. */
export const selectTriggerVariants = cva(
  "inline-flex cursor-pointer items-center gap-2 text-left disabled:cursor-not-allowed",
);

export const selectValueVariants = cva("min-w-0 flex-1 truncate");

export const selectChevronVariants = cva(
  "h-4 w-4 shrink-0 text-gray-400 transition-transform duration-150 motion-reduce:transition-none",
  {
    variants: {
      open: {
        true: "rotate-180",
        false: "",
      },
    },
    defaultVariants: {
      open: false,
    },
  },
);

/**
 * The option list: the `DropdownMenu` surface, at least as wide as the trigger.
 * Square corners by design (first release): no `rounded-*` on the list.
 */
export const selectContentVariants = cva(
  "ltx-dropdown-menu-content flex max-h-[min(20rem,var(--radix-popover-content-available-height))] w-auto max-w-[min(28rem,calc(100vw-1rem))] min-w-[var(--radix-popover-trigger-width)] flex-col overflow-y-auto rounded-none border-gray-700 bg-gray-950 py-1 text-gray-100 shadow-2xl ring-1 ring-white/5",
);

/** An option's label: long labels wrap instead of being cut off. */
export const selectOptionLabelVariants = cva("min-w-0 flex-1 break-words");
