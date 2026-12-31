import { cva } from "class-variance-authority";

/** The main block: the status row, then the app's actions (such as a tour's Back and Next). */
export const mascotStatusMainVariants = cva("flex min-w-0 flex-col");

/** The status row: icon, label, step count and Stop, at least 32px high. */
export const mascotStatusRowVariants = cva(
  "flex min-h-8 min-w-0 items-center gap-2 py-1 pl-3 pr-1",
);

/** The icon by state: a spinner while working or running an action, amber while it waits. */
export const mascotStatusIconVariants = cva(
  "flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5",
  {
    variants: {
      state: {
        working: "",
        executing: "",
        waiting: "text-amber-600 dark:text-amber-400",
        reconnecting: "text-gray-500 dark:text-gray-400",
      },
    },
    defaultVariants: { state: "working" },
  },
);

/** The label takes the room left; a long hint wraps. */
export const mascotStatusLabelVariants = cva(
  "min-w-0 flex-1 break-words text-xs text-gray-900 dark:text-gray-100",
);

export const mascotStatusStepVariants = cva(
  "shrink-0 text-xs tabular-nums text-gray-500 dark:text-gray-400",
);

export const mascotStatusActionsVariants = cva(
  "flex min-w-0 flex-wrap items-center justify-end gap-1 px-1 pb-1",
);

/** The last tool lines under the main block, behind a hairline. */
export const mascotStatusLinesVariants = cva(
  "flex min-w-0 flex-col gap-1 border-t border-gray-200 px-3 py-1.5 dark:border-gray-700",
);
