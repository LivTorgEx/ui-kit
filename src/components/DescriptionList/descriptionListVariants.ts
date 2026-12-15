import { cva } from "class-variance-authority";

/**
 * The columns follow the width of the list itself (a container query on its wrapper), not the
 * viewport, so a list beside page actions or in a card never squeezes its columns. An inline
 * item needs room for its 10rem term and its description, so inline lists add columns later.
 */
export const descriptionListVariants = cva("m-0 grid grid-cols-1", {
  variants: {
    columns: {
      1: "",
      2: "",
      3: "",
      4: "",
    },
    layout: {
      stacked: "",
      inline: "",
    },
    density: {
      default: "gap-x-6 gap-y-4",
      compact: "gap-x-4 gap-y-2",
    },
  },
  compoundVariants: [
    { layout: "stacked", columns: [2, 3, 4], className: "@sm:grid-cols-2" },
    { layout: "stacked", columns: 3, className: "@2xl:grid-cols-3" },
    { layout: "stacked", columns: 4, className: "@3xl:grid-cols-4" },
    { layout: "inline", columns: [2, 3, 4], className: "@2xl:grid-cols-2" },
    { layout: "inline", columns: 3, className: "@5xl:grid-cols-3" },
    { layout: "inline", columns: 4, className: "@6xl:grid-cols-4" },
  ],
  defaultVariants: {
    columns: 1,
    layout: "stacked",
    density: "default",
  },
});

export const descriptionListGroupVariants = cva("min-w-0", {
  variants: {
    layout: {
      stacked: "flex flex-col gap-1",
      inline: "grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-baseline gap-x-3",
    },
    span: {
      1: "",
      2: "",
      full: "col-span-full",
    },
    columns: {
      1: "",
      2: "",
      3: "",
      4: "",
    },
  },
  compoundVariants: [
    { span: 2, layout: "stacked", columns: [2, 3, 4], className: "@sm:col-span-2" },
    { span: 2, layout: "inline", columns: [2, 3, 4], className: "@2xl:col-span-2" },
  ],
  defaultVariants: {
    layout: "stacked",
    span: 1,
    columns: 1,
  },
});

export const descriptionTermVariants = cva("min-w-0 font-medium text-gray-500 dark:text-gray-400", {
  variants: {
    density: {
      default: "text-xs",
      compact: "text-[11px]",
    },
  },
  defaultVariants: {
    density: "default",
  },
});

export const descriptionDetailsVariants = cva(
  "m-0 min-w-0 break-words text-gray-900 dark:text-gray-100",
  {
    variants: {
      density: {
        default: "text-sm",
        compact: "text-xs",
      },
    },
    defaultVariants: {
      density: "default",
    },
  },
);
