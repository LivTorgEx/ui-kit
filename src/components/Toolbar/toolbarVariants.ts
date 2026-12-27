import { cva, type VariantProps } from "class-variance-authority";

/**
 * The toolbar surface.
 * - `inline`: a strip in the page layout with a hairline on one side, set by `edge`: `end`
 *   (default) is below a horizontal toolbar and right of a vertical one, such as a chart header or
 *   a left tool column; `start` is above a horizontal toolbar and left of a vertical one, such as
 *   a bottom toolbar or a right icon strip.
 * - `floating`: a raised bar over content such as a chart canvas (replay or selection bars);
 *   place it with layout classes. A `ToolbarDragHandle` lets the user move it.
 *
 * `density` sets the gaps and padding; the buttons keep their own `size` (`sm` or `xs` in
 * toolbars). The items never shrink: every button of a bar keeps its height and width, and a bar
 * too small for its items overflows. `wrap` lets the items flow onto more rows (or columns) when
 * they do not fit. `scroll` makes the bar a frame around its scroll buttons and the viewport
 * (`toolbarViewportVariants`) that scrolls the items (`toolbarContentVariants`, which take the
 * gaps and padding).
 * Square corners by design (first release): no `rounded-*` on the bar, floating included.
 */
export const toolbarVariants = cva("flex", {
  variants: {
    orientation: {
      horizontal: "min-w-0 flex-row",
      vertical: "shrink-0 flex-col",
    },
    appearance: {
      inline: "border-gray-200 dark:border-gray-800",
      floating:
        "border border-gray-200 bg-white text-gray-900 shadow-lg dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100",
    },
    // The side of an inline toolbar's hairline (see above); a floating toolbar has a full border.
    edge: {
      start: "",
      end: "",
    },
    // The gaps and padding of the items (see the compound variants).
    density: {
      default: "",
      compact: "",
    },
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },
    scroll: {
      true: "",
      false: "items-center [&>*]:shrink-0",
    },
  },
  compoundVariants: [
    { appearance: "inline", orientation: "horizontal", edge: "end", className: "border-b" },
    { appearance: "inline", orientation: "horizontal", edge: "start", className: "border-t" },
    { appearance: "inline", orientation: "vertical", edge: "end", className: "border-r" },
    { appearance: "inline", orientation: "vertical", edge: "start", className: "border-l" },
    { scroll: false, density: "default", className: "gap-1" },
    { scroll: false, density: "compact", className: "gap-0.5" },
    { scroll: false, orientation: "horizontal", density: "default", className: "px-2 py-1.5" },
    { scroll: false, orientation: "horizontal", density: "compact", className: "px-1 py-1" },
    { scroll: false, orientation: "vertical", density: "default", className: "px-1 py-2" },
    { scroll: false, orientation: "vertical", density: "compact", className: "py-1" },
    // A scrolling column may be shorter than its items.
    { scroll: true, orientation: "vertical", className: "min-h-0" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    appearance: "inline",
    edge: "end",
    density: "default",
    wrap: false,
    scroll: false,
  },
});

/**
 * The scrolled part of a `scroll` toolbar: it takes the room the scroll buttons leave and
 * scrolls along the orientation without a visible scrollbar (the buttons, the wheel, touch and
 * keyboard focus scroll it). The scrollbar rules are `!important` because an app may style every
 * element's scrollbar outside the utilities layer.
 */
export const toolbarViewportVariants = cva(
  "flex min-h-0 min-w-0 flex-1 [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden",
  {
    variants: {
      orientation: {
        horizontal: "flex-row overflow-x-auto overflow-y-hidden",
        vertical: "flex-col overflow-y-auto overflow-x-hidden",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

/**
 * The items of a `scroll` toolbar: one line that keeps its length, with the bar's gaps and padding.
 * A horizontal line is at least as wide as the viewport, so a `flex-1` spacer among the items
 * still pushes the items after it to the bar's end while they fit, as in a toolbar without
 * `scroll`.
 */
export const toolbarContentVariants = cva("flex shrink-0 flex-nowrap items-center [&>*]:shrink-0", {
  variants: {
    orientation: {
      horizontal: "min-w-full flex-row",
      vertical: "flex-col",
    },
    density: {
      default: "gap-1",
      compact: "gap-0.5",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", density: "default", className: "px-2 py-1.5" },
    { orientation: "horizontal", density: "compact", className: "px-1 py-1" },
    { orientation: "vertical", density: "default", className: "px-1 py-2" },
    { orientation: "vertical", density: "compact", className: "py-1" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    density: "default",
  },
});

/**
 * A scroll button at an end of a `scroll` toolbar (`ToolbarScrollButton`): a strip across the
 * bar with a chevron. `available: false` (nothing hidden on its side) keeps its room, so the items
 * do not move when it shows again, but hides it.
 */
export const toolbarScrollButtonVariants = cva(
  "flex shrink-0 items-center justify-center self-stretch text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
  {
    variants: {
      orientation: {
        horizontal: "w-4",
        vertical: "h-4",
      },
      available: {
        true: "cursor-pointer",
        false: "invisible",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
      available: true,
    },
  },
);

export type ToolbarOrientation = NonNullable<VariantProps<typeof toolbarVariants>["orientation"]>;
export type ToolbarAppearance = NonNullable<VariantProps<typeof toolbarVariants>["appearance"]>;
export type ToolbarEdge = NonNullable<VariantProps<typeof toolbarVariants>["edge"]>;
export type ToolbarDensity = NonNullable<VariantProps<typeof toolbarVariants>["density"]>;

/** Items of one group, laid out in the toolbar's direction; like the toolbar's, they never shrink. */
export const toolbarGroupVariants = cva("flex items-center [&>*]:shrink-0", {
  variants: {
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col",
    },
    density: {
      default: "gap-1",
      compact: "gap-0.5",
    },
    wrap: {
      true: "flex-wrap",
      false: "flex-nowrap",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
    density: "default",
    wrap: false,
  },
});

/** A hairline across the toolbar: vertical in a horizontal toolbar, horizontal in a vertical one. */
export const toolbarSeparatorVariants = cva("shrink-0 self-stretch bg-gray-200 dark:bg-gray-700", {
  variants: {
    // The orientation of the toolbar, not of the line.
    orientation: {
      horizontal: "mx-0.5 my-1 w-px",
      vertical: "mx-1 my-0.5 h-px",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

/**
 * The grip of a draggable floating toolbar (`ToolbarDragHandle`): a strip across the toolbar at
 * its start, with the grab cursor (the grabbing one while dragged). Touch drags move the bar
 * instead of scrolling the page.
 */
export const toolbarDragHandleVariants = cva(
  "flex shrink-0 touch-none select-none items-center justify-center self-stretch text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white",
  {
    variants: {
      orientation: {
        horizontal: "w-4",
        vertical: "h-4",
      },
      dragging: {
        true: "cursor-grabbing text-gray-900 dark:text-white",
        false: "cursor-grab",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
      dragging: false,
    },
  },
);
