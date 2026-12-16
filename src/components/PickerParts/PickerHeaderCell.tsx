import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { TableSortDirection } from "../Table/sort";
import { tableSortButtonVariants, tableSortIconVariants } from "../Table/tableVariants";
import { Text } from "../Text/Text";
import { pickerHeaderCellVariants } from "./pickerVariants";

export interface PickerHeaderCellProps {
  label: string;
  /** `label` is the label column; `cell` a right-aligned caller column. */
  column: "label" | "cell";
  /** Current sort of this column; `null` is unsorted. */
  direction: TableSortDirection | null;
  onSort: () => void;
}

const ariaSortByDirection: Record<TableSortDirection, "ascending" | "descending"> = {
  asc: "ascending",
  desc: "descending",
};

/** A sortable column header of the picker table: asc → desc → unsorted. */
export function PickerHeaderCell({ label, column, direction, onSort }: PickerHeaderCellProps) {
  const active = direction !== null;
  const align = column === "cell" ? "right" : "left";
  const SortIcon =
    direction === "asc" ? ArrowUp : direction === "desc" ? ArrowDown : ChevronsUpDown;

  return (
    <div
      role="columnheader"
      aria-sort={direction === null ? undefined : ariaSortByDirection[direction]}
      className={pickerHeaderCellVariants({ column })}
    >
      <button type="button" onClick={onSort} className={tableSortButtonVariants({ align, active })}>
        <Text as="span" variant="caption" tone="muted" truncate>
          {label}
        </Text>
        <SortIcon aria-hidden="true" className={tableSortIconVariants({ active })} />
      </button>
    </div>
  );
}
