import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { symbolPickerChipBarVariants } from "./symbolPickerVariants";

/** One filter chip. */
export interface SymbolPickerChip {
  /** React key, unique in the bar. */
  key: string;
  label: ReactNode;
  selected: boolean;
  onSelect: () => void;
}

export interface SymbolPickerChipBarProps {
  /** Accessible name of the chip group, for example "Instrument type". */
  ariaLabel: string;
  chips: readonly SymbolPickerChip[];
}

/**
 * A row of filter chips in the symbol-search dialog (instrument types, providers): one chip is
 * selected (`aria-pressed`); the row scrolls sideways when it does not fit.
 */
export function SymbolPickerChipBar({ ariaLabel, chips }: SymbolPickerChipBarProps) {
  return (
    <div role="group" aria-label={ariaLabel} className={symbolPickerChipBarVariants()}>
      {chips.map((chip) => (
        <Button
          key={chip.key}
          type="button"
          size="xs"
          rounded="md"
          variant={chip.selected ? "tab-pill-selected" : "tab-pill"}
          aria-pressed={chip.selected}
          onClick={chip.onSelect}
        >
          {chip.label}
        </Button>
      ))}
    </div>
  );
}
