import type { MouseEvent, RefObject, UIEvent } from "react";
import { PickerHeading } from "../PickerParts/PickerHeading";
import type { PickerColumn } from "../PickerParts/pickerOptions";
import { pickerRowId, pinnedHeading, type PickerItemRow } from "../PickerParts/pickerRows";
import { pickerPinnedLayerVariants } from "../PickerParts/pickerVariants";
import { PICKER_ROW_HEIGHT } from "../PickerParts/usePickerVirtualList";
import { Text } from "../Text/Text";
import { SymbolPickerDialogRow } from "./SymbolPickerDialogRow";
import type { SymbolPickerDialogRowContent } from "./symbolPickerDialogContent";
import type { SymbolPickerItemRow, SymbolPickerListItem } from "./symbolPickerListRows";
import {
  symbolPickerDialogListboxVariants,
  symbolPickerDialogListVariants,
  symbolPickerEmptyVariants,
} from "./symbolPickerVariants";

export interface SymbolPickerDialogListProps {
  listboxId: string;
  /** Accessible name of the listbox. */
  ariaLabel: string;
  multiple: boolean;
  rows: readonly SymbolPickerItemRow[];
  /** The keyboard-highlighted row index, or -1. */
  activeIndex: number;
  /** The scrolling element and its scroll handler (`usePickerVirtualList`). */
  listRef: RefObject<HTMLDivElement | null>;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
  /** The rendered row range: `start` up to (not including) `end`. */
  start: number;
  end: number;
  /** Height of all rows, in px. */
  totalHeight: number;
  /** The rendered scroll offset, in px: picks the pinned group heading. */
  scrollTop: number;
  stars: boolean;
  columns: readonly PickerColumn[];
  /** The rows have a "More" menu column. */
  actionColumn: boolean;
  /** What each non-heading row shows. */
  contentOf: (row: PickerItemRow<SymbolPickerListItem>) => SymbolPickerDialogRowContent;
  /** No market matches: `emptyText` shows below the rows. */
  empty: boolean;
  emptyText: string;
  onSelectRow: (index: number) => void;
}

/** Keeps focus in the search field when a row is pressed. */
function keepSearchFocus(event: MouseEvent<HTMLDivElement>) {
  event.preventDefault();
}

/** A stable React key of a row: a market can show twice (under "Recent symbols" too). */
function dialogRowKey(row: SymbolPickerItemRow): string {
  switch (row.kind) {
    case "heading":
      return `heading:${row.key}`;
    case "all":
    case "none":
      return row.kind;
    case "option":
      return `option:${row.option.key}`;
  }
}

/**
 * The listbox of the symbol-search dialog, virtualized like the popover list: one fixed row
 * height, only the visible rows render, and the heading of the group at the top stays pinned.
 */
export function SymbolPickerDialogList({
  listboxId,
  ariaLabel,
  multiple,
  rows,
  activeIndex,
  listRef,
  onScroll,
  start,
  end,
  totalHeight,
  scrollTop,
  stars,
  columns,
  actionColumn,
  contentOf,
  empty,
  emptyText,
  onSelectRow,
}: SymbolPickerDialogListProps) {
  const pinned = pinnedHeading(rows, scrollTop, PICKER_ROW_HEIGHT);

  return (
    <div
      ref={listRef}
      onScroll={onScroll}
      onMouseDown={keepSearchFocus}
      className={symbolPickerDialogListVariants()}
    >
      {pinned ? (
        <div className={pickerPinnedLayerVariants()}>
          <PickerHeading
            label={pinned.label}
            style={{ top: pinned.offset, height: PICKER_ROW_HEIGHT }}
            pinned
          />
        </div>
      ) : null}
      <div
        id={listboxId}
        role="listbox"
        aria-label={ariaLabel}
        aria-multiselectable={multiple || undefined}
        className={symbolPickerDialogListboxVariants()}
        style={{ height: totalHeight }}
      >
        {rows.slice(start, end).map((row, offset) => {
          const index = start + offset;
          const style = { top: index * PICKER_ROW_HEIGHT, height: PICKER_ROW_HEIGHT };
          if (row.kind === "heading") {
            return <PickerHeading key={dialogRowKey(row)} label={row.label} style={style} />;
          }
          return (
            <SymbolPickerDialogRow
              key={dialogRowKey(row)}
              id={pickerRowId(listboxId, index)}
              style={style}
              active={index === activeIndex}
              onSelect={() => onSelectRow(index)}
              content={contentOf(row)}
              stars={stars}
              columns={columns}
              actionColumn={actionColumn}
            />
          );
        })}
      </div>
      {empty ? (
        <Text
          as="p"
          variant="caption"
          tone="muted"
          align="center"
          className={symbolPickerEmptyVariants()}
        >
          {emptyText}
        </Text>
      ) : null}
    </div>
  );
}
