import { Calendar, type CalendarDayRenderResult } from "../Calendar/Calendar";
import { TradingCalendarSkeleton } from "./TradingCalendarSkeleton";

export type TradingCalendarDayRenderResult = CalendarDayRenderResult;

export interface TradingCalendarProps {
  month: Date;
  onMonthChange: (month: Date) => void;
  days: Date[];
  renderDay: (day: Date, dateKey: string, inMonth: boolean) => TradingCalendarDayRenderResult;
  isLoading?: boolean;
  className?: string;
  dayCellClassName?: string;
  /** Tailwind class(es) for day cell min-height. Defaults to responsive `min-h-[70px] sm:min-h-[130px]`. */
  dayCellMinHeightClassName?: string;
}

/**
 * Month panel with tall day cells for per-day results (PnL, activity): the kit `Calendar` in
 * its `lg` size with the given `days` (Sunday first), and a skeleton grid while loading.
 */
export function TradingCalendar({
  month,
  onMonthChange,
  days,
  renderDay,
  isLoading = false,
  className,
  dayCellClassName,
  dayCellMinHeightClassName = "min-h-[70px] sm:min-h-[130px]",
}: TradingCalendarProps) {
  return (
    <Calendar
      size="lg"
      ariaLabel="Calendar"
      month={month}
      onMonthChange={onMonthChange}
      days={days}
      renderDay={renderDay}
      className={className}
      dayCellClassName={dayCellClassName}
      dayCellMinHeightClassName={dayCellMinHeightClassName}
      placeholder={
        isLoading ? (
          <TradingCalendarSkeleton minHeightClassName={dayCellMinHeightClassName} />
        ) : undefined
      }
    />
  );
}
