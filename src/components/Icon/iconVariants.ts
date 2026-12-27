import { cva } from "class-variance-authority";

/** A glyph at one of the kit's icon sizes, in one of its text tones. */
export const iconVariants = cva("inline-block shrink-0", {
  variants: {
    // sm (16px) is the toolbar and menu size; 2xs (12px) and xs (14px) are the dense chart sizes,
    // such as a fly-out chevron or a menu caret.
    size: {
      "2xs": "h-3 w-3",
      xs: "h-3.5 w-3.5",
      sm: "h-4 w-4",
      md: "h-5 w-5",
      lg: "h-6 w-6",
    },
    tone: {
      // The parent's text color: an icon in a `Button` follows its hover, pressed and disabled
      // colors.
      current: "",
      default: "text-gray-700 dark:text-gray-200",
      dark: "text-gray-950 dark:text-gray-950",
      muted: "text-gray-500 dark:text-gray-400",
      subtle: "text-gray-400 dark:text-gray-600",
      inverse: "text-white",
      positive: "text-emerald-600 dark:text-emerald-400",
      // Errors, failed states and danger (rose).
      negative: "text-rose-600 dark:text-rose-400",
      // Trading losses, negative PnL, negative numbers and the short / sell direction (red, the `Badge` `loss` shades).
      loss: "text-red-700 dark:text-red-400",
      warning: "text-amber-600 dark:text-amber-400",
    },
  },
  defaultVariants: {
    size: "md",
    tone: "default",
  },
});
