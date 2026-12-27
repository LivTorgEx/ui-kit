"use client";

import { useContext, useLayoutEffect, useState, type ReactNode } from "react";
import { TableScrollContainerContext } from "./TableScrollContainerContext";

export interface TableDetailRowProps {
  /** Number of table columns the row spans. */
  colSpan: number;
  children: ReactNode;
}

/**
 * Full-width body row under a data row (for example a run's chart). Its content takes the visible
 * width of the table and stays in view while a wide table scrolls horizontally.
 */
export function TableDetailRow({ colSpan, children }: TableDetailRowProps) {
  const container = useContext(TableScrollContainerContext);
  const [width, setWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (container === null) return;
    const measure = () => setWidth(container.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [container]);

  return (
    <tr>
      <td colSpan={colSpan} className="p-0">
        <div
          className="sticky left-0 max-w-full p-2"
          style={width === null ? undefined : { width }}
        >
          {children}
        </div>
      </td>
    </tr>
  );
}
