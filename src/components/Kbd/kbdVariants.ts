import { cva } from "class-variance-authority";

/** Key cap with the neutral badge tokens. */
export const kbdVariants = cva(
  "inline-flex h-5 min-w-5 items-center justify-center rounded border border-gray-300 bg-gray-100 px-1 font-sans text-[11px] font-medium leading-none text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
);
