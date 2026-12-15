import { cva } from "class-variance-authority";

export const codeBlockPreVariants = cva(
  "m-0 overflow-x-auto p-3 font-mono text-xs leading-5 text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60 dark:text-gray-200",
  {
    variants: {
      wrap: {
        true: "whitespace-pre-wrap [overflow-wrap:anywhere]",
        false: "whitespace-pre",
      },
    },
    defaultVariants: {
      wrap: false,
    },
  },
);
