import { Badge } from "../../../components/Badge/Badge";
import { Panel } from "../../../components/Panel/Panel";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "../../../components/Table/Table";
import { Text } from "../../../components/Text/Text";

export type GridPreviewRow = {
  label: string;
  current?: string;
  after: string;
};

export type GridPreviewPanelProps = {
  direction: "long" | "short";
  /** `comparison` shows Current and After columns; `estimate` shows one Estimate column. */
  mode: "estimate" | "comparison";
  rows: GridPreviewRow[];
};

/** Metrics of one grid direction, framed in the direction's trading color. */
export function GridPreviewPanel({ direction, mode, rows }: GridPreviewPanelProps) {
  return (
    <Panel
      padding="sm"
      legend={<Badge variant={direction}>{direction.toUpperCase()}</Badge>}
      className={
        direction === "long"
          ? "border-[var(--trading-long-color)]"
          : "border-[var(--trading-short-color)]"
      }
    >
      <Table density="compact" className="min-w-0 table-fixed">
        <TableHead>
          <TableRow>
            <TableHeaderCell edge="start" className="py-1">
              Metric
            </TableHeaderCell>
            {mode === "comparison" ? (
              <TableHeaderCell align="right" className="py-1">
                Current
              </TableHeaderCell>
            ) : null}
            <TableHeaderCell align="right" edge="end" className="py-1">
              {mode === "comparison" ? "After" : "Estimate"}
            </TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const unchanged =
              mode === "comparison" &&
              row.current !== undefined &&
              row.current !== "—" &&
              row.current === row.after;

            return (
              <TableRow key={row.label}>
                <TableCell edge="start" className="py-1">
                  {row.label}
                </TableCell>
                {mode === "comparison" ? (
                  <TableCell align="right" numeric className="py-1">
                    {row.current ?? "—"}
                  </TableCell>
                ) : null}
                <TableCell align="right" edge="end" numeric className="py-1">
                  <Text
                    as="span"
                    variant="body-sm"
                    tone={unchanged ? "muted" : "inverse"}
                    weight={unchanged ? "medium" : "semibold"}
                  >
                    {unchanged ? "No changes" : row.after}
                  </Text>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Panel>
  );
}
