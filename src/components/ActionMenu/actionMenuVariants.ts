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
