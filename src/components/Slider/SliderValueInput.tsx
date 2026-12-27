import { useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { InputGroup } from "../Field/InputGroup";
import { InputGroupAddon } from "../Field/InputGroupAddon";
import { TextField } from "../Field/TextField";

export interface SliderValueInputProps {
  value: number;
  min: number;
  max: number;
  step: number | null;
  /**
   * Value the steps count from; defaults to `min`. A range slider's upper field passes the
   * slider minimum, because its own `min` is the lower thumb.
   */
  stepOrigin?: number;
  /** Characters of the slider's longest value (`sliderValueChars`); the number is that wide. */
  chars: number;
  disabled?: boolean;
  ariaLabel: string;
  suffix?: ReactNode;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

/** Fewest characters a field holds, so sliders with one- to three-digit bounds line up. */
const MIN_VALUE_CHARS = 3;

/**
 * Room of the number field beside its digits: the side padding of the kit field (2 × 0.625rem),
 * the browser's spin buttons of a number input (1rem) and the field's two 1px borders.
 */
const VALUE_FIELD_ROOM = "2.25rem + 2px";

/**
 * Characters of the longest value a slider takes: its bounds written with the step's decimals
 * (a minus sign included), at least `MIN_VALUE_CHARS`.
 */
export function sliderValueChars(min: number, max: number, step: number | null): number {
  const fraction = step === null || !Number.isFinite(step) ? undefined : String(step).split(".")[1];
  const decimals = fraction === undefined ? 0 : fraction.length;
  return Math.max(MIN_VALUE_CHARS, min.toFixed(decimals).length, max.toFixed(decimals).length);
}

function isOnStep(value: number, origin: number, step: number | null) {
  if (step === null || !Number.isFinite(step) || step <= 0) return true;
  const steps = (value - origin) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

/**
 * Numeric field paired with a slider; forwards only in-range, on-step values. The number is
 * `chars` digits wide and the suffix adds its own width, so the suffix never covers digits.
 */
export function SliderValueInput({
  value,
  min,
  max,
  step,
  stepOrigin,
  chars,
  disabled,
  ariaLabel,
  suffix,
  onChange,
}: SliderValueInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <InputGroup variant="trading" className="w-max shrink-0">
      <TextField
        type="number"
        inputMode="decimal"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step ?? "any"}
        disabled={disabled}
        // `ch` is a digit of the field's monospaced font.
        style={{ width: `calc(${chars}ch + ${VALUE_FIELD_ROOM})` }}
        value={draft ?? String(value)}
        onChange={(event) => {
          const next = event.target.value;
          setDraft(next);
          const parsed = Number(next);
          if (
            next.trim() !== "" &&
            Number.isFinite(parsed) &&
            parsed >= min &&
            parsed <= max &&
            isOnStep(parsed, stepOrigin ?? min, step)
          ) {
            onChange(event);
          }
        }}
        onBlur={() => setDraft(null)}
      />
      {suffix != null ? <InputGroupAddon position="end">{suffix}</InputGroupAddon> : null}
    </InputGroup>
  );
}
