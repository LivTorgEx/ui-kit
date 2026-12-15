import { cva } from "class-variance-authority";

export const collapsibleSectionVariants = cva("min-w-0", {
  variants: {
    variant: {
      panel: "border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-900",
      flush: "",
    },
  },
  defaultVariants: {
    variant: "panel",
  },
});

export const collapsibleSectionHeaderVariants = cva("flex min-w-0 items-start gap-3", {
  variants: {
    variant: {
      panel: "px-4 py-3",
      flush: "py-2",
    },
  },
  defaultVariants: {
    variant: "panel",
  },
});

export const collapsibleSectionTriggerVariants = cva(
  "flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60",
);

export const collapsibleSectionChevronVariants = cva(
  "h-4 w-4 shrink-0 text-gray-500 transition-transform motion-reduce:transition-none dark:text-gray-400",
  {
    variants: {
      open: {
        true: "rotate-90",
        false: "",
      },
    },
    defaultVariants: {
      open: false,
    },
  },
);

export const collapsibleSectionBodyVariants = cva("min-w-0", {
  variants: {
    variant: {
      panel: "border-t border-gray-200 p-4 dark:border-gray-800",
      flush: "pb-2 pt-1",
    },
  },
  defaultVariants: {
    variant: "panel",
  },
});
