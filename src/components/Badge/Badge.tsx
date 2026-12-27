import type { CSSProperties, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const badgeVariants = cva("rounded-full px-2.5 py-0.5 text-xs", {
  variants: {
    variant: {
      active:
        "border border-teal-200 bg-teal-100 font-semibold text-teal-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300",
      profit:
        "border border-emerald-200 bg-emerald-100 font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-400",
      loss: "border border-red-200 bg-red-100 font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-400",
      critical:
        "border border-rose-200 bg-rose-100 font-semibold text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/15 dark:text-rose-300",
      success:
        "border border-teal-200 bg-teal-100 font-semibold text-teal-700 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-300",
      default:
        "border border-gray-300 bg-gray-100 font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300",
      neutral:
        "border border-gray-200 bg-gray-100 font-semibold text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400",
      warning:
        "border border-amber-200 bg-amber-100 font-semibold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
      tba: "border border-amber-200 bg-amber-100 font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-400",
      popular: "bg-amber-400 font-bold text-gray-950",
      long: "border font-semibold",
      short: "border font-semibold",
    },
    withIcon: {
      true: "inline-flex items-center gap-1",
      false: "",
    },
    wrap: {
      true: "whitespace-normal text-center",
      false: "whitespace-nowrap",
    },
  },
  // A wrapping text badge is one box: an inline span would split its border at each line break.
  compoundVariants: [{ wrap: true, withIcon: false, class: "inline-block" }],
  defaultVariants: { variant: "neutral", withIcon: false, wrap: false },
});

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface BadgeProps {
  variant?: BadgeVariant;
  /** Decorative icon before the text (`aria-hidden`); the text carries the meaning. */
  icon?: ReactNode;
  /**
   * Breaks a text longer than the badge's available width into more lines, centred, instead of
   * one line that overflows its container. Off by default: badges stay on one line.
   */
  wrap?: boolean;
  children: ReactNode;
}

const directionStyles: Partial<Record<BadgeVariant, CSSProperties>> = {
  long: {
    color: "var(--trading-long-color)",
    borderColor: "var(--trading-long-color)",
    backgroundColor: "color-mix(in srgb, var(--trading-long-color) 15%, transparent)",
  },
  short: {
    color: "var(--trading-short-color)",
    borderColor: "var(--trading-short-color)",
    backgroundColor: "color-mix(in srgb, var(--trading-short-color) 15%, transparent)",
  },
};

export function Badge({ variant = "neutral", icon, wrap = false, children }: BadgeProps) {
  const withIcon = Boolean(icon);
  return (
    <span
      className={cn(badgeVariants({ variant, withIcon, wrap }))}
      style={directionStyles[variant]}
    >
      {withIcon ? (
        <span aria-hidden="true" className="flex shrink-0 [&>svg]:h-3 [&>svg]:w-3">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}
