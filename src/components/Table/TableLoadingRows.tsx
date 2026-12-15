"use client";

import { useContext } from "react";
import { SkeletonBase } from "../Skeleton/SkeletonVariants";
import { TableDensityContext } from "./TableDensityContext";
import { tableCellVariants, tableSkeletonVariants } from "./tableVariants";

export interface TableLoadingRowsProps {
  /** Number of table columns; each placeholder row renders one skeleton cell per column. */
  colSpan: number;
  /** Number of placeholder rows. */
  rows?: number;
  /** Screen-reader status text. */
  label?: string;
}

/**
 * Skeleton body rows for the first load of a table. Cell padding and bar height follow the
 * table density; a visually hidden `role="status"` announces `label`.
 */
export function TableLoadingRows({ colSpan, rows = 5, label = "Loading" }: TableLoadingRowsProps) {
  const density = useContext(TableDensityContext);
  const columnCount = Math.max(1, Math.floor(colSpan));
  const rowCount = Math.max(1, Math.floor(rows));

  return (
    <>
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <tr key={rowIndex}>
          {Array.from({ length: columnCount }, (_, columnIndex) => (
            <td key={columnIndex} className={tableCellVariants({ density })}>
              {rowIndex === 0 && columnIndex === 0 ? (
                <span role="status" className="sr-only">
                  {label}
                </span>
              ) : null}
              <SkeletonBase className={tableSkeletonVariants({ density })} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
