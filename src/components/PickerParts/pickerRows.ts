import type { PickerOptionBase } from "./pickerOptions";

/** One row of the virtual list. */
export type PickerRow<T extends PickerOptionBase> =
  /** A section heading; `key` is unique in the list. */
  | { kind: "heading"; key: string; label: string }
  /** Multiple choice: the "All …" row (`[]`). */
  | { kind: "all" }
  /** Single choice with a clear row: the "None" row (`null`). */
  | { kind: "none" }
  | { kind: "option"; option: T };

/** A row that renders as a list option (every row but a heading). */
export type PickerItemRow<T extends PickerOptionBase> = Exclude<PickerRow<T>, { kind: "heading" }>;

/** Rows that can be picked: options that are not disabled, and the "All" and "None" rows. */
export function isSelectableRow<T extends PickerOptionBase>(
  row: PickerRow<T> | undefined,
): boolean {
  if (!row) return false;
  switch (row.kind) {
    case "heading":
      return false;
    case "all":
    case "none":
      return true;
    case "option":
      return !row.option.disabled;
  }
}

/**
 * The next selectable row from `from` in `step` direction (`from` itself excluded), or `from`
 * when there is none. `from = -1` with `step = 1` finds the first one.
 */
export function nextSelectableRow<T extends PickerOptionBase>(
  rows: readonly PickerRow<T>[],
  from: number,
  step: 1 | -1,
): number {
  for (let index = from + step; index >= 0 && index < rows.length; index += step) {
    if (isSelectableRow(rows[index])) return index;
  }
  return from;
}

/** A stable React key of a row. */
export function rowKey<T extends PickerOptionBase>(row: PickerRow<T>): string {
  switch (row.kind) {
    case "heading":
      return `heading:${row.key}`;
    case "all":
    case "none":
      return row.kind;
    case "option":
      return `option:${row.option.value}`;
  }
}

/** A heading followed by its rows, or nothing without rows. */
export function pickerSection<T extends PickerOptionBase>(
  key: string,
  label: string,
  rows: PickerRow<T>[],
): PickerRow<T>[] {
  return rows.length ? [{ kind: "heading", key, label }, ...rows] : [];
}

/**
 * Index of the heading of the group that `index` belongs to: the last heading at or before it,
 * or -1 when no heading comes before it (a flat list, or the "All" / "None" row).
 */
export function groupHeadingIndex<T extends PickerOptionBase>(
  rows: readonly PickerRow<T>[],
  index: number,
): number {
  for (let current = Math.min(index, rows.length - 1); current >= 0; current -= 1) {
    if (rows[current].kind === "heading") return current;
  }
  return -1;
}

/** The heading pinned at the top of the list viewport, and its offset from the top. */
export interface PickerPinnedHeading {
  /** Index of the heading row in the list. */
  index: number;
  label: string;
  /** Vertical offset in px: 0, or negative while the next heading pushes it out. */
  offset: number;
}

/**
 * The heading of the group at the top of the viewport (the last heading at or before the first
 * visible row), or `null` above the first heading and in lists without headings. The next
 * heading pushes it up as it reaches the top.
 */
export function pinnedHeading<T extends PickerOptionBase>(
  rows: readonly PickerRow<T>[],
  scrollTop: number,
  rowHeight: number,
): PickerPinnedHeading | null {
  const index = groupHeadingIndex(rows, Math.floor(Math.max(0, scrollTop) / rowHeight));
  const heading = rows[index];
  if (!heading || heading.kind !== "heading") return null;
  let next = index + 1;
  while (next < rows.length && rows[next].kind !== "heading") next += 1;
  const offset = next < rows.length ? Math.min(0, next * rowHeight - rowHeight - scrollTop) : 0;
  return { index, label: heading.label, offset };
}

/** Option rows in the given order. */
export function optionRows<T extends PickerOptionBase>(options: readonly T[]): PickerRow<T>[] {
  return options.map((option) => ({ kind: "option", option }));
}

/** Element id of a list row, for `aria-activedescendant`. */
export function pickerRowId(listboxId: string, index: number): string {
  return `${listboxId}-row-${index}`;
}

/** The distinct options of `values`, in their order; unknown values are skipped. */
export function resolveValues<T extends PickerOptionBase>(
  values: readonly string[],
  optionByValue: ReadonlyMap<string, T>,
): T[] {
  return [...new Set(values)].flatMap((value) => {
    const option = optionByValue.get(value);
    return option ? [option] : [];
  });
}
