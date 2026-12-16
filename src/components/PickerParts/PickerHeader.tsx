import type { PickerColumn } from "./pickerOptions";
import { nextSort, sortDirectionOf, type PickerSort, type PickerSortKey } from "./pickerSort";
import { PickerHeaderCell } from "./PickerHeaderCell";
import { pickerColumnVariants } from "./pickerVariants";

export interface PickerHeaderProps {
  /** Header of the label column, for example "Market". */
  labelColumn: string;
  /** Accessible name of the header table, for example "Sort markets". */
  ariaLabel: string;
  columns: readonly PickerColumn[];
  /** Keep the star column's space, when the rows have stars. */
  stars: boolean;
  sort: PickerSort | null;
  onSortChange: (sort: PickerSort | null) => void;
}

/** The sortable header row of the picker table: the label column and the caller columns. */
export function PickerHeader({
  labelColumn,
  ariaLabel,
  columns,
  stars,
  sort,
  onSortChange,
}: PickerHeaderProps) {
  return (
    <div
      role="table"
      aria-label={ariaLabel}
      className="border-b border-gray-200 dark:border-gray-800"
    >
      <div role="row" className="flex h-8 items-center gap-2 px-2">
        {stars ? (
          <span aria-hidden="true" className={pickerColumnVariants({ column: "star" })} />
        ) : null}
        <PickerHeaderCell
          label={labelColumn}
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
        <span aria-hidden="true" className={pickerColumnVariants({ column: "check" })} />
      </div>
    </div>
  );
}
