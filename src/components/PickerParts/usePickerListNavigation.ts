import { useState, type KeyboardEvent } from "react";
import type { PickerOptionBase } from "./pickerOptions";
import {
  groupHeadingIndex,
  isSelectableRow,
  nextSelectableRow,
  pickerRowId,
  type PickerItemRow,
  type PickerRow,
} from "./pickerRows";
import {
  PICKER_ROW_HEIGHT,
  usePickerVirtualList,
  type PickerVirtualList,
} from "./usePickerVirtualList";

export interface PickerListNavigation {
  /** The virtual list of the rows. */
  list: PickerVirtualList;
  /** The keyboard-highlighted row index, or -1. */
  activeIndex: number;
  /** Id of the highlighted row, for the search field's `aria-activedescendant`. */
  activeId: string | undefined;
  /** Highlights and picks a row (a heading or a disabled row does nothing). */
  selectIndex: (index: number) => void;
  /** List keys of the search field: arrows, Home, End and Enter. */
  onSearchKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

/**
 * The virtual list and the keyboard highlight of a picker list, driven from the search field.
 * The scroll position and the highlight start over when `resetKey` changes.
 */
export function usePickerListNavigation<T extends PickerOptionBase>(
  listboxId: string,
  rows: readonly PickerRow<T>[],
  resetKey: string,
  onSelectRow: (row: PickerItemRow<T>) => void,
): PickerListNavigation {
  const list = usePickerVirtualList(rows.length, resetKey);
  const [active, setActive] = useState({ resetKey, index: -1 });
  const activeIndex =
    active.resetKey === resetKey && isSelectableRow(rows[active.index])
      ? active.index
      : nextSelectableRow(rows, -1, 1);

  const moveActive = (index: number) => {
    if (!isSelectableRow(rows[index])) return;
    setActive({ resetKey, index });
    // A row of a group scrolls in below the group's pinned heading, never under it; a group's
    // first row scrolled in from above leaves the group's own heading at the top.
    list.scrollToRow(index, groupHeadingIndex(rows, index) >= 0 ? PICKER_ROW_HEIGHT : 0);
  };

  const selectIndex = (index: number) => {
    const row = rows[index];
    if (!row || row.kind === "heading" || !isSelectableRow(row)) return;
    setActive({ resetKey, index });
    onSelectRow(row);
  };

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(nextSelectableRow(rows, activeIndex, 1));
        return;
      case "ArrowUp":
        event.preventDefault();
        moveActive(nextSelectableRow(rows, activeIndex, -1));
        return;
      case "Home":
        event.preventDefault();
        moveActive(nextSelectableRow(rows, -1, 1));
        return;
      case "End":
        event.preventDefault();
        moveActive(nextSelectableRow(rows, rows.length, -1));
        return;
      case "Enter":
        if (activeIndex < 0) return;
        event.preventDefault();
        selectIndex(activeIndex);
        return;
    }
  };

  return {
    list,
    activeIndex,
    activeId: activeIndex < 0 ? undefined : pickerRowId(listboxId, activeIndex),
    selectIndex,
    onSearchKeyDown,
  };
}
