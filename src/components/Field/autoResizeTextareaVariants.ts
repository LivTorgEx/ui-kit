import { cva } from "class-variance-authority";

/** Positions the measuring copy over the field. */
export const autoResizeTextareaVariants = cva("relative");

/** A hidden copy of the field with the same width and text styles; its scroll height is read. */
export const autoResizeMeasureVariants = cva(
  "invisible absolute inset-x-0 top-0 h-0 min-h-0 overflow-hidden",
);
