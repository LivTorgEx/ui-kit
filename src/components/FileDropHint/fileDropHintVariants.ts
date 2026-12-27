import { cva } from "class-variance-authority";

/**
 * The dashed bar; the icon lines up with the first line of a wrapped hint.
 * Square corners by design (first release): no `rounded-*` on the bar.
 */
export const fileDropHintVariants = cva(
  "flex min-w-0 items-start gap-2 border border-dashed border-gray-300 px-3 py-2 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400 [&>svg]:mt-px [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0",
);
