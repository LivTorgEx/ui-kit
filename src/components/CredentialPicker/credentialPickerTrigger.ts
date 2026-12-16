import type { PickerLineCell } from "../PickerParts/PickerLines";
import type { PickerCell } from "../PickerParts/pickerOptions";
import {
  credentialDetails,
  type CredentialPickerMode,
  type CredentialPickerOption,
  type CredentialPickerTriggerColumn,
} from "./credentialPickerOptions";

/** What the trigger shows: two lines, or one muted line. */
export type CredentialPickerTriggerContent =
  | {
      kind: "lines";
      title: string;
      /** The account's mode, for the marker; a summary has none. */
      mode?: CredentialPickerMode;
      details: string;
      detailCells: PickerLineCell[];
    }
  | { kind: "text"; text: string };

export interface CredentialPickerTriggerInput {
  options: readonly CredentialPickerOption[];
  optionByValue: ReadonlyMap<string, CredentialPickerOption>;
  multiple: boolean;
  /** The selected account values (a single choice has at most one). */
  values: readonly string[];
  triggerColumns: readonly CredentialPickerTriggerColumn[];
  /** Replaces the default trigger cells when given. */
  triggerCells: Readonly<Record<string, PickerCell>> | undefined;
  /** Cells of "All credentials" (multiple, `[]`). */
  allCells: Readonly<Record<string, PickerCell>> | undefined;
  placeholder: string;
  noOptionsText: string;
  unavailableText: string;
}

/** Line 2: the details with the plain trigger cells, then the labeled ones in their tone. */
function triggerLine(
  base: string,
  triggerColumns: readonly CredentialPickerTriggerColumn[],
  cells: Readonly<Record<string, PickerCell>> | undefined,
): { details: string; detailCells: PickerLineCell[] } {
  const plain: string[] = [];
  const detailCells: PickerLineCell[] = [];
  for (const column of triggerColumns) {
    const cell = cells?.[column.id];
    if (!cell) continue;
    if (column.label === undefined) plain.push(cell.display);
    else {
      detailCells.push({
        key: column.id,
        text: `${column.label} ${cell.display}`,
        tone: cell.tone ?? "muted",
      });
    }
  }
  return { details: [base, ...plain].join(" · "), detailCells };
}

/**
 * The trigger content of a selection: one account (with `triggerCells` or its own cells),
 * "All credentials" (with `triggerCells` or `allCells`) or "N credentials" (with `triggerCells`),
 * or one muted line: the placeholder, `noOptionsText` without options, or `unavailableText` for
 * a single value missing from the options.
 */
export function credentialPickerTrigger({
  options,
  optionByValue,
  multiple,
  values,
  triggerColumns,
  triggerCells,
  allCells,
  placeholder,
  noOptionsText,
  unavailableText,
}: CredentialPickerTriggerInput): CredentialPickerTriggerContent {
  const shown = values.length === 1 ? optionByValue.get(values[0]) : undefined;
  if (shown) {
    return {
      kind: "lines",
      title: shown.label,
      mode: shown.mode,
      ...triggerLine(credentialDetails(shown), triggerColumns, triggerCells ?? shown.cells),
    };
  }
  if (!multiple) {
    if (values.length) return { kind: "text", text: unavailableText };
    return { kind: "text", text: options.length ? placeholder : noOptionsText };
  }
  if (!options.length) return { kind: "text", text: noOptionsText };
  if (!values.length) {
    return {
      kind: "lines",
      title: "All credentials",
      ...triggerLine(`${options.length} accounts`, triggerColumns, triggerCells ?? allCells),
    };
  }
  const found = [...new Set(values)].filter((value) => optionByValue.has(value)).length;
  return {
    kind: "lines",
    title: `${values.length} credentials`,
    ...triggerLine(`${found} accounts`, triggerColumns, triggerCells),
  };
}
