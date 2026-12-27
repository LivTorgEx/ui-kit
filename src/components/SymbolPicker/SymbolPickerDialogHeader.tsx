import { PickerHeaderCell } from "../PickerParts/PickerHeaderCell";
import type { PickerColumn } from "../PickerParts/pickerOptions";
import {
  nextSort,
  sortDirectionOf,
  type PickerSort,
  type PickerSortKey,
} from "../PickerParts/pickerSort";
import { pickerColumnVariants } from "../PickerParts/pickerVariants";
import {
  symbolPickerDialogColumnVariants,
  symbolPickerDialogHeaderRowVariants,
  symbolPickerDialogHeaderVariants,
} from "./symbolPickerVariants";

export interface SymbolPickerDialogHeaderProps {
  columns: readonly PickerColumn[];
  /** Keep the star column's space, when the rows have stars. */
  stars: boolean;
  /** Keep the "More" menu column's space, when the rows have one. */
  actionColumn: boolean;
  sort: PickerSort | null;
  onSortChange: (sort: PickerSort | null) => void;
}

/**
 * The sortable header of the dialog list, lined up with its rows: "Market", the caller columns,
 * then the provider, "+N" and "More" columns, which do not sort.
 */
export function SymbolPickerDialogHeader({
  columns,
  stars,
  actionColumn,
  sort,
  onSortChange,
}: SymbolPickerDialogHeaderProps) {
  return (
    <div role="table" aria-label="Sort markets" className={symbolPickerDialogHeaderVariants()}>
      <div role="row" className={symbolPickerDialogHeaderRowVariants()}>
        {stars ? (
          <span aria-hidden="true" className={pickerColumnVariants({ column: "star" })} />
        ) : null}
        <PickerHeaderCell
          label="Market"
          column="label"
          direction={sortDirectionOf(sort, { kind: "label" })}
          onSort={() => onSortChange(nextSort(sort, { kind: "label" }))}
        />
        {columns.map((column) => {
          const key: PickerSortKey = { kind: "column", id: column.id };
          return (
            <PickerHeaderCell
              key={column.id}
              label={column.label}
              column="cell"
              direction={sortDirectionOf(sort, key)}
              onSort={() => onSortChange(nextSort(sort, key))}
            />
          );
        })}
        <span
          aria-hidden="true"
          className={symbolPickerDialogColumnVariants({ column: "provider" })}
        />
        <span aria-hidden="true" className={symbolPickerDialogColumnVariants({ column: "more" })} />
        {actionColumn ? (
          <span
            aria-hidden="true"
            className={symbolPickerDialogColumnVariants({ column: "actions" })}
          />
        ) : null}
        <span aria-hidden="true" className={pickerColumnVariants({ column: "check" })} />
      </div>
    </div>
  );
}
