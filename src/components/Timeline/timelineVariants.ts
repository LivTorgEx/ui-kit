import { cva } from "class-variance-authority";

export const timelineVariants = cva("m-0 flex min-w-0 flex-col p-0");

export const timelineItemVariants = cva("group/timeline-item relative flex gap-3 pb-5 last:pb-0");

/** Line from one marker to the next; the last item has none. */
export const timelineConnectorVariants = cva(
  "absolute bottom-1 left-3 top-7 w-px -translate-x-1/2 bg-gray-200 group-last/timeline-item:hidden dark:bg-gray-800",
);

export const timelineMarkerVariants = cva(
  "relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
  {
    variants: {
      withIcon: {
        true: "border border-gray-300 bg-white text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 [&>svg]:h-3.5 [&>svg]:w-3.5",
        false: "",
      },
    },
    defaultVariants: {
      withIcon: false,
    },
  },
);

export const timelineDotVariants = cva("h-2 w-2 rounded-full bg-gray-400 dark:bg-gray-500");

/** Time and actions at the end of the title row; it stays end-aligned when the row wraps. */
export const timelineEndVariants = cva("ml-auto flex shrink-0 items-center gap-2");

export const timelineActionsVariants = cva("flex shrink-0 items-center gap-1");
