import { forwardRef, useState } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { SliderValueInput } from "./SliderValueInput";

export interface SliderMark {
  value: number;
  label?: ReactNode;
}

const sliderRootVariants = cva("w-full", {
  variants: {
    size: {
      sm: "[--slider-thumb:0.75rem]",
      md: "[--slider-thumb:1rem]",
    },
    disabled: {
      true: "opacity-50",
      false: "",
    },
  },
  defaultVariants: {
    size: "md",
    disabled: false,
  },
});

const sliderTrackVariants = cva(
  "pointer-events-none absolute top-1/2 right-[calc(var(--slider-thumb)/2)] left-[calc(var(--slider-thumb)/2)] -translate-y-1/2 rounded-full bg-gray-200 dark:bg-gray-800",
  {
    variants: {
      size: {
        sm: "h-1",
        md: "h-1.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const sliderFillVariants = cva("absolute inset-y-0 left-0 rounded-full", {
  variants: {
    direction: {
      neutral: "bg-gray-700 dark:bg-gray-100",
      long: "bg-[var(--trading-long-color)]",
      short: "bg-[var(--trading-short-color)]",
    },
  },
  defaultVariants: {
    direction: "neutral",
  },
});

const sliderTickVariants = cva(
  "absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border",
  {
    variants: {
      passed: {
        true: "",
        false: "border-gray-400 bg-white dark:border-gray-600 dark:bg-gray-950",
      },
      direction: {
        neutral: "",
        long: "",
        short: "",
      },
    },
    compoundVariants: [
      {
        passed: true,
        direction: "neutral",
        className: "border-gray-700 bg-gray-700 dark:border-gray-100 dark:bg-gray-100",
      },
      {
        passed: true,
        direction: "long",
        className: "border-[var(--trading-long-color)] bg-[var(--trading-long-color)]",
      },
      {
        passed: true,
        direction: "short",
        className: "border-[var(--trading-short-color)] bg-[var(--trading-short-color)]",
      },
    ],
    defaultVariants: {
      passed: false,
      direction: "neutral",
    },
  },
);

const sliderInputVariants = cva(
  [
    "relative m-0 block h-[var(--slider-thumb)] w-full cursor-pointer appearance-none bg-transparent focus-visible:outline-none disabled:cursor-not-allowed",
    "[&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-runnable-track]:bg-transparent",
    "[&::-moz-range-track]:bg-transparent",
    "[&::-webkit-slider-thumb]:size-[var(--slider-thumb)] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:transition-transform dark:[&::-webkit-slider-thumb]:bg-gray-950",
    "[&::-moz-range-thumb]:size-[var(--slider-thumb)] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow dark:[&::-moz-range-thumb]:bg-gray-950",
    "enabled:active:[&::-webkit-slider-thumb]:scale-110",
    "focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-emerald-400/40",
    "focus-visible:[&::-moz-range-thumb]:ring-2 focus-visible:[&::-moz-range-thumb]:ring-emerald-400/40",
  ],
  {
    variants: {
      direction: {
        neutral:
          "[&::-webkit-slider-thumb]:border-gray-700 dark:[&::-webkit-slider-thumb]:border-gray-100 [&::-moz-range-thumb]:border-gray-700 dark:[&::-moz-range-thumb]:border-gray-100",
        long: "[&::-webkit-slider-thumb]:border-[var(--trading-long-color)] [&::-moz-range-thumb]:border-[var(--trading-long-color)]",
        short:
          "[&::-webkit-slider-thumb]:border-[var(--trading-short-color)] [&::-moz-range-thumb]:border-[var(--trading-short-color)]",
      },
    },
    defaultVariants: {
      direction: "neutral",
    },
  },
);

const sliderMarkLabelVariants = cva("absolute top-0 whitespace-nowrap", {
  variants: {
    align: {
      start: "",
      center: "-translate-x-1/2",
      end: "",
    },
  },
  defaultVariants: {
    align: "center",
  },
});

export type SliderSize = NonNullable<VariantProps<typeof sliderRootVariants>["size"]>;
export type SliderDirection = Exclude<
  NonNullable<VariantProps<typeof sliderFillVariants>["direction"]>,
  "neutral"
>;

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  size?: SliderSize | null;
  direction?: SliderDirection | null;
  marks?: readonly SliderMark[];
  marksClassName?: string;
  containerClassName?: string;
  /** Shows a numeric field beside the track for typing an exact value. */
  valueInput?: boolean;
  /** Accessible name of the numeric field; defaults to "<aria-label> value". */
  valueInputLabel?: string;
  /** Unit shown inside the numeric field, e.g. "%" or "x". */
  valueSuffix?: ReactNode;
}

function percentOf(value: number, min: number, range: number) {
  return Number.isFinite(value) && Number.isFinite(range) && range !== 0
    ? Math.min(100, Math.max(0, ((value - min) / range) * 100))
    : 0;
}

/** Horizontal position inside the track, which is inset by half a thumb on each side. */
function trackPosition(percent: number) {
  return `calc(var(--slider-thumb) / 2 + (100% - var(--slider-thumb)) * ${percent / 100})`;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      className,
      size,
      direction,
      marks,
      marksClassName,
      containerClassName,
      valueInput = false,
      valueInputLabel,
      valueSuffix,
      min = 0,
      max = 100,
      step = 1,
      value,
      defaultValue,
      onChange,
      disabled,
      ...props
    },
    ref,
  ) => {
    const minValue = Number(min);
    const maxValue = Number(max);
    const stepValue = step === "any" ? null : Number(step);
    const range = maxValue - minValue;
    const [uncontrolledValue, setUncontrolledValue] = useState(() =>
      Number(defaultValue ?? minValue),
    );
    const currentValue = value === undefined ? uncontrolledValue : Number(value);
    const currentPercent = percentOf(currentValue, minValue, range);
    const resolvedDirection = direction ?? "neutral";

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      setUncontrolledValue(Number(event.target.value));
      onChange?.(event);
    }

    return (
      <div
        className={cn(
          sliderRootVariants({ size, disabled: Boolean(disabled) }),
          containerClassName,
        )}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <div className="relative">
              <div className={sliderTrackVariants({ size })}>
                <div
                  className={sliderFillVariants({ direction: resolvedDirection })}
                  style={{ width: `${currentPercent}%` }}
                />
                {marks?.map((mark, index) => {
                  const position = percentOf(mark.value, minValue, range);
                  return (
                    <span
                      key={`${mark.value}-${index}`}
                      className={sliderTickVariants({
                        passed: position <= currentPercent,
                        direction: resolvedDirection,
                      })}
                      style={{ left: `${position}%` }}
                    />
                  );
                })}
              </div>
              <input
                {...props}
                ref={ref}
                type="range"
                min={min}
                max={max}
                step={step}
                value={currentValue}
                disabled={disabled}
                onChange={handleChange}
                className={cn(sliderInputVariants({ direction: resolvedDirection }), className)}
              />
            </div>
            {marks?.some((mark) => mark.label != null) ? (
              <div
                aria-hidden="true"
                className={cn(
                  "relative mt-1 h-4 select-none text-[10px] text-gray-500 dark:text-gray-400",
                  marksClassName,
                )}
              >
                {marks.map((mark, index) => {
                  if (mark.label == null) return null;
                  const position = percentOf(mark.value, minValue, range);
                  const align = position <= 0 ? "start" : position >= 100 ? "end" : "center";
                  return (
                    <span
                      key={`${mark.value}-${index}`}
                      className={sliderMarkLabelVariants({ align })}
                      style={
                        align === "start"
                          ? { left: 0 }
                          : align === "end"
                            ? { right: 0 }
                            : { left: trackPosition(position) }
                      }
                    >
                      {mark.label}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>
          {valueInput ? (
            <SliderValueInput
              value={currentValue}
              min={minValue}
              max={maxValue}
              step={stepValue}
              disabled={disabled}
              ariaLabel={valueInputLabel ?? `${props["aria-label"] ?? "Slider"} value`}
              suffix={valueSuffix}
              onChange={handleChange}
            />
          ) : null}
        </div>
      </div>
    );
  },
);

Slider.displayName = "Slider";
