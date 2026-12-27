import { cva } from "class-variance-authority";

export const sliderRootVariants = cva("w-full", {
  variants: {
    size: {
      sm: "[--slider-thumb:0.75rem]",
      md: "[--slider-thumb:1rem]",
    },
    disabled: {
      true: "opacity-50",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    disabled: false,
  },
});

export const sliderTrackVariants = cva(
  "pointer-events-none absolute top-1/2 right-[calc(var(--slider-thumb)/2)] left-[calc(var(--slider-thumb)/2)] -translate-y-1/2 rounded-full bg-gray-200 dark:bg-gray-800",
  {
    variants: {
      size: {
        sm: "h-1",
        md: "h-1.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/** The filled part of the track: from the start to the thumb, or between the two thumbs. */
export const sliderFillVariants = cva("absolute inset-y-0 rounded-full", {
  variants: {
    direction: {
      neutral: "bg-gray-700 dark:bg-gray-100",
      long: "bg-[var(--trading-long-color)]",
      short: "bg-[var(--trading-short-color)]",
    },
  },
  defaultVariants: {
    direction: "neutral",
  },
});

export const sliderTickVariants = cva(
  "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border",
  {
    variants: {
      passed: {
        true: "",
        false: "border-gray-400 bg-white dark:border-gray-600 dark:bg-gray-950",
      },
      direction: {
        neutral: "",
        long: "",
        short: "",
      },
    },
    compoundVariants: [
      {
        passed: true,
        direction: "neutral",
        className: "border-gray-700 bg-gray-700 dark:border-gray-100 dark:bg-gray-100",
      },
      {
        passed: true,
        direction: "long",
        className: "border-[var(--trading-long-color)] bg-[var(--trading-long-color)]",
      },
      {
        passed: true,
        direction: "short",
        className: "border-[var(--trading-short-color)] bg-[var(--trading-short-color)]",
      },
    ],
    defaultVariants: {
      passed: false,
      direction: "neutral",
    },
  },
);

/**
 * The native range input. A single slider has one input in the flow. A range slider stacks two
 * inputs: the first in the flow, the second over it (`overlay`); both let only their thumb take
 * the pointer (`thumbOnly`), and `raised` puts the thumb that has more room to move on top where
 * the two thumbs meet.
 */
export const sliderInputVariants = cva(
  [
    "m-0 block h-[var(--slider-thumb)] w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed",
    "[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-moz-range-track]:bg-transparent",
    "[&::-webkit-slider-thumb]:size-[var(--slider-thumb)] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:transition-transform dark:[&::-webkit-slider-thumb]:bg-gray-950",
    "[&::-moz-range-thumb]:size-[var(--slider-thumb)] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow dark:[&::-moz-range-thumb]:bg-gray-950",
    "enabled:active:[&::-webkit-slider-thumb]:scale-110",
    "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-emerald-400/40",
    "focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-emerald-400/40",
  ],
  {
    variants: {
      direction: {
        neutral:
          "[&::-webkit-slider-thumb]:border-gray-700 dark:[&::-webkit-slider-thumb]:border-gray-100 [&::-moz-range-thumb]:border-gray-700 dark:[&::-moz-range-thumb]:border-gray-100",
        long: "[&::-webkit-slider-thumb]:border-[var(--trading-long-color)] [&::-moz-range-thumb]:border-[var(--trading-long-color)]",
        short:
          "[&::-webkit-slider-thumb]:border-[var(--trading-short-color)] [&::-moz-range-thumb]:border-[var(--trading-short-color)]",
      },
      position: {
        flow: "relative",
        overlay: "absolute inset-x-0 top-0",
      },
      thumbOnly: {
        true: "pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto",
        false: "",
      },
      raised: {
        true: "z-10",
        false: "",
      },
    },
    defaultVariants: {
      direction: "neutral",
      position: "flow",
      thumbOnly: false,
      raised: false,
    },
  },
);

export const sliderMarkLabelVariants = cva("absolute top-0 whitespace-nowrap", {
  variants: {
    align: {
      start: "",
      center: "-translate-x-1/2",
      end: "",
    },
  },
  defaultVariants: {
    align: "center",
  },
});
