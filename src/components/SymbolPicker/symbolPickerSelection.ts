import { distinctFacets } from "../PickerParts/pickerOptions";
import { optionDetails, type SymbolPickerOption } from "./symbolPickerOptions";

/** The trigger's two lines; `null` shows the placeholder. */
export interface SymbolPickerSelectionLines {
  title: string;
  details?: string;
}

export interface SymbolPickerSelectionInput {
  options: readonly SymbolPickerOption[];
  optionByValue: ReadonlyMap<string, SymbolPickerOption>;
  multiple: boolean;
  /** The selected market values (a single choice has at most one). */
  values: readonly string[];
  /** Multiple choice: `[]` is "All markets". */
  emptyMeansAll: boolean;
}

/**
 * The trigger lines of a selection: one market (a value missing from the options shows as is),
 * "All markets" or "N markets", or `null` for the placeholder.
 */
export function selectionLines({
  options,
  optionByValue,
  multiple,
  values,
  emptyMeansAll,
}: SymbolPickerSelectionInput): SymbolPickerSelectionLines | null {
  if (values.length === 1) {
    const [value] = values;
    const option = optionByValue.get(value);
    return option ? { title: option.label, details: optionDetails(option) } : { title: value };
  }
  if (!multiple) return null;
  if (values.length === 0) {
    return emptyMeansAll ? { title: "All markets", details: `${options.length} available` } : null;
  }
  const providers = distinctFacets(
    values.flatMap((value) => {
      const option = optionByValue.get(value);
      return option ? [option] : [];
    }),
    (option) => option.provider,
  );
  return {
    title: `${values.length} markets`,
    details: providers.length
      ? providers.map((provider) => provider.label).join(" · ")
      : `${options.length} available`,
  };
}
