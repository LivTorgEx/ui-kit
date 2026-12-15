import { cva } from "class-variance-authority";

export const dateRangePopoverVariants = cva("w-80");

export const dateRangeCheckVariants = cva("h-4 w-4 shrink-0 text-emerald-300", {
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

export const dateRangeCustomFormVariants = cva("m-0 p-3", {
  variants: {
    separated: {
      true: "border-t border-gray-800",
      false: "",
    },
  },
  defaultVariants: {
    separated: false,
  },
});
