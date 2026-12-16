import type { PickerLineCell } from "../PickerParts/PickerLines";
import type { PickerCell } from "../PickerParts/pickerOptions";
import {
  credentialDetails,
  type CredentialPickerMode,
  type CredentialPickerOption,
  type CredentialPickerTriggerColumn,
  type CredentialPickerTriggerLayout,
} from "./credentialPickerOptions";

/** What the trigger shows: two lines, or one muted line. */
export type CredentialPickerTriggerContent =
  | {
      kind: "lines";
      title: string;
      /** The account's mode, for the marker; a summary has none. */
      mode?: CredentialPickerMode;
      details: string;
      /** The labeled cells after line 2's details (`inline` layout). */
      detailCells: PickerLineCell[];
      /** One value per trigger column for the value column (`side` layout). */
      valueCells: PickerLineCell[];
    }
  | { kind: "text"; text: string };

export interface CredentialPickerTriggerInput {
  options: readonly CredentialPickerOption[];
  optionByValue: ReadonlyMap<string, CredentialPickerOption>;
  multiple: boolean;
  /** The selected account values (a single choice has at most one). */
  values: readonly string[];
  triggerColumns: readonly CredentialPickerTriggerColumn[];
  /** Where the trigger cells go: line 2 (`inline`) or the value column (`side`). */
  triggerLayout: CredentialPickerTriggerLayout;
  /** Replaces the default trigger cells when given. */
  triggerCells: Readonly<Record<string, PickerCell>> | undefined;
  /** Cells of "All credentials" (multiple, `[]`). */
  allCells: Readonly<Record<string, PickerCell>> | undefined;
  placeholder: string;
  noOptionsText: string;
  unavailableText: string;
}

type TriggerLine = { details: string; detailCells: PickerLineCell[]; valueCells: PickerLineCell[] };

/**
 * `inline`: line 2 is the details with the plain trigger cells, then the labeled ones in their
 * tone. `side`: line 2 is the details alone, and every trigger column is a value (no label) as
 * in the list rows: the cell in its tone (`default` without one), or a muted "—" when missing.
 */
function triggerLine(
  base: string,
  triggerColumns: readonly CredentialPickerTriggerColumn[],
  triggerLayout: CredentialPickerTriggerLayout,
  cells: Readonly<Record<string, PickerCell>> | undefined,
): TriggerLine {
  if (triggerLayout === "side") {
    return {
      details: base,
      detailCells: [],
      valueCells: triggerColumns.map((column) => {
        const cell = cells?.[column.id];
        return cell
          ? { key: column.id, text: cell.display, tone: cell.tone ?? "default" }
          : { key: column.id, text: "—", tone: "muted" };
      }),
    };
  }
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
  return { details: [base, ...plain].join(" · "), detailCells, valueCells: [] };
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
  triggerLayout,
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
      ...triggerLine(
        credentialDetails(shown),
        triggerColumns,
        triggerLayout,
        triggerCells ?? shown.cells,
      ),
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
      ...triggerLine(
        `${options.length} accounts`,
        triggerColumns,
        triggerLayout,
        triggerCells ?? allCells,
      ),
    };
  }
  const found = [...new Set(values)].filter((value) => optionByValue.has(value)).length;
  return {
    kind: "lines",
    title: `${values.length} credentials`,
    ...triggerLine(`${found} accounts`, triggerColumns, triggerLayout, triggerCells),
  };
}
