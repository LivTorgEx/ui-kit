import type { ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { cellAriaParts, type PickerCell, type PickerColumn } from "../PickerParts/pickerOptions";
import type { PickerItemFavorite } from "../PickerParts/PickerItem";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import { symbolPickerContent, type SymbolPickerContentInput } from "./symbolPickerContent";
import type { SymbolPickerListItem } from "./symbolPickerListRows";
import { optionDetails, type SymbolPickerOption } from "./symbolPickerOptions";

/** The "+N" button of a row: the same market on other providers. */
export interface SymbolPickerDialogMore {
  /** Markets listed under it. */
  count: number;
  expanded: boolean;
  /** Accessible name of the button. */
  ariaLabel: string;
  onToggle: () => void;
}

/** What one non-heading row of the dialog list shows. */
export interface SymbolPickerDialogRowContent {
  /** Line 1: the market label. */
  title: string;
  /** Line 2: the description (or the details of "All markets"). */
  description?: string;
  /** The instrument type tag after line 2's description. */
  tag?: string;
  /** The provider at the row's end. */
  provider?: string;
  /** Accessible name of the row. */
  ariaLabel: string;
  selected: boolean;
  disabled?: boolean;
  /** Muted line 1, for the "None" row. */
  muted?: boolean;
  /** Indented under another row's "+N". */
  nested: boolean;
  favorite?: PickerItemFavorite;
  cells?: Readonly<Record<string, PickerCell>>;
  /** The row shows no caller cells at all, for example "All markets". */
  noCells?: boolean;
  more?: SymbolPickerDialogMore;
  /** The row's "More" menu; empty for none. */
  actions: readonly ActionMenuEntry[];
}

export interface SymbolPickerDialogContentInput extends SymbolPickerContentInput {
  /** Flips a group's "+N" (by the key of the group's row). */
  onToggleGroup: (key: string) => void;
  /** The actions of a market's "More" menu. */
  rowActions?: (option: SymbolPickerOption) => readonly ActionMenuEntry[];
}

const NO_ACTIONS: readonly ActionMenuEntry[] = [];

/** The accessible name of a market row: its labels, favorite state, cells and "+N" count. */
function marketAriaLabel(
  item: SymbolPickerListItem,
  favorite: boolean,
  columns: readonly PickerColumn[],
): string {
  const { option } = item;
  return [
    option.label,
    ...(option.description ? [option.description] : []),
    optionDetails(option),
    ...(favorite ? ["favorite"] : []),
    ...cellAriaParts(columns, option.cells),
    ...(item.others.length ? [`${item.others.length} more providers`] : []),
  ].join(", ");
}

/**
 * What a dialog list row shows. "All markets" and "None" read as in the popover; a market row
 * shows its label, its description and type tag, its provider, the "+N" of the same market on
 * other providers, its star, cells and "More" menu.
 */
export function symbolPickerDialogContent(
  row: PickerItemRow<SymbolPickerListItem>,
  input: SymbolPickerDialogContentInput,
): SymbolPickerDialogRowContent {
  switch (row.kind) {
    case "all":
    case "none": {
      const base = symbolPickerContent(row, input);
      return {
        title: base.title,
        description: base.details,
        ariaLabel: base.ariaLabel,
        selected: base.selected,
        muted: base.muted,
        nested: false,
        noCells: true,
        actions: NO_ACTIONS,
      };
    }
    case "option": {
      const item = row.option;
      const { option } = item;
      const base = symbolPickerContent({ kind: "option", option }, input);
      const favorite =
        input.onToggleFavorite !== undefined && input.favoriteValues.has(option.value);
      return {
        title: option.label,
        description: option.description,
        tag: option.instType.label,
        provider: option.provider.label,
        ariaLabel: marketAriaLabel(item, favorite, input.columns),
        selected: base.selected,
        disabled: base.disabled,
        nested: item.nested,
        favorite: base.favorite,
        cells: base.cells,
        more: item.others.length
          ? {
              count: item.others.length,
              expanded: item.expanded,
              ariaLabel: `${item.expanded ? "Hide" : "Show"} ${option.label} on ${item.others.length} more providers`,
              onToggle: () => input.onToggleGroup(item.key),
            }
          : undefined,
        actions: input.rowActions ? input.rowActions(option) : NO_ACTIONS,
      };
    }
  }
}
