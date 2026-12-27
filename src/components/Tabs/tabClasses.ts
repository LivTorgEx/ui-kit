import { cva, type VariantProps } from "class-variance-authority";

/**
 * The tab list: a row that scrolls sideways when the tabs do not fit (and fills its container's
 * width with `fullWidth`), or, `vertical`, a column as wide as its widest tab that scrolls down.
 * A `scroll` row is a frame around the toolbar's scroll arrows and a viewport
 * (`toolbarViewportVariants`) that scrolls the tabs (`tabScrollContentVariants`, which takes the
 * gap).
 */
export const tabListVariants = cva("flex min-w-0", {
  variants: {
    orientation: {
      horizontal: "",
      vertical: "min-h-0 shrink-0 flex-col gap-1 overflow-y-auto",
    },
    fullWidth: {
      true: "",
      false: "",
    },
    scroll: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", scroll: false, className: "gap-1 overflow-x-auto" },
    { orientation: "horizontal", fullWidth: true, className: "w-full" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    fullWidth: true,
    scroll: false,
  },
});

/**
 * The tabs of a `scroll` row: one line that keeps its length. It is at least as wide as the
 * viewport, so while the tabs fit they share the row's width as they do without `scroll`.
 */
export const tabScrollContentVariants = cva("flex min-w-full shrink-0 flex-nowrap gap-1");

/**
 * One tab (on the kit ghost button): an emerald line under the selected tab of a row, or at the
 * left of the selected tab of a column. Tabs of a row share its width; tabs of a column take its
 * full width with left-aligned labels. An `iconOnly` tab of a row has no side padding, so it can
 * be as narrow as its icon (it still takes its share of a wider row, with the icon centred).
 */
export const tabVariants = cva("whitespace-nowrap bg-transparent", {
  variants: {
    orientation: {
      horizontal: "flex-1 border-b-2",
      vertical: "w-full shrink-0 justify-start border-l-2 text-left",
    },
    selected: {
      true: "border-emerald-400 text-white hover:bg-transparent hover:text-white",
      false: "border-transparent text-gray-400 hover:bg-gray-800 hover:text-white",
    },
    iconOnly: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [{ orientation: "horizontal", iconOnly: true, className: "px-0" }],
  defaultVariants: {
    orientation: "horizontal",
    selected: false,
    iconOnly: false,
  },
});

export type TabsOrientation = NonNullable<VariantProps<typeof tabListVariants>["orientation"]>;
