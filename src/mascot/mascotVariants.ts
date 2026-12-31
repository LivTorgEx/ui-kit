import { cva } from "class-variance-authority";

/**
 * The full-viewport layer. It passes every pointer event through to the page.
 * - `home`: inside `AssistantLayer` (which sets the z order); only the stage handle on the drawn
 *   body takes the pointer.
 * - `free` (prototypes): its own z order; the grab handle under the pointer takes it while the
 *   pointer is over the silhouette, and the whole layer while a grab drags the body. The runtime
 *   writes `data-interaction` (`hover`, `dragging`, else idle) straight to the element.
 */
export const mascotLayerVariants = cva("group pointer-events-none fixed inset-0 select-none", {
  variants: {
    mode: {
      home: "",
      free: "z-[60] data-[interaction=dragging]:pointer-events-auto data-[interaction=dragging]:cursor-grabbing data-[interaction=dragging]:touch-none",
    },
  },
  defaultVariants: { mode: "home" },
});

/**
 * The free-mode grab handle: a small square the runtime keeps centred on the pointer. It takes
 * pointer events only while the pointer is over the silhouette (or a grab drags the body).
 */
export const mascotHandleVariants = cva(
  "pointer-events-none absolute left-0 top-0 size-6 -translate-x-1/2 -translate-y-1/2 touch-none will-change-transform group-data-[interaction=hover]:pointer-events-auto group-data-[interaction=hover]:cursor-grab group-data-[interaction=dragging]:pointer-events-auto group-data-[interaction=dragging]:cursor-grabbing",
);

/**
 * The home-mode stage handle: the runtime keeps it on the drawn body's box (transform, width,
 * height) and writes `data-shown`. No text selection, no touch scrolling or callout, so a drag
 * and a long press stay the mascot's.
 */
export const mascotStageHandleVariants = cva(
  "pointer-events-auto absolute left-0 top-0 cursor-pointer touch-none select-none outline-none will-change-transform [-webkit-touch-callout:none] data-[shown=false]:hidden",
);

/** The empty element the characters draw into. */
export const mascotStageVariants = cva("absolute inset-0");

/** One character's own element inside the stage (removed with the character). */
export const mascotCharacterStageVariants = cva("absolute inset-0");

/** The speech bubble (free mode); the runtime positions it with a transform every frame. */
export const mascotBubbleVariants = cva(
  "pointer-events-none absolute left-0 top-0 w-max max-w-72 will-change-transform",
);

/** Inner layout of the bubble. */
export const mascotPanelBodyVariants = cva("flex flex-col gap-1 px-3 py-2");

export const mascotPanelHeaderVariants = cva("flex items-center justify-between gap-4");

/**
 * The home button: a square that holds the resting drone. `rail`: the desktop menu footer;
 * `phone`: the phone slot.
 */
export const mascotHomeVariants = cva(
  "relative shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/60",
  {
    variants: {
      size: {
        rail: "size-14",
        phone: "size-12",
      },
    },
    defaultVariants: { size: "rail" },
  },
);

/** The count on the home button, over its top-right corner. */
export const mascotHomeBadgeVariants = cva("pointer-events-none absolute -right-2 -top-2 flex");
