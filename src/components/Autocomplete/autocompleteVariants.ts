import { cva } from "class-variance-authority";

/** Status line of the async mode, between the search field and the options. */
export const autocompleteStatusVariants = cva("text-center text-xs empty:p-0", {
  variants: {
    tone: {
      muted: "text-gray-500",
      error: "text-red-500",
    },
    /** Without options the message takes the empty-list space, as `CommandEmpty` does. */
    alone: {
      true: "py-6",
      false: "px-3 py-1.5",
    },
  },
  defaultVariants: {
    tone: "muted",
    alone: true,
  },
});
