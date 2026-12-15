import { cva } from "class-variance-authority";

/** Focus target after a run (`ref`); keyboard focus shows the kit focus ring. */
export const resultListVariants = cva(
  "flex min-w-0 flex-col gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60",
);

export const resultListHeaderVariants = cva("flex flex-wrap items-center justify-between gap-2");

export const resultListSummaryVariants = cva("flex flex-wrap items-center gap-2");

export const resultListItemsVariants = cva(
  "m-0 flex min-w-0 flex-col divide-y divide-gray-200 p-0 dark:divide-gray-800",
);

export const resultListItemVariants = cva("flex min-w-0 items-start gap-3 py-2");

export const resultListLabelVariants = cva(
  "min-w-0 text-sm font-medium text-gray-900 dark:text-gray-100",
);

export const resultListMessageVariants = cva(
  "mt-0.5 min-w-0 text-xs text-gray-500 dark:text-gray-400",
);
