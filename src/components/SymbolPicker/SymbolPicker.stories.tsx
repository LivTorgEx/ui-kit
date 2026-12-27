import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import {
  SymbolPicker,
  type SymbolPickerCell,
  type SymbolPickerColumn,
  type SymbolPickerFacetOption,
  type SymbolPickerOption,
} from "./SymbolPicker";

const PROVIDER_A = { value: "provider-a", label: "Provider A" };
const PROVIDER_B = { value: "provider-b", label: "Provider B" };
const PROVIDER_C = { value: "provider-c", label: "Provider C" };
const SPOT = { value: "spot", label: "Spot" };
const PERPETUAL = { value: "perpetual", label: "Perpetual" };
const FUTURES = { value: "futures", label: "Futures" };

/** Sample caller columns; an app fills their cells from its market data. */
const COLUMNS: SymbolPickerColumn[] = [
  { id: "last", label: "Last price" },
  { id: "change", label: "24h change" },
];

/** "Last price" and "24h change" cells of sample market data. */
function sampleCells(price: number, change: number): Record<string, SymbolPickerCell> {
  return {
    last: { display: price.toLocaleString("en-US"), sortValue: price },
    change: {
      display: `${change > 0 ? "+" : ""}${change.toFixed(2)}%`,
      sortValue: change,
      tone: change > 0 ? "positive" : change < 0 ? "loss" : "muted",
    },
  };
}

const MARKETS: SymbolPickerOption[] = [
  {
    value: "a:btc-usdt:spot",
    label: "BTC/USDT",
    provider: PROVIDER_A,
    instType: SPOT,
    cells: sampleCells(64210.5, 1.82),
  },
  {
    value: "a:eth-usdt:spot",
    label: "ETH/USDT",
    provider: PROVIDER_A,
    instType: SPOT,
    cells: sampleCells(3120.4, -0.64),
  },
  {
    value: "a:btc-usdt:perp",
    label: "BTC/USDT",
    provider: PROVIDER_A,
    instType: PERPETUAL,
    cells: sampleCells(64225.1, 1.9),
  },
  {
    value: "a:eth-usdt:perp",
    label: "ETH/USDT",
    provider: PROVIDER_A,
    instType: PERPETUAL,
    cells: sampleCells(3121.2, -0.58),
  },
  // No cells yet: the columns show "—" and the row sorts last.
  { value: "a:sol-usdt:perp", label: "SOL/USDT", provider: PROVIDER_A, instType: PERPETUAL },
  {
    value: "b:btc-usdt:spot",
    label: "BTC/USDT",
    provider: PROVIDER_B,
    instType: SPOT,
    cells: sampleCells(64198, 1.75),
  },
  {
    value: "b:btc-usdt:perp",
    label: "BTC/USDT",
    provider: PROVIDER_B,
    instType: PERPETUAL,
    cells: sampleCells(64230.8, 1.88),
  },
  {
    value: "b:xrp-usdt:perp",
    label: "XRP/USDT",
    provider: PROVIDER_B,
    instType: PERPETUAL,
    cells: sampleCells(0.5231, 0),
  },
  {
    value: "b:old-usdt:perp",
    label: "OLD/USDT",
    provider: PROVIDER_B,
    instType: PERPETUAL,
    disabled: true,
  },
];

/** Twelve providers ("Provider A" … "Provider L"). */
const MANY_PROVIDERS: SymbolPickerFacetOption[] = Array.from({ length: 12 }, (_, index) => {
  const letter = String.fromCharCode(65 + index);
  return { value: `provider-${letter.toLowerCase()}`, label: `Provider ${letter}` };
});

/** 6,000 generated markets: 500 per provider over three instrument types. */
const MANY_MARKETS: SymbolPickerOption[] = Array.from({ length: 6000 }, (_, index) => {
  const provider = MANY_PROVIDERS[index % MANY_PROVIDERS.length];
  const instType = [SPOT, PERPETUAL, FUTURES][Math.floor(index / 12) % 3];
  const base = `T${String(Math.floor(index / 36)).padStart(3, "0")}`;
  return {
    value: `${provider.value}:${base}:${instType.value}`,
    label: `${base}/USDT`,
    provider,
    instType,
    cells: sampleCells(((index * 7919) % 100000) / 100, ((index * 37) % 2001) / 100 - 10),
  };
});

/** Markets whose labels start with "O", given in an order that puts "O/USDT" after the others. */
const O_MARKETS: SymbolPickerOption[] = [
  { value: "a:atom-usdt:spot", label: "ATOM/USDT", provider: PROVIDER_A, instType: SPOT },
  { value: "a:ondo-usdt:spot", label: "ONDO/USDT", provider: PROVIDER_A, instType: SPOT },
  { value: "a:op-usdt:spot", label: "OP/USDT", provider: PROVIDER_A, instType: SPOT },
  { value: "a:o-usdt:spot", label: "O/USDT", provider: PROVIDER_A, instType: SPOT },
  { value: "a:ondo-usdt:perp", label: "ONDO/USDT", provider: PROVIDER_A, instType: PERPETUAL },
  { value: "a:op-usdt:perp", label: "OP/USDT", provider: PROVIDER_A, instType: PERPETUAL },
  { value: "a:o-usdt:perp", label: "O/USDT", provider: PROVIDER_A, instType: PERPETUAL },
  { value: "b:dot-usdt:perp", label: "DOT/USDT", provider: PROVIDER_B, instType: PERPETUAL },
  { value: "b:op-usdt:perp", label: "OP/USDT", provider: PROVIDER_B, instType: PERPETUAL },
  { value: "b:o-usdt:perp", label: "O/USDT", provider: PROVIDER_B, instType: PERPETUAL },
];

/** Line 2 of the dialog rows: what each base asset of the sample markets is. */
const BASE_NAMES: Record<string, string> = {
  BTC: "Bitcoin",
  ETH: "Ethereum",
  SOL: "Solana",
  XRP: "XRP",
  OLD: "Delisted token",
};

/** The sample markets with a description, and more providers for BTC and ETH. */
const DIALOG_MARKETS: SymbolPickerOption[] = [
  ...MARKETS,
  {
    value: "c:btc-usdt:perp",
    label: "BTC/USDT",
    provider: PROVIDER_C,
    instType: PERPETUAL,
    cells: sampleCells(64219.3, 1.86),
  },
  {
    value: "c:eth-usdt:spot",
    label: "ETH/USDT",
    provider: PROVIDER_C,
    instType: SPOT,
    cells: sampleCells(3119.9, -0.61),
  },
  {
    value: "c:btc-usdt:futures",
    label: "BTC/USDT",
    provider: PROVIDER_C,
    instType: FUTURES,
    cells: sampleCells(64480, 2.04),
  },
].map((option) => {
  const base = option.label.split("/")[0];
  const name = BASE_NAMES[base] ?? base;
  return {
    ...option,
    description: `${name} / Tether${option.instType.value === SPOT.value ? "" : ` ${option.instType.label.toLowerCase()}`}`,
  };
});

/** The sample compare actions of a dialog row's "More" menu. */
function compareActions(
  option: SymbolPickerOption,
  onAdd: (value: string, target: string) => void,
): ActionMenuEntry[] {
  return [
    {
      kind: "action",
      id: "same-scale",
      label: "Add on the same % scale",
      onSelect: () => onAdd(option.value, "same % scale"),
    },
    {
      kind: "action",
      id: "new-scale",
      label: "Add on a new price scale",
      onSelect: () => onAdd(option.value, "new price scale"),
    },
    {
      kind: "action",
      id: "new-pane",
      label: "Add in a new pane",
      onSelect: () => onAdd(option.value, "new pane"),
    },
  ];
}

/** Moves a picked market to the front of the recents. */
function withRecent(recents: readonly string[], value: string): string[] {
  return [value, ...recents.filter((item) => item !== value)];
}

/**
 * Market picker in the Trade style: a two-line trigger (market, then "provider · type") that opens
 * an exchange-style selector. A provider pane (with market counts) sits beside a search field,
 * type tabs ("★ Favorites", "All", one per type) and a sortable, virtualized market table with
 * optional caller columns. Plain data only: values are opaque and labels show as given.
 */
const meta = {
  title: "Components/SymbolPicker",
  component: SymbolPicker,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
    placeholder: { control: "text" },
    emptyText: { control: "text" },
    disabled: { control: "boolean" },
    popoverSize: { control: "select", options: ["default", "full"] },
    providerLocked: { control: "boolean" },
    options: { control: false },
    columns: { control: false },
    value: { control: false },
    onChange: { control: false },
  },
  args: {
    options: MARKETS,
    value: null,
    onChange: () => {},
  },
} satisfies Meta<typeof SymbolPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Single choice with favorites, recents and two caller columns (sample data). "All" groups the
 * markets by type; the "★ Favorites" tab lists the favorites by type, then the recents; the
 * headers sort asc → desc → unsorted.
 */
export const SingleWithFavorites: Story = {
  render: function SingleWithFavoritesStory() {
    const [value, setValue] = useState<string | null>("a:btc-usdt:perp");
    const [favorites, setFavorites] = useState<string[]>(["a:eth-usdt:perp"]);
    const [recents, setRecents] = useState<string[]>(["b:xrp-usdt:perp", "a:eth-usdt:perp"]);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={MARKETS}
          columns={COLUMNS}
          value={value}
          onChange={(next) => {
            setValue(next);
            if (next) setRecents((current) => [next, ...current.filter((item) => item !== next)]);
          }}
          favoriteValues={favorites}
          recentValues={recents}
          onToggleFavorite={(market) =>
            setFavorites((current) =>
              current.includes(market)
                ? current.filter((item) => item !== market)
                : [market, ...current],
            )
          }
          hint="Search looks through the selected tab"
        />
      </div>
    );
  },
};

/**
 * Search ranking: type "o". "All" groups the matches by type ("Spot (4)", "Perpetual (6)") and
 * each group starts with "O/USDT" (the first word equals the search), then "ONDO/USDT" and
 * "OP/USDT" (the first word starts with it), then other matches. The "Perpetual" tab lists only
 * perpetuals, flat, with "O/USDT" on top; switching tabs keeps the search. A column sort orders
 * the rows instead.
 */
export const SearchRanking: Story = {
  render: function SearchRankingStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={O_MARKETS}
          value={value}
          onChange={setValue}
          hint='Type "o": O/USDT comes first in each type group'
        />
      </div>
    );
  },
};

/** Several markets; `[]` is "All markets" and the popover stays open while picking. */
export const Multiple: Story = {
  render: function MultipleStory() {
    const [values, setValues] = useState<string[]>([]);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          label="Markets"
          multiple
          options={MARKETS}
          value={values}
          onChange={setValues}
        />
      </div>
    );
  },
};

/** `emptyMeansAll={false}`: no "All markets" row, and `[]` shows the placeholder. */
export const MultipleWithoutAll: Story = {
  render: function MultipleWithoutAllStory() {
    const [values, setValues] = useState<string[]>([]);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          label="Markets"
          placeholder="Select markets"
          multiple
          emptyMeansAll={false}
          options={MARKETS}
          value={values}
          onChange={setValues}
          error={values.length ? undefined : "Pick at least one market"}
        />
      </div>
    );
  },
};

/** The Trade page: the provider pane shows only the credential's provider, and it is locked. */
export const LockedProvider: Story = {
  render: function LockedProviderStory() {
    const [value, setValue] = useState<string | null>(null);
    const [instType, setInstType] = useState<string | null>("perpetual");
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={MARKETS}
          value={value}
          onChange={setValue}
          provider="provider-a"
          providerLocked
          instType={instType}
          onInstTypeChange={setInstType}
        />
      </div>
    );
  },
};

/**
 * Twelve providers and 6,000 markets: the provider pane with counts, and the virtualized list
 * (every match is reachable; only the visible rows render). On "All" the markets group by type;
 * scrolling keeps the current group's heading ("Spot (2000)" …) pinned at the top until the next
 * one pushes it out.
 */
export const ManyProviders: Story = {
  render: function ManyProvidersStory() {
    const [value, setValue] = useState<string | null>(null);
    const [favorites, setFavorites] = useState<string[]>([]);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={MANY_MARKETS}
          providers={MANY_PROVIDERS}
          columns={COLUMNS}
          value={value}
          onChange={setValue}
          favoriteValues={favorites}
          onToggleFavorite={(market) =>
            setFavorites((current) =>
              current.includes(market)
                ? current.filter((item) => item !== market)
                : [market, ...current],
            )
          }
        />
      </div>
    );
  },
};

/** `clearable`: a "None" row picks `null`, which shows the placeholder. */
export const Clearable: Story = {
  render: function ClearableStory() {
    const [value, setValue] = useState<string | null>("b:btc-usdt:spot");
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={MARKETS}
          value={value}
          onChange={setValue}
          clearable
          placeholder="Any market"
        />
      </div>
    );
  },
};

/** A provider without markets: its count is 0 and the list shows `emptyText`. */
export const EmptyProvider: Story = {
  render: function EmptyProviderStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          options={MARKETS}
          providers={[PROVIDER_A, PROVIDER_B, PROVIDER_C]}
          value={value}
          onChange={setValue}
          emptyText="No markets for this provider"
        />
      </div>
    );
  },
};

/** A saved value that is not among the options shows as is. */
export const MissingValue: Story = {
  render: function MissingValueStory() {
    const [value, setValue] = useState<string | null>("z:legacy-market");
    return (
      <div className="max-w-sm">
        <SymbolPicker options={MARKETS} value={value} onChange={setValue} />
      </div>
    );
  },
};

/** `disabled`: the selection shows without a picker. */
export const Disabled: Story = {
  render: function DisabledStory() {
    return (
      <div className="max-w-sm">
        <SymbolPicker options={MARKETS} value="b:btc-usdt:spot" onChange={() => {}} disabled />
      </div>
    );
  },
};

/**
 * `presentation="dialog"`: the trigger ends with a search icon and opens the modal symbol search
 * (full screen on small screens). Search field with Clear, provider chips, type chips with
 * "★ Favorites", "Recent symbols" first in "All" without a search, and rows with the label, the
 * description and type tag, the provider and a "+N" that lists the same market on the other
 * providers (BTC/USDT perpetual is on three). Focus starts in the search and returns to the
 * trigger on close.
 */
export const DialogSearch: Story = {
  render: function DialogSearchStory() {
    const [value, setValue] = useState<string | null>("a:btc-usdt:perp");
    const [favorites, setFavorites] = useState<string[]>(["a:eth-usdt:perp"]);
    const [recents, setRecents] = useState<string[]>(["b:xrp-usdt:perp", "a:eth-usdt:spot"]);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          presentation="dialog"
          options={DIALOG_MARKETS}
          value={value}
          onChange={(next) => {
            setValue(next);
            if (next) setRecents((current) => withRecent(current, next));
          }}
          favoriteValues={favorites}
          recentValues={recents}
          onToggleFavorite={(market) =>
            setFavorites((current) =>
              current.includes(market)
                ? current.filter((item) => item !== market)
                : [market, ...current],
            )
          }
        />
      </div>
    );
  },
};

/**
 * The compare dialog: several markets (`multiple`, the dialog stays open while picking), the
 * title "Compare symbol", an `accessory` line under the search and a "More" menu per row
 * (`rowActions`) with the ways to add a market.
 */
export const DialogCompare: Story = {
  render: function DialogCompareStory() {
    const [values, setValues] = useState<string[]>([]);
    const [last, setLast] = useState("Nothing added yet");
    return (
      <div className="flex max-w-sm flex-col gap-2">
        <SymbolPicker
          presentation="dialog"
          dialogTitle="Compare symbol"
          label="Compare"
          placeholder="Add symbol"
          multiple
          emptyMeansAll={false}
          options={DIALOG_MARKETS}
          value={values}
          onChange={setValues}
          recentValues={["b:btc-usdt:perp", "a:sol-usdt:perp"]}
          accessory={
            <Text as="p" variant="caption" tone="muted">
              Picked symbols overlay the chart on the same % scale.
            </Text>
          }
          rowActions={(option) =>
            compareActions(option, (market, target) => {
              setValues((current) => (current.includes(market) ? current : [...current, market]));
              setLast(`${market} on ${target}`);
            })
          }
        />
        <Text as="p" variant="caption" tone="muted">
          Last action: {last}
        </Text>
      </div>
    );
  },
};

/**
 * Opened from outside with a search: "Type B" opens the dialog with "B" in the search field, as
 * after a letter typed on a chart (`open`, `query` and `onQueryChange` controlled). A close from
 * inside clears the search.
 */
export const DialogControlled: Story = {
  render: function DialogControlledStory() {
    const [value, setValue] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    return (
      <div className="flex max-w-sm flex-col items-start gap-2">
        <SymbolPicker
          presentation="dialog"
          options={DIALOG_MARKETS}
          value={value}
          onChange={setValue}
          open={open}
          onOpenChange={setOpen}
          query={query}
          onQueryChange={setQuery}
        />
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            setQuery("B");
            setOpen(true);
          }}
        >
          Type B
        </Button>
        <Text as="p" variant="caption" tone="muted">
          Search: {query === "" ? "(empty)" : query}
        </Text>
      </div>
    );
  },
};

/**
 * The dialog with caller columns and 6,000 markets on twelve providers: the provider chips
 * scroll sideways, the header sorts like the popover's and lines up with the rows, and only the
 * visible rows render.
 */
export const DialogManyProviders: Story = {
  render: function DialogManyProvidersStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <SymbolPicker
          presentation="dialog"
          options={MANY_MARKETS}
          providers={MANY_PROVIDERS}
          columns={COLUMNS}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/**
 * The dialog with a locked provider and a "None" row: no provider chips, and every row is on
 * the one provider, so no row has a "+N".
 */
export const DialogLockedProvider: Story = {
  render: function DialogLockedProviderStory() {
    const [value, setValue] = useState<string | null>("a:eth-usdt:perp");
    return (
      <div className="max-w-sm">
        <SymbolPicker
          presentation="dialog"
          options={DIALOG_MARKETS}
          value={value}
          onChange={setValue}
          provider="provider-a"
          providerLocked
          clearable
          placeholder="Any market"
        />
      </div>
    );
  },
};

/** The popover with a controlled `open` and a starting search ("ETH"), and an `accessory`. */
export const PopoverControlled: Story = {
  render: function PopoverControlledStory() {
    const [value, setValue] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    return (
      <div className="flex max-w-sm flex-col items-start gap-2">
        <SymbolPicker
          options={DIALOG_MARKETS}
          value={value}
          onChange={setValue}
          open={open}
          onOpenChange={setOpen}
          query="ETH"
          accessory={
            <Text as="p" variant="caption" tone="muted">
              Showing markets of every provider.
            </Text>
          }
        />
        <Button type="button" size="sm" variant="secondary" onClick={() => setOpen(true)}>
          Open with "ETH"
        </Button>
      </div>
    );
  },
};
