import type { PickerOptionBase } from "../PickerParts/pickerOptions";
import {
  pickerSection,
  resolveValues,
  type PickerItemRow,
  type PickerRow,
} from "../PickerParts/pickerRows";
import type { SymbolPickerOption } from "./symbolPickerOptions";
import type { SymbolPickerListRow } from "./symbolPickerView";

/** One market row of the list. */
export interface SymbolPickerListItem extends PickerOptionBase {
  /** Key of the row, unique in the list (a market can show under "Recent symbols" too). */
  key: string;
  option: SymbolPickerOption;
  /**
   * Dialog: the other markets with the same label and instrument type (on other providers),
   * listed under the row's "+N". Empty for a nested row and for a market without them.
   */
  others: readonly SymbolPickerOption[];
  /** The "+N" rows show. */
  expanded: boolean;
  /** A market listed under another row's "+N". */
  nested: boolean;
}

/** One row of the list: a heading, "All markets", "None" or a market. */
export type SymbolPickerItemRow = PickerRow<SymbolPickerListItem>;

/** The "All markets" (multiple) or "None" (clearable single) row before the markets. */
export type SymbolPickerLeadingRow = { kind: "all" } | { kind: "none" };

/** Key of the section of "Recent symbols" in the dialog. */
const RECENT_SECTION = "recent-symbols";

function listItem(
  option: SymbolPickerOption,
  key: string,
  others: readonly SymbolPickerOption[],
  expanded: boolean,
  nested: boolean,
): SymbolPickerListItem {
  return {
    value: option.value,
    label: option.label,
    provider: option.provider,
    disabled: option.disabled,
    cells: option.cells,
    key,
    option,
    others,
    expanded,
    nested,
  };
}

/** The picked row as a `SymbolPicker` row (the market itself instead of the list item). */
export function pickedRow(
  row: PickerItemRow<SymbolPickerListItem>,
): PickerItemRow<SymbolPickerOption> {
  switch (row.kind) {
    case "all":
    case "none":
      return row;
    case "option":
      return { kind: "option", option: row.option.option };
  }
}

/** The popover list: the view's rows, one item per market. */
export function popoverListRows(rows: readonly SymbolPickerListRow[]): SymbolPickerItemRow[] {
  return rows.map((row) => {
    switch (row.kind) {
      case "heading":
      case "all":
      case "none":
        return row;
      case "option":
        return {
          kind: "option",
          option: listItem(row.option, row.option.value, [], false, false),
        };
    }
  });
}

export interface SymbolPickerDialogRowsInput {
  /** The view's rows (`buildSymbolPickerView`). */
  rows: readonly SymbolPickerListRow[];
  /** Markets listed first under "Recent symbols"; `[]` shows no such section. */
  recents: readonly SymbolPickerOption[];
  /** The selected market values: a group with a selected market under its "+N" starts expanded. */
  selectedValues: ReadonlySet<string>;
  /** The groups whose "+N" the user toggled (`SymbolPickerListItem.key` of the group's row). */
  toggledGroups: ReadonlySet<string>;
}

/** Same market on other providers: equal label (exact) and equal instrument type value. */
function groupKeyOf(option: SymbolPickerOption): string {
  return `${option.label}\u0000${option.instType.value}`;
}

/** The markets of one section in display order, grouped by `groupKeyOf` in first-seen order. */
function sectionGroups(options: readonly SymbolPickerOption[]): SymbolPickerOption[][] {
  const groups = new Map<string, SymbolPickerOption[]>();
  for (const option of options) {
    const key = groupKeyOf(option);
    const group = groups.get(key);
    if (group) group.push(option);
    else groups.set(key, [option]);
  }
  return [...groups.values()];
}

/**
 * The dialog list: "Recent symbols" first (when given), then the view's sections. Inside a
 * section the markets with the same label and instrument type (the same market on several
 * providers) share one row, the first in display order, whose "+N" lists the others as nested
 * rows while expanded. A group with a selected market under its "+N" starts expanded; a toggle
 * flips that.
 */
export function dialogListRows({
  rows,
  recents,
  selectedValues,
  toggledGroups,
}: SymbolPickerDialogRowsInput): SymbolPickerItemRow[] {
  const result: SymbolPickerItemRow[] = pickerSection(
    RECENT_SECTION,
    "Recent symbols",
    recents.map((option) => ({
      kind: "option",
      option: listItem(option, `${RECENT_SECTION}:${option.value}`, [], false, false),
    })),
  );

  let section = "list";
  let pending: SymbolPickerOption[] = [];
  const flush = () => {
    for (const [first, ...others] of sectionGroups(pending)) {
      const key = `${section}:${first.value}`;
      const startsExpanded = others.some((other) => selectedValues.has(other.value));
      const expanded = others.length > 0 && startsExpanded !== toggledGroups.has(key);
      result.push({ kind: "option", option: listItem(first, key, others, expanded, false) });
      if (!expanded) continue;
      for (const other of others) {
        result.push({
          kind: "option",
          option: listItem(other, `${section}:${other.value}`, [], false, true),
        });
      }
    }
    pending = [];
  };

  for (const row of rows) {
    switch (row.kind) {
      case "heading":
        flush();
        section = row.key;
        result.push(row);
        break;
      case "all":
      case "none":
        flush();
        result.push(row);
        break;
      case "option":
        pending.push(row.option);
        break;
    }
  }
  flush();
  return result;
}

/** The recent markets under the provider choice (`null`: every provider), newest first. */
export function recentOptions(
  recentValues: readonly string[],
  optionByValue: ReadonlyMap<string, SymbolPickerOption>,
  provider: string | null,
): SymbolPickerOption[] {
  return resolveValues(recentValues, optionByValue).filter(
    (option) => provider === null || option.provider.value === provider,
  );
}
