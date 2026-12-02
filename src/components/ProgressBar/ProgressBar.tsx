import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "../../utils/cn";

const trackVariants = cva("relative isolate w-full bg-gray-200 dark:bg-gray-800", {
  variants: {
    appearance: {
      line: "rounded-full",
      background: "rounded-none",
    },
    size: {
      sm: "",
      md: "",
    },
  },
  compoundVariants: [
    { appearance: "line", size: "sm", className: "h-1" },
    { appearance: "line", size: "md", className: "h-2" },
    { appearance: "background", size: "sm", className: "h-5" },
    { appearance: "background", size: "md", className: "h-6" },
  ],
  defaultVariants: {
    appearance: "line",
    size: "sm",
  },
});

const fillVariants = cva(
  "absolute inset-y-0 h-full transition-[width,left] duration-150 ease-out",
  {
    variants: {
      appearance: {
        line: "rounded-full",
        background: "",
      },
      tone: {
        positive: "bg-emerald-500",
        negative: "bg-rose-500",
        muted: "bg-gray-500",
      },
      intensity: {
        solid: "",
        background: "",
        segment: "",
      },
      direction: {
        forward: "left-0",
        reverse: "right-0",
      },
    },
    compoundVariants: [
      { tone: "positive", intensity: "background", className: "bg-emerald-500/35" },
      { tone: "negative", intensity: "background", className: "bg-rose-500/35" },
      { tone: "muted", intensity: "background", className: "bg-gray-500/20" },
      { tone: "positive", intensity: "segment", className: "bg-emerald-500/20" },
      { tone: "negative", intensity: "segment", className: "bg-rose-500/20" },
      { tone: "muted", intensity: "segment", className: "bg-gray-500/20" },
    ],
    defaultVariants: {
      appearance: "line",
      tone: "positive",
      intensity: "solid",
      direction: "forward",
    },
  },
);

type ProgressTone = NonNullable<VariantProps<typeof fillVariants>["tone"]>;
type ProgressAppearance = NonNullable<VariantProps<typeof trackVariants>["appearance"]>;
type ProgressSize = NonNullable<VariantProps<typeof trackVariants>["size"]>;
type ProgressDirection = NonNullable<VariantProps<typeof fillVariants>["direction"]>;
type FillIntensity = NonNullable<VariantProps<typeof fillVariants>["intensity"]>;

type ProgressSegment = {
  label: string;
  value: number;
  tone: ProgressTone;
};

type ProgressBarBaseProps = {
  ariaLabel: string;
  appearance?: ProgressAppearance;
  size?: ProgressSize;
  className?: string;
  children?: ReactNode;
};

type ValueProgressProps = {
  value: number;
  max: number;
  tone?: ProgressTone;
  direction?: ProgressDirection;
  segments?: never;
};

type SegmentedProgressProps = {
  segments: readonly [ProgressSegment, ...ProgressSegment[]];
  value?: never;
  max?: never;
  tone?: never;
  direction?: never;
};

export type ProgressBarProps = ProgressBarBaseProps & (ValueProgressProps | SegmentedProgressProps);

type Fill = {
  key: string;
  tone: ProgressTone;
  direction: ProgressDirection;
  intensity: FillIntensity;
  width: number;
  left?: string;
};

export function ProgressBar(props: ProgressBarProps) {
  const { ariaLabel, appearance = "line", size = "sm", className, children } = props;
  const segments = "segments" in props ? props.segments : undefined;
  const hasSegments = segments !== undefined;
  const safeMax =
    typeof props.max === "number" && Number.isFinite(props.max) && props.max > 0 ? props.max : 1;
  const safeValue =
    typeof props.value === "number" && Number.isFinite(props.value)
      ? Math.min(safeMax, Math.max(0, props.value))
      : 0;
  const percentage = (safeValue / safeMax) * 100;
  const safeSegments =
    segments?.map((segment) => ({
      ...segment,
      value: Math.max(0, Number.isFinite(segment.value) ? segment.value : 0),
    })) ?? [];
  const total = safeSegments.reduce((sum, segment) => sum + segment.value, 0);

  let offset = 0;
  const fills: Fill[] = hasSegments
    ? safeSegments.map((segment, index) => {
        const width = total > 0 ? (segment.value / total) * 100 : 100 / safeSegments.length;
        const fill: Fill = {
          key: `segment-${index}`,
          tone: segment.tone,
          direction: "forward",
          intensity: "segment",
          width,
          left: `${offset}%`,
        };
        offset += width;
        return fill;
      })
    : [
        {
          key: "value",
          tone: props.tone ?? "positive",
          direction: props.direction ?? "forward",
          intensity: appearance === "background" ? "background" : "solid",
          width: percentage,
        },
      ];
  const accessibleLabel = hasSegments
    ? `${ariaLabel}: ${safeSegments.map(({ label, value }) => `${label} ${value}`).join(", ")}`
    : ariaLabel;

  return (
    <div
      role={hasSegments ? "img" : "progressbar"}
      aria-label={accessibleLabel}
      aria-valuemin={hasSegments ? undefined : 0}
      aria-valuemax={hasSegments ? undefined : safeMax}
      aria-valuenow={hasSegments ? undefined : safeValue}
      className={cn(trackVariants({ appearance, size }), className)}
    >
      {fills.map((fill) => (
        <span
          key={fill.key}
          aria-hidden="true"
          className={cn(
            fillVariants({
              appearance,
              direction: fill.direction,
              intensity: fill.intensity,
              tone: fill.tone,
            }),
          )}
          style={{ width: `${fill.width}%`, left: fill.left }}
        />
      ))}
      {children != null ? (
        <div
          aria-hidden={hasSegments || undefined}
          className="absolute inset-0 z-10 flex min-w-0 items-center"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
