import { cva } from "class-variance-authority";

// Sizes: `sm` is the date picker month (compact day buttons, as in a "Go to date" dialog); `lg`
// is the month panel with tall day cells for per-day content (the `TradingCalendar` look).
// Square corners by design (first release): no `rounded-*` on the `lg` month grid and its cells.

export const calendarHeaderVariants = cva("flex items-center", {
  variants: {
    size: {
      sm: "justify-between gap-1",
      lg: "gap-1.5",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarNavButtonVariants = cva(
  "inline-flex items-center justify-center transition-colors disabled:cursor-not-allowed disabled:opacity-40",
  {
    variants: {
      size: {
        sm: "size-8 rounded-md text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 enabled:hover:bg-gray-100 enabled:hover:text-gray-900 dark:text-gray-400 dark:enabled:hover:bg-gray-800 dark:enabled:hover:text-white",
        lg: "h-8 w-8 rounded-lg border border-gray-700 bg-gray-900 text-gray-300 hover:border-gray-600 hover:text-gray-100",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export const calendarMonthLabelVariants = cva("text-sm", {
  variants: {
    size: {
      sm: "font-medium text-gray-900 dark:text-gray-100",
      lg: "min-w-[120px] text-center font-semibold text-gray-100",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarBodyVariants = cva("", {
  variants: {
    size: {
      sm: "space-y-1",
      lg: "space-y-2",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarWeekdayRowVariants = cva("grid grid-cols-7", {
  variants: {
    size: {
      sm: "",
      lg: "gap-px border border-gray-800 bg-gray-800/80 p-px",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarWeekdayVariants = cva("py-1 text-center", {
  variants: {
    size: {
      sm: "text-xs font-medium text-gray-500 dark:text-gray-400",
      lg: "bg-gray-900/90 text-[11px] font-semibold uppercase tracking-wide text-gray-500",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarWeeksVariants = cva("grid", {
  variants: {
    size: {
      sm: "gap-0.5",
      lg: "gap-px border border-gray-800 bg-gray-800/80 p-px",
    },
  },
  defaultVariants: { size: "sm" },
});

export const calendarWeekVariants = cva("grid grid-cols-7", {
  variants: {
    size: {
      sm: "gap-0.5",
      lg: "gap-px",
    },
  },
  defaultVariants: { size: "sm" },
});

/** One day cell (the grid cell around the day number and the day's content). */
export const calendarCellVariants = cva("", {
  variants: {
    size: {
      sm: "flex flex-col items-center",
      lg: "bg-gray-900/90 p-1 sm:p-2",
    },
    inMonth: {
      true: "",
      false: "",
    },
  },
  compoundVariants: [
    { size: "lg", inMonth: true, className: "opacity-100" },
    { size: "lg", inMonth: false, className: "opacity-35" },
  ],
  defaultVariants: { size: "sm", inMonth: true },
});

/**
 * The day number: a button in a selectable calendar (`interactive`), else plain text. The
 * compound rules are in precedence order (`cn` keeps the last of conflicting classes): month
 * tone, today, selected, disabled.
 */
export const calendarDayVariants = cva("inline-flex items-center justify-center", {
  variants: {
    size: {
      sm: "size-9 rounded-md text-sm tabular-nums",
      lg: "mb-1 h-5 w-5 rounded-full text-[10px] leading-none sm:mb-1.5 sm:text-[11px]",
    },
    inMonth: { true: "", false: "" },
    today: { true: "", false: "" },
    selected: { true: "", false: "" },
    disabled: { true: "", false: "" },
    interactive: {
      true: "cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40",
      false: "",
    },
  },
  compoundVariants: [
    { size: "sm", inMonth: true, className: "text-gray-800 dark:text-gray-100" },
    { size: "sm", inMonth: false, className: "text-gray-400 dark:text-gray-500" },
    {
      size: "sm",
      interactive: true,
      className: "hover:bg-gray-100 dark:hover:bg-gray-800",
    },
    {
      size: "sm",
      today: true,
      className: "font-semibold underline decoration-2 underline-offset-4",
    },
    { size: "lg", today: true, className: "bg-blue-500 font-semibold text-white" },
    { size: "lg", today: false, className: "font-medium text-gray-300" },
    { size: "lg", interactive: true, className: "hover:ring-1 hover:ring-gray-500" },
    {
      size: "sm",
      selected: true,
      className:
        "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/30 hover:bg-emerald-100 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/35 dark:hover:bg-emerald-400/15",
    },
    { size: "lg", selected: true, className: "ring-2 ring-emerald-400 hover:ring-emerald-400" },
    {
      disabled: true,
      className:
        "cursor-not-allowed text-gray-300 hover:bg-transparent hover:ring-0 dark:text-gray-600 dark:hover:bg-transparent",
    },
  ],
  defaultVariants: {
    size: "sm",
    inMonth: true,
    today: false,
    selected: false,
    disabled: false,
    interactive: false,
  },
});
