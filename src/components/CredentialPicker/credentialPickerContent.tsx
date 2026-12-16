import { cellAriaParts, type PickerCell, type PickerColumn } from "../PickerParts/pickerOptions";
import type { PickerItemContent } from "../PickerParts/PickerList";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import { credentialDetails, type CredentialPickerOption } from "./credentialPickerOptions";
import { CredentialPickerModeMarker } from "./CredentialPickerModeMarker";

export interface CredentialPickerContentInput {
  /** Selected account values. */
  selectedValues: ReadonlySet<string>;
  /** The "All credentials" row is selected (`[]`). */
  allSelected: boolean;
  /** Account count for the "All credentials" row. */
  optionCount: number;
  /** Cells of the "All credentials" row. */
  allCells: Readonly<Record<string, PickerCell>> | undefined;
  columns: readonly PickerColumn[];
}

/** What a `CredentialPicker` list row shows: "All credentials" or an account. */
export function credentialPickerContent(
  row: PickerItemRow<CredentialPickerOption>,
  { selectedValues, allSelected, optionCount, allCells, columns }: CredentialPickerContentInput,
): PickerItemContent {
  switch (row.kind) {
    // `CredentialPicker` builds no "None" row; both leading kinds read as "All credentials".
    case "all":
    case "none": {
      const details = `${optionCount} accounts`;
      return {
        title: "All credentials",
        details,
        ariaLabel: ["All credentials", details, ...cellAriaParts(columns, allCells)].join(", "),
        selected: allSelected,
        cells: allCells,
      };
    }
    case "option": {
      const { option } = row;
      const details = credentialDetails(option);
      return {
        title: option.label,
        marker: <CredentialPickerModeMarker mode={option.mode} />,
        details,
        ariaLabel: [
          option.label,
          ...(option.mode === "demo" ? ["Demo account"] : []),
          details,
          ...cellAriaParts(columns, option.cells),
        ].join(", "),
        selected: selectedValues.has(option.value),
        disabled: option.disabled,
        cells: option.cells,
      };
    }
  }
}
