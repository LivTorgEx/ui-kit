import { cva } from "class-variance-authority";

export const copyButtonVariants = cva(
  "inline-flex min-w-0 max-w-full cursor-pointer items-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white",
  {
    variants: {
      size: {
        xs: "text-xs",
        sm: "text-sm",
      },
      withValue: {
        true: "gap-1.5 px-1.5 py-0.5 font-mono",
        false: "shrink-0 justify-center p-0",
      },
    },
    compoundVariants: [
      { withValue: false, size: "xs", className: "h-7 w-7" },
      { withValue: false, size: "sm", className: "h-9 w-9" },
    ],
    defaultVariants: {
      size: "xs",
      withValue: false,
    },
  },
);

export const copyButtonIconVariants = cva("shrink-0", {
  variants: {
    size: {
      xs: "h-3.5 w-3.5",
      sm: "h-4 w-4",
    },
    status: {
      idle: "",
      copied: "text-emerald-600 dark:text-emerald-400",
      failed: "text-rose-600 dark:text-rose-300",
    },
  },
  defaultVariants: {
    size: "xs",
    status: "idle",
  },
});

export const copyButtonValueVariants = cva("min-w-0", {
  variants: {
    truncate: {
      none: "break-all",
      end: "truncate",
      middle: "whitespace-nowrap",
    },
  },
  defaultVariants: {
    truncate: "none",
  },
});
