import { cva } from "class-variance-authority";

/**
 * The panel surface: fixed to the viewport's top-left corner and placed with a transform, so a
 * move changes no layout. Square corners by design (first release); the neutral dialog shadow.
 * `moving` is on while it is moved or resized.
 */
export const floatingPanelVariants = cva(
  "fixed left-0 top-0 z-40 flex flex-col overflow-hidden border border-gray-200 bg-white text-gray-900 shadow-2xl outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100",
  {
    variants: {
      moving: {
        true: "select-none will-change-transform",
        false: "",
      },
    },
    defaultVariants: {
      moving: false,
    },
  },
);

/**
 * The 40px header and drag handle (`FloatingPanelHeader`): the grab cursor, and no touch
 * scrolling, so a finger drag moves the panel. The hairline below it goes while minimized.
 */
export const floatingPanelHeaderVariants = cva(
  "flex h-10 shrink-0 touch-none select-none items-center gap-1 bg-gray-50 pl-3 pr-1 dark:bg-gray-900",
  {
    variants: {
      minimized: {
        true: "",
        false: "border-b border-gray-200 dark:border-gray-800",
      },
      moving: {
        true: "cursor-grabbing",
        false: "cursor-grab",
      },
    },
    defaultVariants: {
      minimized: false,
      moving: false,
    },
  },
);

export const floatingPanelTitleVariants = cva("min-w-0 flex-1 truncate text-sm font-semibold");

/**
 * The content under the header, a flex column the content fills. While minimized it stays
 * mounted (scroll positions and drafts are kept) but is hidden and inert.
 */
export const floatingPanelBodyVariants = cva("flex min-h-0 flex-1 flex-col", {
  variants: {
    minimized: {
      true: "invisible",
      false: "",
    },
  },
  defaultVariants: {
    minimized: false,
  },
});

/**
 * A resize handle (`FloatingPanelResizeHandle`): a 6px strip along a side or a 12px square in a
 * bottom corner, inside the panel, with the resize cursor. It shows an emerald line on hover and
 * keyboard focus.
 */
export const floatingPanelResizeHandleVariants = cva(
  "absolute z-10 touch-none outline-none transition-colors hover:bg-emerald-400/40 focus-visible:bg-emerald-400/60",
  {
    variants: {
      edge: {
        left: "inset-y-0 left-0 w-1.5 cursor-ew-resize",
        right: "inset-y-0 right-0 w-1.5 cursor-ew-resize",
        top: "inset-x-0 top-0 h-1.5 cursor-ns-resize",
        bottom: "inset-x-0 bottom-0 h-1.5 cursor-ns-resize",
        "bottom-left": "bottom-0 left-0 h-3 w-3 cursor-nesw-resize",
        "bottom-right": "bottom-0 right-0 h-3 w-3 cursor-nwse-resize",
      },
      active: {
        true: "bg-emerald-400/60",
        false: "",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

/** Where the panel docks when the drag ends here: an emerald outline over that edge. */
export const floatingPanelDockPreviewVariants = cva(
  "pointer-events-none fixed left-0 top-0 z-40 border-2 border-emerald-400/70 bg-emerald-400/10",
);
