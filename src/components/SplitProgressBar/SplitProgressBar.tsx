import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";

const trackVariants = cva(
  "relative isolate grid w-full overflow-clip rounded-sm bg-gray-200 dark:bg-gray-800",
  {
    variants: {
      size: {
        sm: "h-5",
        md: "h-6",
      },
    },
    defaultVariants: {
      size: "sm",
    },
  },
);

const segmentVariants = cva("h-full min-w-0", {
  variants: {
    tone: {
      positive: "bg-emerald-500/20",
      negative: "bg-rose-500/20",
    },
  },
});

const segmentLabelVariants = cva(
  "absolute inset-y-0 flex items-center px-2 text-xs font-medium leading-none tabular-nums whitespace-nowrap",
  {
    variants: {
      side: {
        left: "left-0",
        right: "right-0",
      },
      tone: {
        positive: "text-emerald-700 dark:text-emerald-400",
        negative: "text-rose-700 dark:text-rose-400",
      },
    },
  },
);

type SplitProgressSegment = {
  label: string;
  value: number;
  tone: "positive" | "negative";
};

export interface SplitProgressBarProps extends VariantProps<typeof trackVariants> {
  left: SplitProgressSegment;
  right: SplitProgressSegment;
  ariaLabel: string;
  className?: string;
}

export function SplitProgressBar({
  left,
  right,
  ariaLabel,
  size,
  className,
}: SplitProgressBarProps) {
  const leftValue = Math.max(0, Number.isFinite(left.value) ? left.value : 0);
  const rightValue = Math.max(0, Number.isFinite(right.value) ? right.value : 0);
  const total = leftValue + rightValue;
  const leftFraction = total === 0 ? 1 : leftValue;
  const rightFraction = total === 0 ? 1 : rightValue;

  return (
    <div
      role="img"
      aria-label={`${ariaLabel}: ${left.label} ${leftValue}, ${right.label} ${rightValue}`}
      className={cn(trackVariants({ size }), className)}
      style={{ gridTemplateColumns: `${leftFraction}fr ${rightFraction}fr` }}
    >
      <span aria-hidden="true" className={segmentVariants({ tone: left.tone })} />
      <span aria-hidden="true" className={segmentVariants({ tone: right.tone })} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <span className={segmentLabelVariants({ side: "left", tone: left.tone })}>
          {left.label} {leftValue}
        </span>
        <span className={segmentLabelVariants({ side: "right", tone: right.tone })}>
          {right.label} {rightValue}
        </span>
      </div>
    </div>
  );
}
