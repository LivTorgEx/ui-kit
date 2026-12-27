import type {
  PickerCell,
  PickerCellTone,
  PickerColumn,
  PickerFacetOption,
} from "../PickerParts/pickerOptions";

/** One facet choice (a provider or an instrument type): an opaque value and its display label. */
export type SymbolPickerFacetOption = PickerFacetOption;

/** Text tone of a caller column cell. */
export type SymbolPickerCellTone = PickerCellTone;

/** One caller column of the market table, for example "Last price". */
export type SymbolPickerColumn = PickerColumn;

/** One cell of a caller column. */
export type SymbolPickerCell = PickerCell;

/** One market in a `SymbolPicker`. */
export interface SymbolPickerOption {
  /** Opaque market value (for example a symbol key); compared exactly, never parsed. */
  value: string;
  /** Market label (line 1), shown exactly as given. */
  label: string;
  /**
   * What the market is, for example "Bitcoin / Tether perpetual": line 2 of the dialog rows
   * (before the type tag), and part of the search text. Shown exactly as given.
   */
  description?: string;
  /** The market's provider (line 2 and the provider pane). */
  provider: SymbolPickerFacetOption;
  /** The market's instrument type (line 2 and the type tabs). */
  instType: SymbolPickerFacetOption;
  /** The row shows but cannot be selected. */
  disabled?: boolean;
  /** Cells of the caller `columns`, keyed by column id. A missing cell shows "—". */
  cells?: Readonly<Record<string, SymbolPickerCell>>;
}

/** Line 2 of a market: "<provider label> · <instrument type label>". */
export function optionDetails(option: SymbolPickerOption): string {
  return `${option.provider.label} · ${option.instType.label}`;
}

/** Lower-cased text the user search matches against: the labels, the description and the value. */
export function optionSearchText(option: SymbolPickerOption): string {
  return [
    option.label,
    option.description ?? "",
    option.provider.label,
    option.instType.label,
    option.value,
  ]
    .join(" ")
    .toLowerCase();
}

/**
 * Where the picker opens: `popover` under its trigger, or `dialog`, a modal symbol search (full
 * screen on small screens).
 */
export type SymbolPickerPresentation = "popover" | "dialog";
