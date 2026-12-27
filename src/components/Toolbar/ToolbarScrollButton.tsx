"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import type { ToolbarScrollDirection } from "./toolbarScroll";
import { toolbarScrollButtonVariants, type ToolbarOrientation } from "./toolbarVariants";

export interface ToolbarScrollButtonProps {
  orientation: ToolbarOrientation;
  /** `back` at the start of the bar (top or left), `forward` at its end. */
  direction: ToolbarScrollDirection;
  /** Items are hidden on its side; otherwise it is hidden and keeps its room. */
  available: boolean;
  onScroll: (direction: ToolbarScrollDirection) => void;
}

const chevrons = {
  vertical: { back: ChevronUp, forward: ChevronDown },
  horizontal: { back: ChevronLeft, forward: ChevronRight },
} as const;

/**
 * The arrow at an end of a `scroll` toolbar. A click scrolls the items most of a visible length
 * that way. Like `ToolbarDragHandle` it is a pointer control, not a toolbar item: Tab and the arrow
 * keys skip it, and the keyboard scrolls the items by moving focus.
 */
export function ToolbarScrollButton({
  orientation,
  direction,
  available,
  onScroll,
}: ToolbarScrollButtonProps) {
  const Chevron = chevrons[orientation][direction];

  return (
    <div
      aria-hidden="true"
      className={toolbarScrollButtonVariants({ orientation, available })}
      onClick={() => onScroll(direction)}
    >
      <Chevron className="h-4 w-4" />
    </div>
  );
}
