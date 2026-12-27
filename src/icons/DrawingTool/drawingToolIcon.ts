import type { SVGProps } from "react";
import { cva } from "class-variance-authority";

/** 16px by default; the `Icon` size or a `className` size replaces it. */
export const drawingToolIconVariants = cva("h-4 w-4 shrink-0");

/**
 * Lucide's icon frame (24 grid, 2px round stroke in the current color), so the drawing-tool
 * icons sit with lucide's `Type`, `Ruler` and `Magnet` in one toolbar and one fly-out.
 */
export const drawingToolIconSvgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const satisfies SVGProps<SVGSVGElement>;

/**
 * An anchor point of a drawing (a point the user clicks to place it): a filled dot that the
 * tool's lines run through. Spread on a `<circle>` that has its `cx` and `cy`.
 */
export const drawingAnchorProps = {
  r: 1.5,
  fill: "currentColor",
} as const satisfies SVGProps<SVGCircleElement>;
