import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyRow,
  TableHead,
  TableHeaderCell,
  TableLoadingRows,
  TableRow,
  TableRowLink,
  nextSortDirection,
  type TableSortDirection,
} from "./Table";

interface RegionRow {
  id: string;
  region: string;
  visitors: number;
  orders: number;
}

type RegionSortKey = "region" | "visitors" | "orders";

const rows: readonly RegionRow[] = [
  { id: "a", region: "Region A", visitors: 12840, orders: 412 },
  { id: "b", region: "Region B", visitors: 9310, orders: 655 },
  { id: "c", region: "Region C", visitors: 15022, orders: 287 },
  { id: "d", region: "Region D", visitors: 4108, orders: 98 },
  { id: "e", region: "Region E", visitors: 7764, orders: 301 },
];

const numberFormat = new Intl.NumberFormat("en-US");

function compareRows(a: RegionRow, b: RegionRow, key: RegionSortKey): number {
  switch (key) {
    case "region":
      return a.region.localeCompare(b.region);
    case "visitors":
      return a.visitors - b.visitors;
    case "orders":
      return a.orders - b.orders;
  }
}

const meta: Meta<typeof Table> = {
  title: "Components/Table",
  component: Table,
  tags: ["autodocs"],
  argTypes: {
    density: { control: "select", options: ["default", "dense", "compact"] },
    layout: { control: "select", options: ["auto", "fixed"] },
    busy: { control: "boolean" },
  },
};

export default meta;
type Story = StoryObj<typeof Table>;

export const Default: Story = {
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <tr>
          <TableHeaderCell>Region</TableHeaderCell>
          <TableHeaderCell align="right">Visitors</TableHeaderCell>
          <TableHeaderCell align="right">Orders</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.region}</TableCell>
            <TableCell align="right" numeric>
              {numberFormat.format(row.visitors)}
            </TableCell>
            <TableCell align="right" numeric>
              {numberFormat.format(row.orders)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

/**
 * Click a header (or focus it with Tab and press Enter) to sort: ascending, descending, then
 * unsorted again. The sorted header carries `aria-sort`.
 */
export const Sorting: Story = {
  render: function SortingStory() {
    const [sort, setSort] = useState<{
      key: RegionSortKey;
      direction: TableSortDirection;
    } | null>({ key: "visitors", direction: "desc" });

    const sortBy = (key: RegionSortKey) => {
      const direction = nextSortDirection(sort?.key === key ? sort.direction : null, true);
      setSort(direction === null ? null : { key, direction });
    };
    const directionOf = (key: RegionSortKey) => (sort?.key === key ? sort.direction : null);
    const sortedRows =
      sort === null
        ? rows
        : [...rows].sort(
            (a, b) => compareRows(a, b, sort.key) * (sort.direction === "asc" ? 1 : -1),
          );

    return (
      <Table>
        <TableHead>
          <tr>
            <TableHeaderCell sortDirection={directionOf("region")} onSort={() => sortBy("region")}>
              Region
            </TableHeaderCell>
            <TableHeaderCell
              align="right"
              sortDirection={directionOf("visitors")}
              onSort={() => sortBy("visitors")}
            >
              Visitors
            </TableHeaderCell>
            <TableHeaderCell
              align="right"
              sortDirection={directionOf("orders")}
              onSort={() => sortBy("orders")}
            >
              Orders
            </TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {sortedRows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.region}</TableCell>
              <TableCell align="right" numeric>
                {numberFormat.format(row.visitors)}
              </TableCell>
              <TableCell align="right" numeric>
                {numberFormat.format(row.orders)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  },
};

/** Row selection with an indeterminate "select all" box and `TableRow selected`. */
export const Selection: Story = {
  render: function SelectionStory() {
    const [selectedIds, setSelectedIds] = useState<readonly string[]>(["b"]);
    const allSelected = selectedIds.length === rows.length;
    const someSelected = selectedIds.length > 0 && !allSelected;

    const toggle = (id: string) =>
      setSelectedIds((current) =>
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
      );

    return (
      <Table>
        <TableHead>
          <tr>
            <TableHeaderCell width="3rem">
              <Checkbox
                aria-label="Select all regions"
                checked={allSelected}
                indeterminate={someSelected}
                onChange={() => setSelectedIds(allSelected ? [] : rows.map((row) => row.id))}
              />
            </TableHeaderCell>
            <TableHeaderCell>Region</TableHeaderCell>
            <TableHeaderCell align="right">Orders</TableHeaderCell>
          </tr>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const selected = selectedIds.includes(row.id);
            return (
              <TableRow key={row.id} interactive selected={selected}>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${row.region}`}
                    checked={selected}
                    onChange={() => toggle(row.id)}
                  />
                </TableCell>
                <TableCell>{row.region}</TableCell>
                <TableCell align="right" numeric>
                  {numberFormat.format(row.orders)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    );
  },
};

/**
 * Row links: `TableRow href` with a `TableRowLink` in the first cell. Tab reaches the link and
 * Enter opens it; a click anywhere else on the row opens it too (Ctrl/Cmd-click opens a new
 * tab). Clicks on the checkbox or the button, and clicks that end a text selection, do not.
 * Navigation is prevented in this story.
 */
export const RowLinks: Story = {
  render: function RowLinksStory() {
    const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
    const toggle = (id: string) =>
      setSelectedIds((current) =>
        current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
      );

    return (
      <LinkProvider component={PreventDefaultLink}>
        <Table>
          <TableHead>
            <tr>
              <TableHeaderCell>Region</TableHeaderCell>
              <TableHeaderCell align="right">Visitors</TableHeaderCell>
              <TableHeaderCell width="3rem">
                <span className="sr-only">Select</span>
              </TableHeaderCell>
              <TableHeaderCell align="right">
                <span className="sr-only">Actions</span>
              </TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow
                key={row.id}
                href={`/regions/${row.id}`}
                selected={selectedIds.includes(row.id)}
              >
                <TableCell>
                  <TableRowLink>{row.region}</TableRowLink>
                </TableCell>
                <TableCell align="right" numeric>
                  {numberFormat.format(row.visitors)}
                </TableCell>
                <TableCell>
                  <Checkbox
                    aria-label={`Select ${row.region}`}
                    checked={selectedIds.includes(row.id)}
                    onChange={() => toggle(row.id)}
                  />
                </TableCell>
                <TableCell align="right">
                  <Button variant="secondary" size="xs">
                    Export
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </LinkProvider>
    );
  },
};

export const Empty: Story = {
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <tr>
          <TableHeaderCell>Region</TableHeaderCell>
          <TableHeaderCell align="right">Visitors</TableHeaderCell>
          <TableHeaderCell align="right">Orders</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        <TableEmptyRow
          colSpan={3}
          icon={<Inbox aria-hidden="true" className="h-8 w-8 text-gray-500" />}
          message="No regions match these filters"
          action={
            <Button variant="secondary" size="sm">
              Clear filters
            </Button>
          }
        />
      </TableBody>
    </Table>
  ),
};

export const Loading: Story = {
  render: (args) => (
    <Table {...args}>
      <TableHead>
        <tr>
          <TableHeaderCell>Region</TableHeaderCell>
          <TableHeaderCell align="right">Visitors</TableHeaderCell>
          <TableHeaderCell align="right">Orders</TableHeaderCell>
        </tr>
      </TableHead>
      <TableBody>
        <TableLoadingRows colSpan={3} />
      </TableBody>
    </Table>
  ),
};

/** `dense`: the default look with tighter rows, for terminal panels. */
export const Dense: Story = {
  ...Default,
  args: { density: "dense" },
};

export const LoadingCompact: Story = {
  ...Loading,
  args: { density: "compact" },
};

/** `busy` keeps the previous rows visible (dimmed, `aria-busy`) while new data loads. */
export const Busy: Story = {
  ...Default,
  args: { busy: true },
};
