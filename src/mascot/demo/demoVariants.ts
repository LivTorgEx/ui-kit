import { cva } from "class-variance-authority";

/** The box a demo target registers with the mascot. */
export const mascotTargetVariants = cva("", {
  variants: {
    layout: {
      block: "block",
      inline: "inline-block",
    },
  },
  defaultVariants: { layout: "block" },
});
