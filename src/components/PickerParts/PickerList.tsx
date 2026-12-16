import type { MouseEvent, ReactNode, RefObject, UIEvent } from "react";
import { Text } from "../Text/Text";
import { PickerHeading } from "./PickerHeading";
import { PickerItem, type PickerItemFavorite } from "./PickerItem";
import type { PickerCell, PickerColumn, PickerOptionBase } from "./pickerOptions";
import {
  pickerRowId,
  pinnedHeading,
  rowKey,
  type PickerItemRow,
  type PickerRow,
} from "./pickerRows";
import { pickerPinnedLayerVariants } from "./pickerVariants";
import { PICKER_ROW_HEIGHT } from "./usePickerVirtualList";

/** What one non-heading row shows. */
export interface PickerItemContent {
  /** Line 1. */
  title: string;
  /** A small marker before line 1. */
  marker?: ReactNode;
  /** Line 2; omitted when empty. */
  details?: string;
  /** Accessible name of the row. */
  ariaLabel: string;
  selected: boolean;
  disabled?: boolean;
  /** Muted line 1, for the "None" row. */
  muted?: boolean;
  /** The row's star, when the list has a star column. */
  favorite?: PickerItemFavorite;
  /** Cells of the caller columns. */
  cells?: Readonly<Record<string, PickerCell>>;
  /** The row shows no caller cells at all (not even "—"), for example "All markets". */
  noCells?: boolean;
}

export interface PickerListProps<T extends PickerOptionBase> {
  listboxId: string;
  /** Accessible name of the listbox. */
  ariaLabel: string;
  multiple: boolean;
  rows: readonly PickerRow<T>[];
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
  /** The list has a star column (rows without a star keep its space empty). */
  stars: boolean;
  columns: readonly PickerColumn[];
  /** What each non-heading row shows. */
  contentOf: (row: PickerItemRow<T>) => PickerItemContent;
  /** No option matches: `emptyText` shows below the rows. */
  empty: boolean;
  emptyText: string;
  onSelectRow: (index: number) => void;
}

const NO_COLUMNS: readonly PickerColumn[] = [];

/** Keeps focus in the search field when a row or a star is pressed. */
function keepSearchFocus(event: MouseEvent<HTMLDivElement>) {
  event.preventDefault();
}

/**
 * The picker listbox. Rows have one fixed height; only the visible rows and an overscan render.
 * In a list with headings, the heading of the group at the top of the viewport stays pinned there
 * until the next heading pushes it out.
 */
export function PickerList<T extends PickerOptionBase>({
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
  contentOf,
  empty,
  emptyText,
  onSelectRow,
}: PickerListProps<T>) {
  const renderRow = (row: PickerRow<T>, index: number) => {
    const style = { top: index * PICKER_ROW_HEIGHT, height: PICKER_ROW_HEIGHT };
    if (row.kind === "heading") {
      return <PickerHeading key={rowKey(row)} label={row.label} style={style} />;
    }
    const { favorite, noCells = false, ...content } = contentOf(row);
    return (
      <PickerItem
        key={rowKey(row)}
        id={pickerRowId(listboxId, index)}
        style={style}
        active={index === activeIndex}
        onSelect={() => onSelectRow(index)}
        {...content}
        favorite={stars ? (favorite ?? null) : undefined}
        columns={noCells ? NO_COLUMNS : columns}
      />
    );
  };
  const pinned = pinnedHeading(rows, scrollTop, PICKER_ROW_HEIGHT);

  return (
    <div
      ref={listRef}
      onScroll={onScroll}
      onMouseDown={keepSearchFocus}
      className="min-h-0 flex-1 overflow-y-auto"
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
        className="relative"
        style={{ height: totalHeight }}
      >
        {rows.slice(start, end).map((row, offset) => renderRow(row, start + offset))}
      </div>
      {empty ? (
        <Text as="p" variant="caption" tone="muted" align="center" className="py-6">
          {emptyText}
        </Text>
      ) : null}
    </div>
  );
}
