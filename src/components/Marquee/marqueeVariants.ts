import { cva } from "class-variance-authority";

/**
 * The visible window. A focus ring shows on keyboard focus (which pauses the motion). With reduced
 * motion it scrolls sideways (keyboard, trackpad, wheel) without a visible scrollbar, so its height
 * never exceeds the content.
 */
export const marqueeViewportVariants = cva(
  "relative min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
  {
    variants: {
      motion: {
        animated: "overflow-hidden",
        static: "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      },
    },
    defaultVariants: {
      motion: "animated",
    },
  },
);

/** The moving strip: the content copies side by side. */
export const marqueeTrackVariants = cva("flex w-max", {
  variants: {
    motion: {
      animated: "will-change-transform",
      static: "",
    },
  },
  defaultVariants: {
    motion: "animated",
  },
});

/**
 * One copy of the content. The trailing padding equals the gap, so the seam between the copies
 * matches the gap between items. While animated a copy is at least as wide as the viewport
 * (`--ltx-marquee-viewport`, measured), so short content still loops without a blank stretch.
 */
export const marqueeCopyVariants = cva("flex shrink-0 items-center whitespace-nowrap", {
  variants: {
    gap: {
      sm: "gap-3 pr-3",
      md: "gap-6 pr-6",
      lg: "gap-10 pr-10",
    },
    motion: {
      animated: "min-w-(--ltx-marquee-viewport)",
      static: "",
    },
  },
  defaultVariants: {
    gap: "md",
    motion: "animated",
  },
});
