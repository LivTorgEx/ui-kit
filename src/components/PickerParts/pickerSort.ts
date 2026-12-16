import { nextSortDirection, type TableSortDirection } from "../Table/sort";
import type { PickerOptionBase } from "./pickerOptions";
import { rankOptions } from "./pickerRank";

/** The sorted column: the built-in label column (by label) or a caller column by id. */
export type PickerSortKey = { kind: "label" } | { kind: "column"; id: string };

/** The table sort; `null` (where accepted) keeps the options in their given order. */
export interface PickerSort {
  key: PickerSortKey;
  direction: TableSortDirection;
}

function sameSortKey(left: PickerSortKey, right: PickerSortKey): boolean {
  switch (left.kind) {
    case "label":
      return right.kind === "label";
    case "column":
      return right.kind === "column" && right.id === left.id;
  }
}

/** Sort direction of a column under `sort`, or `null` when the column is not sorted. */
export function sortDirectionOf(
  sort: PickerSort | null,
  key: PickerSortKey,
): TableSortDirection | null {
  return sort && sameSortKey(sort.key, key) ? sort.direction : null;
}

/** The sort after a header click: asc → desc → none, starting at asc for another column. */
export function nextSort(sort: PickerSort | null, key: PickerSortKey): PickerSort | null {
  const direction = nextSortDirection(sortDirectionOf(sort, key), true);
  return direction === null ? null : { key, direction };
}

/** A caller column's sort value; missing cells and values sort last in both directions. */
function compareColumn(left: number | undefined, right: number | undefined, sign: number): number {
  if (left === undefined) return right === undefined ? 0 : 1;
  if (right === undefined) return -1;
  return sign * (left - right);
}

/** The options in `sort` order (a stable sort); without a sort they keep their order. */
export function sortOptions<T extends PickerOptionBase>(
  options: readonly T[],
  sort: PickerSort | null,
): readonly T[] {
  if (!sort) return options;
  const sign = sort.direction === "asc" ? 1 : -1;
  const { key } = sort;
  switch (key.kind) {
    case "label":
      return [...options].sort((left, right) => sign * left.label.localeCompare(right.label));
    case "column":
      return [...options].sort((left, right) =>
        compareColumn(left.cells?.[key.id]?.sortValue, right.cells?.[key.id]?.sortValue, sign),
      );
  }
}

/**
 * The display order of a list or a group: the column sort when there is one, else the search
 * rank of `rankTerm`, else the given order.
 */
export function orderOptions<T extends PickerOptionBase>(
  options: readonly T[],
  sort: PickerSort | null,
  rankTerm: string | undefined,
): readonly T[] {
  if (sort) return sortOptions(options, sort);
  return rankTerm === undefined ? options : rankOptions(options, rankTerm);
}
