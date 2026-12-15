import type { ReactNode } from "react";
import {
  timelineActionsVariants,
  timelineConnectorVariants,
  timelineDotVariants,
  timelineEndVariants,
  timelineItemVariants,
  timelineMarkerVariants,
} from "./timelineVariants";

export interface TimelineItemProps {
  /** Decorative icon in the marker (`aria-hidden`); a dot without it. The title carries the meaning. */
  icon?: ReactNode;
  title: ReactNode;
  /** Secondary facts under the title, such as who did it and from where. */
  meta?: ReactNode;
  /** When it happened, for example a `RelativeTime`. */
  time: ReactNode;
  /** Details under the title and meta. */
  children?: ReactNode;
  /**
   * Id of the item (`<li>`), an anchor for deep links such as `#entry-42`. Scrolling to it is up
   * to the page.
   */
  id?: string;
  /** Buttons for the item, end-aligned after the time, for example an `ActionMenu`. */
  actions?: ReactNode;
}

/** One event (`<li>`) in a `Timeline`: marker, title, time, meta and optional details. */
export function TimelineItem({
  icon,
  title,
  meta,
  time,
  children,
  id,
  actions,
}: TimelineItemProps) {
  const withIcon = icon !== undefined && icon !== null;
  const timeElement = (
    <div className="shrink-0 text-xs text-gray-500 dark:text-gray-400">{time}</div>
  );

  return (
    <li id={id} className={timelineItemVariants()}>
      <span aria-hidden="true" className={timelineConnectorVariants()} />
      <span aria-hidden="true" className={timelineMarkerVariants({ withIcon })}>
        {withIcon ? icon : <span className={timelineDotVariants()} />}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <div className="min-w-0 text-sm font-medium text-gray-900 dark:text-gray-100">
            {title}
          </div>
          {actions ? (
            <div className={timelineEndVariants()}>
              {timeElement}
              <div className={timelineActionsVariants()}>{actions}</div>
            </div>
          ) : (
            timeElement
          )}
        </div>
        {meta ? (
          <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">{meta}</div>
        ) : null}
        {children ? (
          <div className="mt-2 text-sm text-gray-700 dark:text-gray-300">{children}</div>
        ) : null}
      </div>
    </li>
  );
}
