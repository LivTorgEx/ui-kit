import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { useId, type ReactNode } from "react";
import { cn } from "../../utils/cn";
import { Text } from "../Text/Text";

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
      // `negative` (rose) is for errors and failed states; `loss` (red) is for losses and the
      // short / sell direction.
      tone: {
        positive: "bg-emerald-500",
        negative: "bg-rose-500",
        loss: "bg-red-500",
        warning: "bg-amber-500",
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
      { tone: "loss", intensity: "background", className: "bg-red-500/35" },
      { tone: "warning", intensity: "background", className: "bg-amber-500/35" },
      { tone: "muted", intensity: "background", className: "bg-gray-500/20" },
      { tone: "positive", intensity: "segment", className: "bg-emerald-500/20" },
      { tone: "negative", intensity: "segment", className: "bg-rose-500/20" },
      { tone: "loss", intensity: "segment", className: "bg-red-500/20" },
      { tone: "warning", intensity: "segment", className: "bg-amber-500/20" },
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

export type ProgressBarTone = NonNullable<VariantProps<typeof fillVariants>["tone"]>;
type ProgressAppearance = NonNullable<VariantProps<typeof trackVariants>["appearance"]>;
type ProgressSize = NonNullable<VariantProps<typeof trackVariants>["size"]>;
type ProgressDirection = NonNullable<VariantProps<typeof fillVariants>["direction"]>;
type FillIntensity = NonNullable<VariantProps<typeof fillVariants>["intensity"]>;

type ProgressSegment = {
  label: string;
  value: number;
  tone: ProgressBarTone;
};

/**
 * - `progressbar` (default): progress of a task (`role="progressbar"`), named by `ariaLabel`.
 * - `meter`: a measurement within a known range, such as usage of a limit (`role="meter"`). It
 *   shows `label` and `valueText` above the bar; `valueText` is also the `aria-valuetext`.
 */
export type ProgressBarSemantics = "progressbar" | "meter";

type ProgressBarBaseProps = {
  appearance?: ProgressAppearance;
  size?: ProgressSize;
  /** Classes for the bar (track) element. */
  className?: string;
  children?: ReactNode;
};

type ValueProgressProps = {
  semantics?: "progressbar";
  ariaLabel: string;
  value: number;
  max: number;
  tone?: ProgressBarTone;
  direction?: ProgressDirection;
  segments?: never;
  label?: never;
  valueText?: never;
};

type SegmentedProgressProps = {
  semantics?: never;
  ariaLabel: string;
  segments: readonly [ProgressSegment, ...ProgressSegment[]];
  value?: never;
  max?: never;
  tone?: never;
  direction?: never;
  label?: never;
  valueText?: never;
};

type MeterProgressProps = {
  semantics: "meter";
  /** Visible name of the meter. */
  label: ReactNode;
  /** Visible value, also read by screen readers, for example "3 of 5 sessions". */
  valueText: string;
  value: number;
  max: number;
  tone?: ProgressBarTone;
  ariaLabel?: never;
  direction?: never;
  segments?: never;
};

export type ProgressBarProps = ProgressBarBaseProps &
  (ValueProgressProps | SegmentedProgressProps | MeterProgressProps);

type Fill = {
  key: string;
  tone: ProgressBarTone;
  direction: ProgressDirection;
  intensity: FillIntensity;
  width: number;
  left?: string;
};

export function ProgressBar(props: ProgressBarProps) {
  const { appearance = "line", size = "sm", className, children } = props;
  const labelId = useId();
  const meter = props.semantics === "meter" ? props : undefined;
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
  const accessibleLabel = meter
    ? undefined
    : hasSegments
      ? `${props.ariaLabel}: ${safeSegments.map(({ label, value }) => `${label} ${value}`).join(", ")}`
      : props.ariaLabel;

  const bar = (
    <div
      role={meter ? "meter" : hasSegments ? "img" : "progressbar"}
      aria-label={accessibleLabel}
      aria-labelledby={meter ? labelId : undefined}
      aria-valuemin={hasSegments ? undefined : 0}
      aria-valuemax={hasSegments ? undefined : safeMax}
      aria-valuenow={hasSegments ? undefined : safeValue}
      aria-valuetext={meter?.valueText}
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

  if (!meter) return bar;

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <div className="flex min-w-0 items-baseline justify-between gap-3">
        <Text as="span" id={labelId} variant="caption" tone="muted" className="min-w-0">
          {meter.label}
        </Text>
        {/* The meter's `aria-valuetext` reads the value, so the visible copy is hidden. */}
        <Text
          as="span"
          variant="caption"
          weight="medium"
          aria-hidden="true"
          className="shrink-0 tabular-nums"
        >
          {meter.valueText}
        </Text>
      </div>
      {bar}
    </div>
  );
}
