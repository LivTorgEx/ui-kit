import { cva } from "class-variance-authority";

const labelTones = {
  highlight: "text-teal-600 dark:text-teal-300",
  neutral: "text-gray-500",
  profit: "text-emerald-600 dark:text-emerald-400",
  loss: "text-red-500",
};

export const statTileVariants = cva("p-3", {
  variants: {
    variant: {
      highlight: "border border-teal-400/30 bg-teal-400/5",
      neutral: "border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/60",
      profit: "border border-emerald-400/30 bg-emerald-400/5",
      loss: "border border-red-400/30 bg-red-400/5",
    },
    /** A link or button tile: full-width block with the kit hover border and focus ring. */
    interactive: {
      true: "block w-full cursor-pointer text-left transition-colors hover:border-teal-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:hover:border-emerald-400/60",
      false: "",
    },
  },
  defaultVariants: {
    variant: "neutral",
    interactive: false,
  },
});

export const statTileLabelVariants = cva("min-w-0 text-xs uppercase tracking-widest", {
  variants: {
    variant: labelTones,
  },
  defaultVariants: {
    variant: "neutral",
  },
});

export const statTileIconVariants = cva("flex shrink-0 [&>svg]:h-4 [&>svg]:w-4", {
  variants: {
    variant: labelTones,
  },
  defaultVariants: {
    variant: "neutral",
  },
});

export const statTileValueVariants = cva("text-2xl font-semibold", {
  variants: {
    variant: {
      highlight: "text-gray-900 dark:text-white",
      neutral: "text-gray-900 dark:text-white",
      profit: "text-emerald-500",
      loss: "text-red-400",
    },
  },
  defaultVariants: {
    variant: "neutral",
  },
});

/** Deprecated `delta` text: colored by its "+" prefix. */
export const statTileDeltaVariants = cva("text-xs font-semibold", {
  variants: {
    sign: {
      positive: "text-emerald-500",
      negative: "text-red-400",
    },
  },
  defaultVariants: {
    sign: "negative",
  },
});

export const statTileTrendVariants = cva(
  "inline-flex items-center gap-0.5 font-semibold [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0",
  {
    variants: {
      sentiment: {
        positive: "text-emerald-500",
        negative: "text-red-400",
        neutral: "text-gray-500 dark:text-gray-400",
      },
    },
    defaultVariants: {
      sentiment: "neutral",
    },
  },
);
