import { cva } from "class-variance-authority";

export const colorPickerPopoverVariants = cva("w-auto p-3");

export const colorPickerGridVariants = cva("grid grid-cols-10 gap-1");

/** A palette swatch; its colour is the inline background. */
export const colorPickerSwatchVariants = cva(
  "size-5 cursor-pointer rounded-sm border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60",
  {
    variants: {
      selected: {
        true: "border-transparent ring-2 ring-emerald-400 ring-offset-1 ring-offset-white dark:ring-offset-gray-950",
        false: "border-black/10 dark:border-white/15",
      },
    },
    defaultVariants: {
      selected: false,
    },
  },
);

/** The current colour beside the hex field, and the colour of a swatch trigger. */
export const colorPickerPreviewVariants = cva(
  "block shrink-0 rounded-sm border border-black/10 dark:border-white/15",
  {
    variants: {
      size: {
        xs: "size-3.5",
        sm: "size-4",
        md: "size-5",
        field: "size-9",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/** The colour bar under the icon of a toolbar trigger. */
export const colorPickerBarVariants = cva("block h-1 w-4 rounded-full");
