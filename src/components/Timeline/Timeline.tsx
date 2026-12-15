import type { ReactNode } from "react";
import { timelineVariants } from "./timelineVariants";

export interface TimelineProps {
  /** `TimelineItem` elements in display order, for example newest first. */
  children: ReactNode;
  /** Accessible name of the list. */
  ariaLabel?: string;
}

/** Events in order, as an ordered list (`<ol>`) with a marker and connecting line per item. */
export function Timeline({ children, ariaLabel }: TimelineProps) {
  return (
    // `role="list"`: Safari drops list semantics from a list styled with `list-style: none`.
    <ol role="list" aria-label={ariaLabel} className={timelineVariants()}>
      {children}
    </ol>
  );
}
