import { cva, type VariantProps } from "class-variance-authority";

export const tableContainerVariants = cva("", {
  variants: {
    density: {
      default: "",
      compact: "border-y border-gray-300 dark:border-gray-700",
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
      default: "min-w-[760px] text-left text-sm",
      compact: "min-w-[680px] border-collapse text-left text-xs",
    },
    layout: {
      auto: "table-auto",
      fixed: "table-fixed",
    },
  },
  defaultVariants: {
    density: "default",
    layout: "auto",
  },
});

export const tableHeadVariants = cva("", {
  variants: {
    density: {
      default: "[&_th]:border-b [&_th]:border-gray-200 dark:[&_th]:border-gray-700",
      compact: "[&_th]:border-b [&_th]:border-gray-300 dark:[&_th]:border-gray-700",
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
      compact: "divide-y divide-gray-300 text-gray-800 dark:divide-gray-700 dark:text-gray-200",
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
      compact: "text-gray-800 dark:text-gray-200",
    },
    interactive: {
      false: "",
      true: "transition-colors hover:bg-gray-900/70",
    },
  },
  defaultVariants: {
    density: "default",
    interactive: false,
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

export const tableHeaderCellVariants = cva("", {
  variants: {
    density: {
      default: "py-3 text-xs font-medium uppercase tracking-[0.1em] text-gray-600",
      compact:
        "py-3 text-xs font-normal normal-case tracking-normal text-gray-500 dark:text-gray-400",
    },
    stickyHeaders: {
      false: "",
      true: "sticky top-0 z-10 whitespace-nowrap bg-white py-1 normal-case dark:bg-gray-950",
    },
    ...tableCellBaseVariants,
  },
  compoundVariants: compactEdgeVariants,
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
      compact: "py-4",
    },
    ...tableCellBaseVariants,
    numeric: {
      false: "",
      true: "font-mono",
    },
  },
  compoundVariants: compactEdgeVariants,
  defaultVariants: {
    density: "default",
    align: "left",
    edge: "none",
    numeric: false,
  },
});

export type TableDensity = NonNullable<VariantProps<typeof tableVariants>["density"]>;
export type TableLayout = NonNullable<VariantProps<typeof tableVariants>["layout"]>;
export type TableAlign = NonNullable<VariantProps<typeof tableHeaderCellVariants>["align"]>;
export type TableEdge = NonNullable<VariantProps<typeof tableHeaderCellVariants>["edge"]>;
