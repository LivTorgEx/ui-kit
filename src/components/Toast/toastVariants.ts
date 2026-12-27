import { cva } from "class-variance-authority";

/** Square corners by design (first release): no `rounded-*` on toasts. */
export const toastVariants = cva(
  "pointer-events-auto flex w-full items-start gap-3 border border-l-2 border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-900",
  {
    variants: {
      tone: {
        info: "border-l-sky-500 dark:border-l-sky-400",
        success: "border-l-emerald-500 dark:border-l-emerald-400",
        warning: "border-l-amber-500 dark:border-l-amber-400",
        error: "border-l-rose-500 dark:border-l-rose-400",
      },
    },
    defaultVariants: {
      tone: "info",
    },
  },
);

export const toastIconVariants = cva("mt-0.5 h-4 w-4 shrink-0", {
  variants: {
    tone: {
      info: "text-sky-600 dark:text-sky-400",
      success: "text-emerald-600 dark:text-emerald-400",
      warning: "text-amber-600 dark:text-amber-400",
      error: "text-rose-600 dark:text-rose-400",
    },
  },
  defaultVariants: {
    tone: "info",
  },
});
