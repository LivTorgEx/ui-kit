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
  disabled?: boolean;
  ariaLabel: string;
  suffix?: ReactNode;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function isOnStep(value: number, min: number, step: number | null) {
  if (step === null || !Number.isFinite(step) || step <= 0) return true;
  const steps = (value - min) / step;
  return Math.abs(steps - Math.round(steps)) < 1e-9;
}

/** Numeric field paired with a slider; forwards only in-range, on-step values. */
export function SliderValueInput({
  value,
  min,
  max,
  step,
  disabled,
  ariaLabel,
  suffix,
  onChange,
}: SliderValueInputProps) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <InputGroup size="xs" variant="trading" className="w-20 shrink-0">
      <TextField
        type="number"
        inputMode="decimal"
        aria-label={ariaLabel}
        min={min}
        max={max}
        step={step ?? "any"}
        disabled={disabled}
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
            isOnStep(parsed, min, step)
          ) {
            onChange(event);
          }
        }}
        onBlur={() => setDraft(null)}
      />
      {suffix != null ? (
        <InputGroupAddon position="end" size="xs">
          {suffix}
        </InputGroupAddon>
      ) : null}
    </InputGroup>
  );
}
