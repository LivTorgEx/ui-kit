import type { ReactNode } from "react";
import { busyRegionVariants } from "./busyRegionVariants";

export interface BusyRegionProps {
  /** True while the content is refreshing. The previous content stays visible, dimmed. */
  busy: boolean;
  /**
   * Status text announced politely while busy, for example "Updating results". Leave it out for
   * frequent background refreshes, which then stay silent for screen readers.
   */
  label?: string;
  children: ReactNode;
}

/**
 * Wraps content whose data is refetching: sets `aria-busy` and dims the previous content with
 * the kit's busy style. Nothing moves: no spinner, overlay or size change, and the content stays
 * interactive. For tables use `Table busy`.
 */
export function BusyRegion({ busy, label, children }: BusyRegionProps) {
  return (
    <div>
      <div aria-busy={busy ? true : undefined} className={busyRegionVariants({ busy })}>
        {children}
      </div>
      {/* Outside the busy element: assistive technology may hold back updates inside it. */}
      {label !== undefined ? (
        <span role="status" className="sr-only">
          {busy ? label : ""}
        </span>
      ) : null}
    </div>
  );
}
