import { cva } from "class-variance-authority";

export const filterChipListVariants = cva(
  "flex min-w-0 flex-wrap items-center gap-2 focus-visible:outline-none",
);

export const filterChipItemsVariants = cva("flex min-w-0 flex-wrap items-center gap-2");

export const filterChipVariants = cva(
  "inline-flex h-7 max-w-full min-w-0 items-center gap-1 rounded-full border border-gray-300 bg-gray-100 pl-2.5 pr-0.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300",
);

export const filterChipRemoveVariants = cva(
  "inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
);
