import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Inbox } from "lucide-react";
import { LinkProvider } from "../../context/LinkContext";
import { PreventDefaultLink } from "../../stories/PreventDefaultLink";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { Panel } from "../Panel/Panel";
import { Text } from "../Text/Text";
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
  type TableRowFillTone,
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

interface BookLevel {
  price: number;
  size: number;
}

interface BookRow extends BookLevel {
  total: number;
}

/** Ask levels from the best (lowest) price outward. */
const askLevels: readonly BookLevel[] = [
  { price: 25.104, size: 12.4 },
  { price: 25.105, size: 3.1 },
  { price: 25.107, size: 48 },
  { price: 25.108, size: 7.6 },
  { price: 25.11, size: 21.9 },
];

/** Bid levels from the best (highest) price outward. */
const bidLevels: readonly BookLevel[] = [
  { price: 25.102, size: 9.8 },
  { price: 25.101, size: 30.2 },
  { price: 25.099, size: 4.5 },
  { price: 25.098, size: 16.7 },
  { price: 25.096, size: 55.3 },
];

const priceFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});
const sizeFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** Cumulative size from the best price outward. */
function withTotals(levels: readonly BookLevel[]): BookRow[] {
  let total = 0;
  return levels.map((level) => {
    total += level.size;
    return { ...level, total };
  });
}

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
    density: { control: "select", options: ["default", "dense", "compact", "tight"] },
    fit: { control: "boolean" },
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

/** `fit` drops the 760 px minimum width (`compact`: 680 px), so the table fits a 280 px panel. */
export const Fit: Story = {
  ...Default,
  args: { fit: true },
  decorators: [
    (Story) => (
      <div className="max-w-[280px]">
        <Story />
      </div>
    ),
  ],
};

/**
 * `TableRow fill`: depth bars from the right edge, here each level's Total over the largest
 * Total, asks in `loss` and bids in `positive`. Asks sit above with the best ask at the bottom;
 * bids below with the best bid on top. A dense `fit` table in a 280 px panel.
 */
export const DepthFill: Story = {
  args: { density: "dense", fit: true },
  render: function DepthFillStory(args) {
    const asks = withTotals(askLevels);
    const bids = withTotals(bidLevels);
    const maxTotal = Math.max(...asks.map((row) => row.total), ...bids.map((row) => row.total));
    const renderRow = (row: BookRow, tone: TableRowFillTone) => (
      <TableRow key={`${tone}-${row.price}`} fill={{ value: row.total / maxTotal, tone }}>
        <TableCell numeric nowrap>
          <Text as="span" variant="body-sm" tone={tone}>
            {priceFormat.format(row.price)}
          </Text>
        </TableCell>
        <TableCell align="right" numeric nowrap>
          {sizeFormat.format(row.size)}
        </TableCell>
        <TableCell align="right" numeric nowrap>
          {sizeFormat.format(row.total)}
        </TableCell>
      </TableRow>
    );

    return (
      <div className="max-w-[280px]">
        <Table {...args}>
          <TableHead>
            <tr>
              <TableHeaderCell>Price</TableHeaderCell>
              <TableHeaderCell align="right">Size</TableHeaderCell>
              <TableHeaderCell align="right">Total</TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {[...asks].reverse().map((row) => renderRow(row, "loss"))}
            {bids.map((row) => renderRow(row, "positive"))}
          </TableBody>
        </Table>
      </div>
    );
  },
};

/**
 * `tight`: 20px rows with tabular numbers and a compact header, for an order book ladder in a
 * narrow panel. Prices carry the side tone, size and total stay neutral, `interactive` rows show
 * a hover shade on the panel surface and the `fill` bands are subtler. The middle row holds the
 * last price, larger and in its side tone, and the spread. A 280 px panel.
 */
export const Tight: Story = {
  args: { density: "tight" },
  render: function TightStory(args) {
    const asks = withTotals(askLevels);
    const bids = withTotals(bidLevels);
    const maxTotal = Math.max(...asks.map((row) => row.total), ...bids.map((row) => row.total));
    const spread = askLevels[0].price - bidLevels[0].price;
    const renderRow = (row: BookRow, tone: TableRowFillTone) => (
      <TableRow
        key={`${tone}-${row.price}`}
        interactive
        fill={{ value: row.total / maxTotal, tone }}
      >
        <TableCell edge="start" nowrap>
          <Text as="span" variant="caption" tone={tone}>
            {priceFormat.format(row.price)}
          </Text>
        </TableCell>
        <TableCell align="right" nowrap>
          {sizeFormat.format(row.size)}
        </TableCell>
        <TableCell edge="end" align="right" nowrap>
          {sizeFormat.format(row.total)}
        </TableCell>
      </TableRow>
    );

    return (
      <Panel padding="none" className="max-w-[280px]">
        <Table {...args}>
          <TableHead>
            <tr>
              <TableHeaderCell edge="start">Price (USDT)</TableHeaderCell>
              <TableHeaderCell align="right">Size (BASE)</TableHeaderCell>
              <TableHeaderCell edge="end" align="right">
                Total (BASE)
              </TableHeaderCell>
            </tr>
          </TableHead>
          <TableBody>
            {[...asks].reverse().map((row) => renderRow(row, "loss"))}
            <TableRow>
              <TableCell colSpan={3} edge="flush" nowrap>
                <div className="flex items-baseline justify-between gap-2 px-3">
                  <Text as="span" weight="semibold" tone="positive">
                    {priceFormat.format(bidLevels[0].price)}
                  </Text>
                  <Text as="span" variant="caption" tone="muted">
                    Spread {priceFormat.format(spread)}
                  </Text>
                </div>
              </TableCell>
            </TableRow>
            {bids.map((row) => renderRow(row, "positive"))}
          </TableBody>
        </Table>
      </Panel>
    );
  },
};
