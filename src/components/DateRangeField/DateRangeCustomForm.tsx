"use client";

import type { FormEvent, ReactNode } from "react";
import { Button } from "../Button/Button";
import { TextField } from "../Field/TextField";
import { isIsoDate, type DateRange, type DateRangeBounds } from "./dateRange";
import { dateRangeCustomFormVariants } from "./dateRangeFieldVariants";

export interface DateRangeCustomFormProps {
  draft: DateRange;
  onDraftChange: (draft: DateRange) => void;
  onApply: (range: DateRange) => void;
  bounds: DateRangeBounds;
  legend: ReactNode;
  fromLabel: string;
  toLabel: string;
  applyLabel: string;
  orderErrorText: string;
  boundsErrorText: (bounds: DateRangeBounds) => string;
  /** Draws a hairline above the form (when presets are listed above it). */
  separated: boolean;
}

interface DraftCheck {
  fromError?: string;
  toError?: string;
  valid: boolean;
}

function outOfBounds(value: string, { min, max }: DateRangeBounds): boolean {
  return (min !== undefined && value < min) || value > max;
}

function checkDraft(
  { from, to }: DateRange,
  bounds: DateRangeBounds,
  orderErrorText: string,
  boundsErrorText: (bounds: DateRangeBounds) => string,
): DraftCheck {
  const fromValid = isIsoDate(from);
  const toValid = isIsoDate(to);
  const fromError = fromValid && outOfBounds(from, bounds) ? boundsErrorText(bounds) : undefined;
  const toError =
    toValid && outOfBounds(to, bounds)
      ? boundsErrorText(bounds)
      : fromValid && toValid && from > to
        ? orderErrorText
        : undefined;
  return {
    fromError,
    toError,
    valid: fromValid && toValid && fromError === undefined && toError === undefined,
  };
}

/**
 * Internal to `DateRangeField`: From and To date inputs with an Apply button. Apply is disabled
 * until both dates are set, in bounds and in order; the inputs show what is wrong. Enter in an
 * input applies.
 */
export function DateRangeCustomForm({
  draft,
  onDraftChange,
  onApply,
  bounds,
  legend,
  fromLabel,
  toLabel,
  applyLabel,
  orderErrorText,
  boundsErrorText,
  separated,
}: DateRangeCustomFormProps) {
  const check = checkDraft(draft, bounds, orderErrorText, boundsErrorText);

  return (
    <form
      noValidate
      className={dateRangeCustomFormVariants({ separated })}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        // The popover is portaled, but React events still bubble to forms around the field.
        event.stopPropagation();
        if (check.valid) onApply(draft);
      }}
    >
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 p-0 text-xs font-medium text-gray-400">{legend}</legend>
        <div className="grid grid-cols-2 gap-2">
          <TextField
            type="date"
            fieldSize="sm"
            label={fromLabel}
            value={draft.from}
            min={bounds.min}
            max={bounds.max}
            error={check.fromError}
            onChange={(event) => onDraftChange({ ...draft, from: event.target.value })}
          />
          <TextField
            type="date"
            fieldSize="sm"
            label={toLabel}
            value={draft.to}
            min={bounds.min}
            max={bounds.max}
            error={check.toError}
            onChange={(event) => onDraftChange({ ...draft, to: event.target.value })}
          />
        </div>
        <div className="mt-3 flex justify-end">
          <Button type="submit" variant="primary" size="xs" disabled={!check.valid}>
            {applyLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}
