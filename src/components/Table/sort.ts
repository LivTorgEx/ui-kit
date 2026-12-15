/** Sort direction of a table column. `null` (where accepted) means the column is unsorted. */
export type TableSortDirection = "asc" | "desc";

/**
 * Direction after a sortable header is activated: unsorted → asc → desc → asc. With
 * `allowUnsorted`, desc returns to unsorted (`null`) instead of asc.
 */
export function nextSortDirection(
  current: TableSortDirection | null,
  allowUnsorted = false,
): TableSortDirection | null {
  switch (current) {
    case null:
      return "asc";
    case "asc":
      return "desc";
    case "desc":
      return allowUnsorted ? null : "asc";
  }
}
