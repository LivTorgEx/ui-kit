import { cva } from "class-variance-authority";

/** The static drone picture: `rail` in the desktop menu footer, `phone` in the phone slot. */
export const tradingDroneIconVariants = cva("pointer-events-none block shrink-0", {
  variants: {
    size: {
      rail: "size-10",
      phone: "size-8",
    },
  },
  defaultVariants: { size: "rail" },
});

/** One part of the picture: the dark glass, the equator ring and pods, the emerald face. */
export const tradingDroneIconPartVariants = cva("", {
  variants: {
    part: {
      shell: "fill-gray-950 stroke-gray-600 dark:stroke-gray-500",
      ring: "fill-none stroke-gray-500 dark:stroke-gray-400",
      pod: "fill-gray-800 stroke-gray-500 dark:fill-gray-900 dark:stroke-gray-400",
      eye: "fill-emerald-400",
      wick: "fill-none stroke-emerald-400",
      mouth: "fill-none stroke-emerald-400",
    },
  },
});
