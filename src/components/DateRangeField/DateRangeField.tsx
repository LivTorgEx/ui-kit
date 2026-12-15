"use client";

import { useId, useState, type ReactNode } from "react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useNow } from "../../hooks/useNow";
import { cn } from "../../utils/cn";
import { Button, type ButtonSize } from "../Button/Button";
import { menuContentVariants } from "../DropdownMenu/menuVariants";
import { FieldWrapper } from "../Field/FieldWrapper";
import type { FieldSize } from "../Field/_base";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { DateRangeCustomForm } from "./DateRangeCustomForm";
import { DateRangePresetList } from "./DateRangePresetList";
import {
  DATE_RANGE_PRESETS,
  DEFAULT_DATE_RANGE_PRESETS,
  DEFAULT_DATE_RANGE_PRESET_LABELS,
  formatDateRange,
  formatIsoDate,
  resolveDateRangePreset,
  todayInTimeZone,
  type DateRange,
  type DateRangeBounds,
  type DateRangeBuiltInPreset,
  type DateRangeCustomPreset,
  type DateRangePreset,
  type DateRangeValue,
} from "./dateRange";
import { dateRangePopoverVariants } from "./dateRangeFieldVariants";

export interface DateRangeFieldProps<P extends string = never> {
  value: DateRangeValue<P>;
  onChange: (value: DateRangeValue<P>) => void;
  /**
   * Built-in presets in list order. Defaults to today, last 7, 30 and 90 days, this month and
   * last month. Pass `[]` to list only `customPresets`.
   */
  presets?: readonly DateRangeBuiltInPreset[];
  /** App presets listed after the built-in ones, for example "Last 12 weeks". */
  customPresets?: readonly DateRangeCustomPreset<P>[];
  /** Shows From and To inputs for a custom range under the presets. */
  allowCustom?: boolean;
  /** Earliest date of a custom range ("YYYY-MM-DD"). */
  min?: string;
  /** Latest date of a custom range ("YYYY-MM-DD"). Defaults to today in `timeZone`. */
  max?: string;
  /** IANA time zone that decides "today" for presets and the default `max`. */
  timeZone?: string;
  label?: ReactNode;
  /** Accessible name when there is no visible `label`. */
  ariaLabel?: string;
  fieldSize?: FieldSize;
  disabled?: boolean;
  /** Overrides preset names; `custom` names the custom range section. */
  presetLabels?: Partial<Record<DateRangePreset, string>>;
  /** Locale of the formatted dates on the trigger and in error messages. */
  locale?: string;
  fromLabel?: string;
  toLabel?: string;
  applyLabel?: string;
  /** Error under To when the end date is before the start date. */
  orderErrorText?: string;
  /** Error under a date outside `min` and `max`. */
  boundsErrorText?: (bounds: DateRangeBounds) => string;
}

interface PresetOption<Id extends string> {
  id: Id;
  label: string;
  resolve: (now: Date) => DateRange;
}

const buttonSizes: Record<FieldSize, ButtonSize> = { md: "md", sm: "sm", xs: "xs" };
const listSizes: Record<FieldSize, "default" | "compact"> = {
  md: "default",
  sm: "compact",
  xs: "compact",
};

/**
 * Date range picker: a button that opens a popover with a preset `listbox` and, with
 * `allowCustom`, From and To date inputs. The button shows the preset name, or the dates of a
 * custom range. Dates are "YYYY-MM-DD" calendar dates, both inclusive; presets resolve from
 * today in `timeZone` when picked. Keyboard: Enter or Space opens and focuses the selected
 * preset (the From input for a custom range); ArrowUp/ArrowDown, Home and End move; Enter or
 * Space picks; Tab reaches the date inputs, where Enter applies; Esc closes and returns focus to
 * the button.
 */
export function DateRangeField<P extends string = never>({
  value,
  onChange,
  presets = DEFAULT_DATE_RANGE_PRESETS,
  customPresets = [],
  allowCustom = true,
  min,
  max,
  timeZone = "UTC",
  label,
  ariaLabel = "Date range",
  fieldSize = "sm",
  disabled = false,
  presetLabels,
  locale = "en",
  fromLabel = "From",
  toLabel = "To",
  applyLabel = "Apply",
  orderErrorText = "The end date is before the start date.",
  boundsErrorText,
}: DateRangeFieldProps<P>) {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const nameId = `${generatedId}-name`;
  const valueTextId = `${generatedId}-value`;
  const hasLabel = Boolean(label);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange>({ from: value.from, to: value.to });
  const nowMs = useNow(open);
  const bounds: DateRangeBounds = {
    min,
    max: max ?? todayInTimeZone(new Date(nowMs), timeZone),
  };

  const presetLabel = (preset: DateRangePreset) =>
    presetLabels?.[preset] ?? DEFAULT_DATE_RANGE_PRESET_LABELS[preset];

  const options: PresetOption<DateRangeBuiltInPreset | P>[] = [
    ...presets.map((preset) => ({
      id: preset,
      label: presetLabel(preset),
      resolve: (now: Date) => resolveDateRangePreset(preset, now, timeZone),
    })),
    ...customPresets.map((preset) => ({
      id: preset.id,
      label: preset.label,
      resolve: () => preset.range,
    })),
  ];

  const describeValue = (): string => {
    if (value.preset === "custom") return formatDateRange(value, locale);
    const customPreset = customPresets.find((preset) => preset.id === value.preset);
    if (customPreset !== undefined) return customPreset.label;
    const builtIn = DATE_RANGE_PRESETS.find((preset) => preset === value.preset);
    return builtIn !== undefined ? presetLabel(builtIn) : formatDateRange(value, locale);
  };

  const changeOpen = (next: boolean) => {
    // Each opening starts the custom inputs from the current value.
    if (next) setDraft({ from: value.from, to: value.to });
    setOpen(next);
  };

  const focusInitial = (container: HTMLElement) => {
    const target =
      (value.preset === "custom" ? container.querySelector<HTMLElement>("input") : null) ??
      container.querySelector<HTMLElement>('[role="option"][aria-selected="true"]') ??
      container.querySelector<HTMLElement>('[role="option"], input');
    target?.focus();
  };

  return (
    <FieldWrapper label={label} labelId={hasLabel ? labelId : undefined} fieldSize={fieldSize}>
      {hasLabel ? null : (
        <span id={nameId} hidden>
          {ariaLabel}
        </span>
      )}
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="secondary"
            size={buttonSizes[fieldSize]}
            disabled={disabled}
            aria-labelledby={`${hasLabel ? labelId : nameId} ${valueTextId}`}
            className="max-w-full gap-2"
          >
            <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            <span id={valueTextId} className="min-w-0 truncate">
              {describeValue()}
            </span>
            <ChevronDown aria-hidden="true" className="h-3 w-3 shrink-0" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-labelledby={hasLabel ? labelId : undefined}
          aria-label={hasLabel ? undefined : ariaLabel}
          className={cn(
            menuContentVariants({ size: listSizes[fieldSize] }),
            dateRangePopoverVariants(),
          )}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            if (event.currentTarget instanceof HTMLElement) focusInitial(event.currentTarget);
          }}
        >
          {options.length > 0 ? (
            <DateRangePresetList
              options={options}
              selectedId={value.preset}
              ariaLabelledBy={hasLabel ? labelId : undefined}
              ariaLabel={hasLabel ? undefined : ariaLabel}
              size={listSizes[fieldSize]}
              onSelect={(option) => {
                onChange({ preset: option.id, ...option.resolve(new Date()) });
                setOpen(false);
              }}
            />
          ) : null}
          {allowCustom ? (
            <DateRangeCustomForm
              draft={draft}
              onDraftChange={setDraft}
              onApply={(range) => {
                onChange({ preset: "custom", from: range.from, to: range.to });
                setOpen(false);
              }}
              bounds={bounds}
              legend={presetLabel("custom")}
              fromLabel={fromLabel}
              toLabel={toLabel}
              applyLabel={applyLabel}
              orderErrorText={orderErrorText}
              boundsErrorText={
                boundsErrorText ??
                (({ min: start, max: end }) =>
                  start === undefined
                    ? `Pick a date up to ${formatIsoDate(end, locale)}.`
                    : `Pick a date from ${formatIsoDate(start, locale)} to ${formatIsoDate(end, locale)}.`)
              }
              separated={options.length > 0}
            />
          ) : null}
        </PopoverContent>
      </Popover>
    </FieldWrapper>
  );
}
