import { cva } from "class-variance-authority";

/** The kit's busy style, the same dimming as `Table busy`. */
export const busyRegionVariants = cva("", {
  variants: {
    busy: {
      true: "opacity-60",
      false: "",
    },
  },
  defaultVariants: {
    busy: false,
  },
});
