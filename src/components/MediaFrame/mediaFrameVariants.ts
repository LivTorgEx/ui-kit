import { cva } from "class-variance-authority";

/**
 * - `video`: a black stage in both themes (the `dark` class gives its content the dark theme,
 *   including native controls). It fills a parent with a fixed size, such as the `Lightbox`
 *   stage, and the video keeps its ratio inside without growing past its own size.
 * - `audio`: a full-width panel; the player spans it.
 */
export const mediaFrameVariants = cva("min-w-0 overflow-hidden", {
  variants: {
    kind: {
      video:
        "dark flex h-full min-h-0 w-full items-center justify-center rounded-md bg-black text-gray-100 [&>video]:block [&>video]:max-h-full [&>video]:max-w-full",
      // Square corners by design (first release): the audio panel takes no `rounded-*`.
      audio:
        "w-full border border-gray-200 bg-gray-50 p-2 dark:border-gray-700 dark:bg-gray-900 [&>audio]:block [&>audio]:w-full",
    },
  },
  defaultVariants: {
    kind: "video",
  },
});

export const mediaFrameFallbackVariants = cva("flex min-w-0 text-sm", {
  variants: {
    kind: {
      video: "flex-col items-center justify-center gap-3 p-6 text-center",
      audio: "flex-wrap items-center justify-between gap-2 px-1 py-1",
    },
  },
  defaultVariants: {
    kind: "video",
  },
});
