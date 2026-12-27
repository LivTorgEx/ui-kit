import { cva } from "class-variance-authority";

/** Square corners by design (first release): no `rounded-*` on the tile. */
export const attachmentTileVariants = cva(
  "flex min-w-0 flex-col overflow-hidden border bg-white transition-colors dark:bg-gray-900",
  {
    variants: {
      tone: {
        default: "border-gray-200 dark:border-gray-700",
        error: "border-rose-400 dark:border-rose-400",
      },
      interactive: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        tone: "default",
        interactive: true,
        className: "hover:border-teal-400 dark:hover:border-emerald-400/60",
      },
    ],
    defaultVariants: {
      tone: "default",
      interactive: false,
    },
  },
);

/** The fixed-ratio preview area; a real button when the tile opens. */
export const attachmentTileMediaVariants = cva(
  "flex aspect-video w-full items-center justify-center overflow-hidden bg-gray-100 dark:bg-gray-950",
  {
    variants: {
      interactive: {
        true: "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
        false: "",
      },
      dimmed: {
        true: "opacity-60",
        false: "",
      },
    },
    defaultVariants: {
      interactive: false,
      dimmed: false,
    },
  },
);

export const attachmentTileImageVariants = cva("h-full w-full object-cover");

export const attachmentTileIconVariants = cva(
  "text-gray-500 dark:text-gray-400 [&>svg]:h-8 [&>svg]:w-8",
);

/** Over the preview, bottom left; clicks pass through to the preview button. */
export const attachmentTileBadgeVariants = cva(
  "pointer-events-none absolute bottom-1.5 left-1.5 flex items-center gap-1",
);

export const attachmentTileRemoveVariants = cva("absolute right-1.5 top-1.5");

export const attachmentTileCaptionVariants = cva("flex min-w-0 flex-col p-2");

export const attachmentTileNameVariants = cva("truncate text-sm font-medium", {
  variants: {
    removed: {
      true: "text-gray-500 dark:text-gray-400",
      false: "text-gray-900 dark:text-gray-100",
    },
  },
  defaultVariants: {
    removed: false,
  },
});

export const attachmentTileMetaVariants = cva(
  "truncate text-xs tabular-nums text-gray-500 dark:text-gray-400",
);

export const attachmentTileMessageVariants = cva(
  "mt-1 flex min-w-0 items-start gap-1 text-xs [&>svg]:mt-px [&>svg]:h-3.5 [&>svg]:w-3.5 [&>svg]:shrink-0",
  {
    variants: {
      tone: {
        muted: "text-gray-500 dark:text-gray-400",
        error: "text-rose-600 dark:text-rose-300",
      },
    },
    defaultVariants: {
      tone: "muted",
    },
  },
);

export const attachmentTileSpinnerVariants = cva("animate-spin motion-reduce:animate-none");

export const attachmentTileActionsVariants = cva("mt-2 flex flex-wrap items-center gap-1");

/** Expanded content, for example an inline audio player. */
export const attachmentTileBodyVariants = cva("border-t border-gray-200 p-2 dark:border-gray-800");
