import { cva } from "class-variance-authority";

/** A mascot's WebGL canvas; its view moves it with a transform. */
export const mascotCanvasVariants = cva("absolute left-0 top-0 will-change-transform");
