import { cva } from "class-variance-authority";

/**
 * One square surface of the assistant's column: the kit popover surface (solid, neutral
 * shadow, no blur over the chart), with a 2px tone stripe on its left edge in the toast
 * palette. `fill`: the chat card, which takes the room the column gives it. It fades in (at
 * once with reduced motion); size changes are instant.
 */
export const mascotSurfaceVariants = cva(
  "flex min-h-0 min-w-0 flex-col border border-gray-200 bg-white text-gray-900 shadow-lg motion-safe:transition-opacity motion-safe:duration-200 motion-safe:starting:opacity-0 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-100",
  {
    variants: {
      tone: {
        plain: "",
        assistant: "border-l-2 border-l-emerald-500 dark:border-l-emerald-400",
        info: "border-l-2 border-l-sky-500 dark:border-l-sky-400",
        warning: "border-l-2 border-l-amber-500 dark:border-l-amber-400",
        error: "border-l-2 border-l-rose-500 dark:border-l-rose-400",
      },
      fill: {
        true: "flex-1",
        false: "",
      },
    },
    defaultVariants: { tone: "plain", fill: false },
  },
);

/** The header row: 32px, the title or question and the surface's icon buttons. */
export const mascotSurfaceHeaderVariants = cva(
  "flex h-8 min-w-0 shrink-0 items-center gap-1 pl-3 pr-1 text-xs",
);

/**
 * The body. `lines` clamps it to 3 or 8 text lines (plus its padding) and it scrolls inside,
 * keyboard-scrollable with the inset focus ring of scroll regions. `fill`: a flex column the
 * chat thread fills, without padding. Without a header the text gets top padding.
 */
export const mascotSurfaceBodyVariants = cva("min-h-0 min-w-0 outline-none", {
  variants: {
    lines: {
      3: "",
      8: "",
      none: "",
    },
    fill: {
      true: "flex flex-1 flex-col",
      false:
        "overflow-y-auto overscroll-contain px-3 pb-2 text-sm leading-relaxed focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
    },
    header: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { fill: false, header: false, className: "pt-2" },
    { fill: false, lines: 3, header: true, className: "max-h-[calc(4.875em_+_0.5rem)]" },
    { fill: false, lines: 3, header: false, className: "max-h-[calc(4.875em_+_1rem)]" },
    { fill: false, lines: 8, header: true, className: "max-h-[calc(13em_+_0.5rem)]" },
    { fill: false, lines: 8, header: false, className: "max-h-[calc(13em_+_1rem)]" },
  ],
  defaultVariants: { lines: "none", fill: false, header: true },
});

/** The body content; in a `fill` body it is the flex column the thread fills. */
export const mascotSurfaceContentVariants = cva("min-w-0 break-words", {
  variants: {
    fill: {
      true: "flex min-h-0 flex-1 flex-col",
      false: "",
    },
  },
  defaultVariants: { fill: false },
});

/** The footer row, such as one "Show full answer" button. */
export const mascotSurfaceFooterVariants = cva(
  "flex min-w-0 shrink-0 items-center justify-end gap-1 px-2 pb-2",
);
