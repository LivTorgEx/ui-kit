import type { ReactNode } from "react";
import { EmptyState, type EmptyStateTone } from "../Panel/EmptyState";

export interface TableEmptyRowProps {
  /** Number of table columns the row spans. */
  colSpan: number;
  /** Defaults to the `EmptyState` message ("Nothing here yet"). */
  message?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  tone?: EmptyStateTone;
}

/** Body row shown instead of data rows when a table has no rows (for example "No results"). */
export function TableEmptyRow({
  colSpan,
  message,
  icon,
  action,
  tone = "muted",
}: TableEmptyRowProps) {
  return (
    <tr>
      <td colSpan={colSpan}>
        <EmptyState size="compact" message={message} icon={icon} action={action} tone={tone} />
      </td>
    </tr>
  );
}
