import { cn } from "../../utils/cn";

export interface TradingCalendarSkeletonProps {
  /** Min-height classes of a day cell, so the loading grid keeps the calendar's height. */
  minHeightClassName: string;
}

/**
 * The loading state of the `TradingCalendar` day grid: five weeks of pulsing cells.
 * Square corners by design (first release): no `rounded-*` on the grid or its cells.
 */
export function TradingCalendarSkeleton({ minHeightClassName }: TradingCalendarSkeletonProps) {
  return (
    <div className="grid grid-cols-7 gap-px border border-gray-800 bg-gray-800/80 p-px">
      {Array.from({ length: 35 }, (_, index) => (
        <div key={index} className={cn("animate-pulse bg-gray-900/90", minHeightClassName)} />
      ))}
    </div>
  );
}
