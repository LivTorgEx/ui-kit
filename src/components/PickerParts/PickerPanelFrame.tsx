import type { ReactNode } from "react";

export interface PickerPanelFrameProps {
  /** The provider pane, or `null` without one. */
  pane: ReactNode;
  /** The search field, tabs, header and list, stacked. */
  children: ReactNode;
}

/**
 * The picker popover body: the provider pane beside (from `sm`) or above the stacked search,
 * tabs, header and list.
 */
export function PickerPanelFrame({ pane, children }: PickerPanelFrameProps) {
  return (
    // Never taller than the space the popover has, so the soft keyboard can't clip the list.
    <div className="flex h-[min(26rem,calc(var(--radix-popover-content-available-height)-0.5rem))] flex-col sm:flex-row">
      {pane}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
