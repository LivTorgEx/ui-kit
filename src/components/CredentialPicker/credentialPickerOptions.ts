import type {
  PickerCell,
  PickerCellTone,
  PickerColumn,
  PickerFacetOption,
} from "../PickerParts/pickerOptions";

/** A provider: an opaque value and its display label. */
export type CredentialPickerFacetOption = PickerFacetOption;

/** Text tone of a caller column cell. */
export type CredentialPickerCellTone = PickerCellTone;

/** One caller column of the account table, for example "Equity". */
export type CredentialPickerColumn = PickerColumn;

/** One cell of a caller column. */
export type CredentialPickerCell = PickerCell;

/** Account mode: `demo` accounts carry a marker before the name; `live` ones carry none. */
export type CredentialPickerMode = "live" | "demo";

/** One account (credential) in a `CredentialPicker`. */
export interface CredentialPickerOption {
  /** Opaque credential value (for example an id); compared exactly, never parsed. */
  value: string;
  /** Account name (line 1), shown exactly as given. */
  label: string;
  /** The account's provider (line 2 and the provider pane). */
  provider: CredentialPickerFacetOption;
  /** Account mode (the marker and the mode tabs). */
  mode: CredentialPickerMode;
  /**
   * Extra line 2 text after the provider, shown exactly as given, for example an account scope or
   * "Disabled".
   */
  detail?: string;
  /** The row shows but cannot be selected. */
  disabled?: boolean;
  /** Cells of the caller `columns`, keyed by column id. A missing cell shows "—" and sorts last. */
  cells?: Readonly<Record<string, CredentialPickerCell>>;
}

/**
 * Where the trigger shows its `triggerColumns` cells. `inline`: after line 2's details.
 * `side`: a right-aligned value column after the name and details, one value per line in column
 * order, without labels; the values never truncate (the name and details do).
 */
export type CredentialPickerTriggerLayout = "inline" | "side";

/** One trigger cell: on line 2 (`inline` layout) or one line of the value column (`side`). */
export interface CredentialPickerTriggerColumn {
  /**
   * Column id of the cell in the shown cells; compared exactly. A missing cell is left out
   * (`inline`).
   */
  id: string;
  /**
   * Without a label the value joins line 2's muted details ("Provider · Scope · 1,234 USDT").
   * With one it follows as " · <label> <value>" in the cell's tone (muted without a tone).
   * The `side` layout shows the value alone, in the cell's tone; a missing cell shows a muted "—".
   */
  label?: string;
}

/** The mode tabs' order and labels. */
export const CREDENTIAL_PICKER_MODES: readonly { value: CredentialPickerMode; label: string }[] = [
  { value: "live", label: "Live" },
  { value: "demo", label: "Demo" },
];

/** Line 2 of an account: "<provider label> · <detail>". */
export function credentialDetails(option: CredentialPickerOption): string {
  return option.detail ? `${option.provider.label} · ${option.detail}` : option.provider.label;
}

/** Lower-cased text the user search matches against: the labels, the detail and the value. */
export function credentialSearchText(option: CredentialPickerOption): string {
  return [option.label, option.provider.label, option.detail ?? "", option.value]
    .join(" ")
    .toLowerCase();
}
