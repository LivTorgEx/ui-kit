import { cva, type VariantProps } from "class-variance-authority";

export const tableContainerVariants = cva("", {
  variants: {
    density: {
      default: "",
      dense: "",
      compact: "border-y border-gray-300 dark:border-gray-700",
      tight: "",
    },
    stickyHeaders: {
      false: "overflow-x-auto",
      true: "overflow-visible",
    },
  },
  defaultVariants: {
    density: "default",
    stickyHeaders: false,
  },
});

export const tableVariants = cva("w-full", {
  variants: {
    density: {
      default: "text-left text-sm",
      dense: "text-left text-sm",
      compact: "border-collapse text-left text-xs",
      // No minimum width: `tight` is for narrow panels.
      tight: "text-left text-xs tabular-nums",
    },
    // `fit` drops the density's minimum width, so the table fits a narrow panel.
    fit: {
      false: "",
      true: "",
    },
    layout: {
      auto: "table-auto",
      fixed: "table-fixed",
    },
    busy: {
      false: "",
      true: "[&>tbody]:opacity-60",
    },
  },
  compoundVariants: [
    { density: ["default", "dense"], fit: false, className: "min-w-[760px]" },
    { density: "compact", fit: false, className: "min-w-[680px]" },
  ],
  defaultVariants: {
    density: "default",
    fit: false,
    layout: "auto",
    busy: false,
  },
});

export const tableHeadVariants = cva("", {
  variants: {
    density: {
      default: "[&_th]:border-b [&_th]:border-gray-200 dark:[&_th]:border-gray-700",
      dense: "[&_th]:border-b [&_th]:border-gray-200 dark:[&_th]:border-gray-700",
      compact: "[&_th]:border-b [&_th]:border-gray-300 dark:[&_th]:border-gray-700",
      tight: "",
    },
  },
  defaultVariants: {
    density: "default",
  },
});

export const tableBodyVariants = cva("", {
  variants: {
    density: {
      default: "divide-y divide-gray-800/70",
      dense: "divide-y divide-gray-800/70",
      compact: "divide-y divide-gray-300 text-gray-800 dark:divide-gray-700 dark:text-gray-200",
      tight: "text-gray-800 dark:text-gray-200",
    },
  },
  defaultVariants: {
    density: "default",
  },
});

export const tableRowVariants = cva("", {
  variants: {
    density: {
      default: "",
      dense: "",
      compact: "text-gray-800 dark:text-gray-200",
      tight: "",
    },
    interactive: {
      false: "",
      true: "transition-colors hover:bg-gray-900/70",
    },
    selected: {
      false: "",
      true: "bg-emerald-50 dark:bg-emerald-400/10",
    },
    linked: {
      false: "",
      true: "cursor-pointer",
    },
    // Depth fill: a translucent band from the right edge behind the cells, in the `ProgressBar`
    // segment shades; the row's `background-size` sets its width.
    fill: {
      none: "",
      positive: "bg-linear-to-l from-emerald-500/20 to-emerald-500/20 bg-right bg-no-repeat",
      loss: "bg-linear-to-l from-red-500/20 to-red-500/20 bg-right bg-no-repeat",
    },
  },
  compoundVariants: [
    {
      interactive: true,
      selected: true,
      className: "hover:bg-emerald-100 dark:hover:bg-emerald-400/15",
    },
    // `tight` rows sit on panel surfaces: a hover shade that shows on them, and subtler bands.
    {
      density: "tight",
      interactive: true,
      className: "hover:bg-gray-100 dark:hover:bg-gray-800/70",
    },
    {
      density: "tight",
      fill: "positive",
      className: "from-emerald-500/12 to-emerald-500/12",
    },
    {
      density: "tight",
      fill: "loss",
      className: "from-red-500/12 to-red-500/12",
    },
  ],
  defaultVariants: {
    density: "default",
    interactive: false,
    selected: false,
    linked: false,
    fill: "none",
  },
});

export const tableSortButtonVariants = cva(
  "group inline-flex max-w-full cursor-pointer select-none items-center gap-1 rounded-sm [text-transform:inherit] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60",
  {
    variants: {
      align: {
        left: "",
        center: "",
        right: "flex-row-reverse",
      },
      active: {
        true: "text-gray-900 dark:text-gray-100",
        false: "hover:text-gray-900 dark:hover:text-gray-200",
      },
    },
    defaultVariants: {
      align: "left",
      active: false,
    },
  },
);

export const tableSortIconVariants = cva("h-3.5 w-3.5 shrink-0 transition-opacity", {
  variants: {
    active: {
      true: "text-emerald-600 dark:text-emerald-400",
      false: "text-gray-400 opacity-60 group-hover:opacity-100 dark:text-gray-500",
    },
  },
  defaultVariants: {
    active: false,
  },
});

export const tableSkeletonVariants = cva("w-full", {
  variants: {
    density: {
      default: "h-4",
      dense: "h-3",
      compact: "h-3",
      tight: "h-3",
    },
  },
  defaultVariants: {
    density: "default",
  },
});

const tableCellBaseVariants = {
  align: {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  },
  edge: {
    none: "px-3",
    start: "pl-5 pr-3",
    end: "pl-3 pr-5",
    flush: "px-0",
    "flush-end": "pl-3 pr-0",
  },
};

const compactEdgeVariants = [
  { density: "compact" as const, edge: "none" as const, class: "px-0 pr-3" },
  { density: "compact" as const, edge: "start" as const, class: "pl-0 pr-3" },
  { density: "compact" as const, edge: "end" as const, class: "pl-3 pr-0" },
  { density: "compact" as const, edge: "flush" as const, class: "px-0" },
];

const tightEdgeVariants = [
  { density: "tight" as const, edge: "none" as const, class: "px-2" },
  { density: "tight" as const, edge: "start" as const, class: "pl-3 pr-2" },
  { density: "tight" as const, edge: "end" as const, class: "pl-2 pr-3" },
  { density: "tight" as const, edge: "flush" as const, class: "px-0" },
  { density: "tight" as const, edge: "flush-end" as const, class: "pl-2 pr-0" },
];

export const tableHeaderCellVariants = cva("", {
  variants: {
    density: {
      default: "py-3 text-xs font-medium uppercase tracking-[0.1em] text-gray-600",
      dense: "py-2 text-xs font-medium uppercase tracking-[0.1em] text-gray-600",
      compact:
        "py-3 text-xs font-normal normal-case tracking-normal text-gray-500 dark:text-gray-400",
      tight:
        "py-1 text-xs font-normal normal-case tracking-normal text-gray-500 dark:text-gray-400",
    },
    stickyHeaders: {
      false: "",
      true: "sticky top-0 z-10 whitespace-nowrap bg-white py-1 normal-case dark:bg-gray-950",
    },
    ...tableCellBaseVariants,
  },
  compoundVariants: [
    ...compactEdgeVariants,
    ...tightEdgeVariants,
    // `tight` tables sit on panel surfaces: a sticky header takes the panel's shade, so the rows
    // scroll under a header that matches the panel.
    { density: "tight", stickyHeaders: true, class: "dark:bg-gray-900" },
  ],
  defaultVariants: {
    density: "default",
    align: "left",
    edge: "none",
  },
});

export const tableCellVariants = cva("", {
  variants: {
    density: {
      default: "py-3",
      dense: "py-1.5",
      compact: "py-4",
      // A 16px line in a 20px row.
      tight: "py-0.5",
    },
    ...tableCellBaseVariants,
    numeric: {
      false: "",
      true: "font-mono",
    },
    nowrap: {
      false: "",
      true: "whitespace-nowrap",
    },
  },
  compoundVariants: [...compactEdgeVariants, ...tightEdgeVariants],
  defaultVariants: {
    density: "default",
    align: "left",
    edge: "none",
    numeric: false,
    nowrap: false,
  },
});

export type TableDensity = NonNullable<VariantProps<typeof tableVariants>["density"]>;
export type TableLayout = NonNullable<VariantProps<typeof tableVariants>["layout"]>;
export type TableAlign = NonNullable<VariantProps<typeof tableHeaderCellVariants>["align"]>;
export type TableEdge = NonNullable<VariantProps<typeof tableHeaderCellVariants>["edge"]>;
export type TableRowFillTone = Exclude<
  NonNullable<VariantProps<typeof tableRowVariants>["fill"]>,
  "none"
>;
