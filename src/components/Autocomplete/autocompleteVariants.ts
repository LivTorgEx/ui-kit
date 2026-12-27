import { cva } from "class-variance-authority";

/** Status line of the async mode, between the search field and the options. */
export const autocompleteStatusVariants = cva("text-center text-xs empty:p-0", {
  variants: {
    tone: {
      muted: "text-gray-500",
      error: "text-rose-400",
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

/** Layout of the trigger button; the inline size keeps the button's own layout. */
export const autocompleteTriggerVariants = cva("", {
  variants: {
    size: {
      inline: "",
      "3xs": "",
      "2xs": "",
      xs: "",
      sm: "",
      md: "",
      lg: "",
    },
  },
  compoundVariants: [
    {
      size: ["3xs", "2xs", "xs", "sm", "md", "lg"],
      className: "w-full justify-between gap-3 text-left",
    },
    {
      // An option hint adds a second line, so the height is a minimum.
      size: ["3xs", "2xs", "xs", "sm", "md", "lg"],
      className: "h-auto min-h-9",
    },
  ],
  defaultVariants: {
    size: "md",
  },
});
