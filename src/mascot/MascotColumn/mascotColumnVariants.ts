import { cva } from "class-variance-authority";

/**
 * The assistant's floating column: separate surfaces stacked with an 8px gap beside the
 * mascot's rest spot, with no panel and no backdrop. It takes no pointer events itself; its
 * slots do. Place, width and height limit are inline styles the column writes as it places
 * itself. `default` 360px, `chat` 560px (the room caps both); `full`: the phone width.
 */
export const mascotColumnVariants = cva("pointer-events-none fixed flex flex-col gap-2", {
  variants: {
    size: {
      default: "w-[22.5rem]",
      chat: "w-[35rem]",
    },
    layout: {
      side: "",
      full: "w-auto",
    },
  },
  defaultVariants: { size: "default", layout: "side" },
});

/**
 * One slot. The fixed slots keep their height; the answer shrinks (its body scrolls inside).
 * `scroll`: the confirm card is taller than the room left and scrolls inside, starting at its
 * title. `clip`: the status is cut to its main block (the tool lines go first). `hidden`: no
 * room; the slot leaves the flow, still measured, and shows again once it fits.
 */
export const mascotColumnSlotVariants = cva("pointer-events-auto min-w-0", {
  variants: {
    slot: {
      composer: "shrink-0",
      confirm: "shrink-0 shadow-lg",
      status: "shrink-0",
      answer: "flex min-h-0 flex-col",
      notices: "shrink-0",
    },
    scroll: {
      true: "overflow-y-auto overscroll-contain",
      false: "",
    },
    clip: {
      true: "overflow-hidden shadow-lg",
      false: "",
    },
    hidden: {
      true: "invisible absolute inset-x-0 top-0",
      false: "",
    },
  },
  defaultVariants: { scroll: false, clip: false, hidden: false },
});

/** The measured content of a slot; the answer's is the flex column the surface shrinks in. */
export const mascotColumnSlotContentVariants = cva("min-w-0", {
  variants: {
    slot: {
      composer: "",
      confirm: "",
      status: "",
      answer: "flex min-h-0 flex-1 flex-col",
      notices: "flex flex-col gap-2",
    },
  },
});
