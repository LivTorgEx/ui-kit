import { forwardRef, useState } from "react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { SliderValueInput, sliderValueChars } from "./SliderValueInput";
import {
  movedRange,
  orderedRange,
  raisedThumb,
  type SliderRangeThumb,
  type SliderRangeValue,
} from "./sliderRange";
import {
  sliderFillVariants,
  sliderInputVariants,
  sliderMarkLabelVariants,
  sliderRootVariants,
  sliderTickVariants,
  sliderTrackVariants,
} from "./sliderVariants";

export interface SliderMark {
  value: number;
  label?: ReactNode;
}

export type SliderSize = NonNullable<VariantProps<typeof sliderRootVariants>["size"]>;
export type SliderDirection = Exclude<
  NonNullable<VariantProps<typeof sliderFillVariants>["direction"]>,
  "neutral"
>;

export type { SliderRangeThumb, SliderRangeValue } from "./sliderRange";

interface SliderBaseProps {
  size?: SliderSize | null;
  direction?: SliderDirection | null;
  marks?: readonly SliderMark[];
  marksClassName?: string;
  containerClassName?: string;
  /**
   * Shows a numeric field for typing an exact value: beside the track for one thumb; before
   * and after the track (from, to) for a range.
   */
  valueInput?: boolean;
  /** Unit shown inside the numeric fields, e.g. "%" or "x". */
  valueSuffix?: ReactNode;
}

/** One thumb: the props of the native range input. */
export interface SliderSingleProps
  extends SliderBaseProps, Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  range?: false;
  /** Accessible name of the numeric field; defaults to "<aria-label> value". */
  valueInputLabel?: string;
}

/**
 * Two thumbs on one track (`range`): the value is a `[from, to]` pair and the part between the
 * thumbs is filled. A thumb stops at the other one, so `from <= to` always holds.
 */
export interface SliderRangeProps extends SliderBaseProps {
  range: true;
  min?: number;
  max?: number;
  step?: number;
  /** Controlled `[from, to]`. */
  value?: SliderRangeValue;
  /** Initial `[from, to]` when uncontrolled; defaults to `[min, max]`. */
  defaultValue?: SliderRangeValue;
  onValueChange?: (value: SliderRangeValue) => void;
  disabled?: boolean;
  /** Classes of both native range inputs. */
  className?: string;
  /** Accessible name of the range (the group of both thumbs). */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /**
   * Accessible names of the from and to thumbs; their numeric fields add " value". Defaults to
   * "<aria-label> from" and "<aria-label> to".
   */
  thumbLabels?: readonly [string, string];
}

export type SliderProps = SliderSingleProps | SliderRangeProps;

function percentOf(value: number, min: number, range: number) {
  return Number.isFinite(value) && Number.isFinite(range) && range !== 0
    ? Math.min(100, Math.max(0, ((value - min) / range) * 100))
    : 0;
}

/** Horizontal position inside the track, which is inset by half a thumb on each side. */
function trackPosition(percent: number) {
  return `calc(var(--slider-thumb) / 2 + (100% - var(--slider-thumb)) * ${percent / 100})`;
}

/**
 * Horizontal slider on the native range input, with optional marks and numeric fields. With
 * `range` it has two thumbs on one track (`[from, to]`, each thumb stops at the other). The ref
 * is the native input; for a range, the from thumb.
 */
export const Slider = forwardRef<HTMLInputElement, SliderProps>((props, ref) => {
  const {
    className,
    size,
    direction,
    marks,
    marksClassName,
    containerClassName,
    valueInput = false,
    valueSuffix,
    disabled,
    ...rest
  } = props;
  const minValue = Number(rest.min ?? 0);
  const maxValue = Number(rest.max ?? 100);
  const step = rest.step ?? 1;
  const stepValue = step === "any" ? null : Number(step);
  const range = maxValue - minValue;
  const valueChars = sliderValueChars(minValue, maxValue, stepValue);
  const [uncontrolledValue, setUncontrolledValue] = useState(() =>
    rest.range === true ? minValue : Number(rest.defaultValue ?? minValue),
  );
  const [uncontrolledRange, setUncontrolledRange] = useState<SliderRangeValue>(() =>
    orderedRange(
      rest.range === true ? (rest.defaultValue ?? [minValue, maxValue]) : [minValue, maxValue],
      minValue,
      maxValue,
    ),
  );
  const resolvedDirection = direction ?? "neutral";

  let fillStart = 0;
  let fillEnd = 0;
  let thumbs: ReactNode;
  let fieldBefore: ReactNode = null;
  let fieldAfter: ReactNode = null;
  let groupLabel: string | undefined;
  let groupLabelledBy: string | undefined;

  if (rest.range === true) {
    const current =
      rest.value === undefined ? uncontrolledRange : orderedRange(rest.value, minValue, maxValue);
    const [from, to] = current;
    const name = rest["aria-label"] ?? "Range";
    const [fromLabel, toLabel] = rest.thumbLabels ?? [`${name} from`, `${name} to`];
    const onValueChange = rest.onValueChange;
    // A thumb held at the other one reports nothing; React puts the input back on its value.
    const moveThumb = (thumb: SliderRangeThumb) => (event: ChangeEvent<HTMLInputElement>) => {
      const next = movedRange(current, thumb, Number(event.target.value));
      if (next === null) return;
      setUncontrolledRange(next);
      onValueChange?.(next);
    };
    const changeFrom = moveThumb("from");
    const changeTo = moveThumb("to");
    const fromOnTop = raisedThumb(current, minValue, maxValue) === "from";

    fillStart = percentOf(from, minValue, range);
    fillEnd = percentOf(to, minValue, range);
    groupLabel = rest["aria-label"];
    groupLabelledBy = rest["aria-labelledby"];
    thumbs = (
      <>
        <input
          ref={ref}
          type="range"
          aria-label={fromLabel}
          min={minValue}
          max={maxValue}
          step={step}
          value={from}
          disabled={disabled}
          onChange={changeFrom}
          className={cn(
            sliderInputVariants({
              direction: resolvedDirection,
              position: "flow",
              thumbOnly: true,
              raised: fromOnTop,
            }),
            className,
          )}
        />
        <input
          type="range"
          aria-label={toLabel}
          min={minValue}
          max={maxValue}
          step={step}
          value={to}
          disabled={disabled}
          onChange={changeTo}
          className={cn(
            sliderInputVariants({
              direction: resolvedDirection,
              position: "overlay",
              thumbOnly: true,
              raised: !fromOnTop,
            }),
            className,
          )}
        />
      </>
    );
    if (valueInput) {
      fieldBefore = (
        <SliderValueInput
          value={from}
          min={minValue}
          max={to}
          step={stepValue}
          chars={valueChars}
          disabled={disabled}
          ariaLabel={`${fromLabel} value`}
          suffix={valueSuffix}
          onChange={changeFrom}
        />
      );
      fieldAfter = (
        <SliderValueInput
          value={to}
          min={from}
          max={maxValue}
          step={stepValue}
          chars={valueChars}
          stepOrigin={minValue}
          disabled={disabled}
          ariaLabel={`${toLabel} value`}
          suffix={valueSuffix}
          onChange={changeTo}
        />
      );
    }
  } else {
    const {
      range: _range,
      min,
      max,
      value,
      defaultValue: _defaultValue,
      onChange,
      valueInputLabel,
      ...inputProps
    } = rest;
    const currentValue = value === undefined ? uncontrolledValue : Number(value);
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      setUncontrolledValue(Number(event.target.value));
      onChange?.(event);
    };

    fillEnd = percentOf(currentValue, minValue, range);
    thumbs = (
      <input
        {...inputProps}
        ref={ref}
        type="range"
        min={min ?? minValue}
        max={max ?? maxValue}
        step={step}
        value={currentValue}
        disabled={disabled}
        onChange={handleChange}
        className={cn(sliderInputVariants({ direction: resolvedDirection }), className)}
      />
    );
    if (valueInput) {
      fieldAfter = (
        <SliderValueInput
          value={currentValue}
          min={minValue}
          max={maxValue}
          step={stepValue}
          chars={valueChars}
          disabled={disabled}
          ariaLabel={valueInputLabel ?? `${inputProps["aria-label"] ?? "Slider"} value`}
          suffix={valueSuffix}
          onChange={handleChange}
        />
      );
    }
  }

  return (
    <div
      role={rest.range === true ? "group" : undefined}
      aria-label={groupLabel}
      aria-labelledby={groupLabelledBy}
      className={cn(sliderRootVariants({ size, disabled: Boolean(disabled) }), containerClassName)}
    >
      <div className="flex items-center gap-3">
        {fieldBefore}
        <div className="min-w-0 flex-1">
          <div className="relative">
            <div className={sliderTrackVariants({ size })}>
              <div
                className={sliderFillVariants({ direction: resolvedDirection })}
                style={{ left: `${fillStart}%`, width: `${fillEnd - fillStart}%` }}
              />
              {marks?.map((mark, index) => {
                const position = percentOf(mark.value, minValue, range);
                return (
                  <span
                    key={`${mark.value}-${index}`}
                    className={sliderTickVariants({
                      passed: position >= fillStart && position <= fillEnd,
                      direction: resolvedDirection,
                    })}
                    style={{ left: `${position}%` }}
                  />
                );
              })}
            </div>
            {thumbs}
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
        {fieldAfter}
      </div>
    </div>
  );
});

Slider.displayName = "Slider";
