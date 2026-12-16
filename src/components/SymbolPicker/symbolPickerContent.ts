import { cellAriaParts, type PickerColumn } from "../PickerParts/pickerOptions";
import type { PickerItemContent } from "../PickerParts/PickerList";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import { optionDetails, type SymbolPickerOption } from "./symbolPickerOptions";

export interface SymbolPickerContentInput {
  /** Selected market values. */
  selectedValues: ReadonlySet<string>;
  /** The "All markets" or "None" row is selected (`[]` or `null`). */
  leadingSelected: boolean;
  /** Market count for the "All markets" row. */
  optionCount: number;
  /** Text of the "None" row. */
  placeholder: string;
  favoriteValues: ReadonlySet<string>;
  /** Enables the star toggles. */
  onToggleFavorite?: (value: string) => void;
  columns: readonly PickerColumn[];
}

/** The accessible name of a market row: labels, favorite state and the caller cells. */
function optionAriaLabel(
  option: SymbolPickerOption,
  favorite: boolean,
  columns: readonly PickerColumn[],
): string {
  return [
    option.label,
    optionDetails(option),
    ...(favorite ? ["favorite"] : []),
    ...cellAriaParts(columns, option.cells),
  ].join(", ");
}

/** What a `SymbolPicker` list row shows: "All markets", "None" or a market. */
export function symbolPickerContent(
  row: PickerItemRow<SymbolPickerOption>,
  {
    selectedValues,
    leadingSelected,
    optionCount,
    placeholder,
    favoriteValues,
    onToggleFavorite,
    columns,
  }: SymbolPickerContentInput,
): PickerItemContent {
  switch (row.kind) {
    case "all":
      return {
        title: "All markets",
        details: `${optionCount} available`,
        ariaLabel: `All markets, ${optionCount} available`,
        selected: leadingSelected,
        noCells: true,
      };
    case "none":
      return {
        title: placeholder,
        ariaLabel: placeholder,
        selected: leadingSelected,
        muted: true,
        noCells: true,
      };
    case "option": {
      const { option } = row;
      const favorite = favoriteValues.has(option.value);
      return {
        title: option.label,
        details: optionDetails(option),
        ariaLabel: optionAriaLabel(option, onToggleFavorite !== undefined && favorite, columns),
        selected: selectedValues.has(option.value),
        disabled: option.disabled,
        favorite: onToggleFavorite
          ? {
              active: favorite,
              ariaLabel: `Favorite ${option.label}, ${optionDetails(option)}`,
              onToggle: () => onToggleFavorite(option.value),
            }
          : undefined,
        cells: option.cells,
      };
    }
  }
}
