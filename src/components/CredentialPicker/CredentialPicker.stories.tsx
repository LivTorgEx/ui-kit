import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CredentialPicker,
  type CredentialPickerCell,
  type CredentialPickerColumn,
  type CredentialPickerFacetOption,
  type CredentialPickerOption,
  type CredentialPickerTriggerColumn,
} from "./CredentialPicker";

const PROVIDER_A = { value: "provider-a", label: "Provider A" };
const PROVIDER_B = { value: "provider-b", label: "Provider B" };

/** Sample caller columns; an app fills their cells from its balances. */
const COLUMNS: CredentialPickerColumn[] = [
  { id: "equity", label: "Equity" },
  { id: "upnl", label: "uPnL" },
];

/** Equity as a plain value on the trigger's line 2, then a coloured "uPnL <value>". */
const TRIGGER_COLUMNS: CredentialPickerTriggerColumn[] = [
  { id: "equity" },
  { id: "upnl", label: "uPnL" },
];

/** Sample number text: "1,234.56 USDT". */
function usdt(value: number): string {
  return `${value.toLocaleString("en-US", { maximumFractionDigits: 2 })} USDT`;
}

/** "Equity" and "uPnL" cells of sample balance data. */
function sampleCells(equity: number, upnl: number): Record<string, CredentialPickerCell> {
  return {
    equity: { display: usdt(equity), sortValue: equity },
    upnl: {
      display: `${upnl > 0 ? "+" : upnl < 0 ? "−" : ""}${usdt(Math.abs(upnl))}`,
      sortValue: upnl,
      tone: upnl > 0 ? "positive" : upnl < 0 ? "loss" : "muted",
    },
  };
}

const ACCOUNTS: CredentialPickerOption[] = [
  {
    value: "credential-1",
    label: "Main",
    provider: PROVIDER_A,
    mode: "live",
    detail: "Trading",
    cells: sampleCells(1250.4, 12.5),
  },
  {
    value: "credential-2",
    label: "Scalping",
    provider: PROVIDER_A,
    mode: "live",
    detail: "Trading",
    cells: sampleCells(310.08, -3.2),
  },
  {
    value: "credential-3",
    label: "Sandbox",
    provider: PROVIDER_A,
    mode: "demo",
    detail: "Trading",
    cells: sampleCells(10000, 0),
  },
  // No balance yet: the cells show "—" and the row sorts last.
  { value: "credential-4", label: "Hedge", provider: PROVIDER_B, mode: "live", detail: "Futures" },
  {
    value: "credential-5",
    label: "Paper",
    provider: PROVIDER_B,
    mode: "demo",
    cells: sampleCells(5000, 42.75),
  },
  {
    value: "credential-6",
    label: "Old key",
    provider: PROVIDER_B,
    mode: "live",
    detail: "Disabled",
    disabled: true,
  },
];

/** Totals of the sample accounts, for "All credentials". */
const ALL_CELLS = sampleCells(16560.48, 52.05);

/** Twelve providers ("Provider A" … "Provider L"). */
const MANY_PROVIDERS: CredentialPickerFacetOption[] = Array.from({ length: 12 }, (_, index) => {
  const letter = String.fromCharCode(65 + index);
  return { value: `provider-${letter.toLowerCase()}`, label: `Provider ${letter}` };
});

/** 600 generated accounts: 50 per provider, every third one a demo account. */
const MANY_ACCOUNTS: CredentialPickerOption[] = Array.from({ length: 600 }, (_, index) => ({
  value: `credential-${index}`,
  label: `Account ${String(index).padStart(3, "0")}`,
  provider: MANY_PROVIDERS[index % MANY_PROVIDERS.length],
  mode: index % 3 === 0 ? "demo" : "live",
  detail: index % 2 ? "Trading" : "Funding",
  cells: sampleCells(((index * 7919) % 100000) / 10, ((index * 37) % 2001) / 10 - 100),
}));

/**
 * Account (credential) picker with the `SymbolPicker` design: a two-line trigger (demo marker and
 * name, then "provider · detail" with optional cells) that opens a provider pane with counts, a
 * search field, "All | Live | Demo" mode tabs and a sortable, virtualized account table. Plain
 * data only: values are opaque and labels show as given.
 */
const meta = {
  title: "Components/CredentialPicker",
  component: CredentialPicker,
  tags: ["autodocs"],
  argTypes: {
    label: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
    placeholder: { control: "text" },
    emptyText: { control: "text" },
    disabled: { control: "boolean" },
    variant: { control: "select", options: ["text", "field"] },
    popoverSize: { control: "select", options: ["default", "full"] },
    options: { control: false },
    columns: { control: false },
    value: { control: false },
    onChange: { control: false },
  },
  args: {
    options: ACCOUNTS,
    value: null,
    onChange: () => {},
  },
} satisfies Meta<typeof CredentialPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Single choice with Equity and uPnL columns. Demo accounts carry the flask marker, "Old key" is
 * disabled, and the trigger's line 2 shows the equity, then a coloured uPnL.
 */
export const Single: Story = {
  render: function SingleStory() {
    const [value, setValue] = useState<string | null>("credential-1");
    return (
      <div className="max-w-sm">
        <CredentialPicker
          options={ACCOUNTS}
          columns={COLUMNS}
          triggerColumns={TRIGGER_COLUMNS}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/**
 * `triggerCells` replace the selected account's cells on the trigger only (for example live
 * values); the list keeps the option cells.
 */
export const LiveTriggerValues: Story = {
  render: function LiveTriggerValuesStory() {
    const [value, setValue] = useState<string | null>("credential-1");
    return (
      <div className="h-12 max-w-sm">
        <CredentialPicker
          label=""
          ariaLabel="Credential"
          block
          popoverSize="full"
          options={ACCOUNTS}
          columns={COLUMNS}
          triggerColumns={TRIGGER_COLUMNS}
          triggerCells={sampleCells(1180.1, -57.35)}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/**
 * `triggerLayout="side"` for a narrow header: the name and "provider · detail" truncate on the
 * left, and the trigger columns stand in a right-aligned value column, the equity on line 1 and
 * the coloured uPnL on line 2 (values only).
 */
export const SideTriggerValues: Story = {
  render: function SideTriggerValuesStory() {
    const [value, setValue] = useState<string | null>("credential-1");
    return (
      <div className="h-12 max-w-xs">
        <CredentialPicker
          label=""
          ariaLabel="Credential"
          block
          popoverSize="full"
          options={ACCOUNTS}
          columns={COLUMNS}
          triggerColumns={TRIGGER_COLUMNS}
          triggerLayout="side"
          triggerCells={sampleCells(1180.1, -57.35)}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/**
 * `triggerDetailsFirst` for a narrow `inline` trigger, for example a chart tile among several:
 * line 2's "provider · detail · equity" reads first and is cut only at its end, and the red uPnL
 * takes the room left. In the narrow trigger it is left out; in the wider one it reads in full.
 */
export const DetailsFirstTriggerValues: Story = {
  render: function DetailsFirstTriggerValuesStory() {
    const [value, setValue] = useState<string | null>("credential-1");
    return (
      <div className="flex flex-col gap-4">
        <div className="h-12 w-48">
          <CredentialPicker
            label=""
            ariaLabel="Credential"
            block
            popoverSize="full"
            options={ACCOUNTS}
            columns={COLUMNS}
            triggerColumns={TRIGGER_COLUMNS}
            triggerDetailsFirst
            triggerCells={sampleCells(1180.1, -57.35)}
            value={value}
            onChange={setValue}
          />
        </div>
        <div className="h-12 w-96">
          <CredentialPicker
            label=""
            ariaLabel="Credential"
            block
            popoverSize="full"
            options={ACCOUNTS}
            columns={COLUMNS}
            triggerColumns={TRIGGER_COLUMNS}
            triggerDetailsFirst
            triggerCells={sampleCells(1180.1, -57.35)}
            value={value}
            onChange={setValue}
          />
        </div>
      </div>
    );
  },
};

/**
 * Several accounts in the field look: `[]` is "All credentials" (with the totals of `allCells`),
 * and the popover stays open while picking.
 */
export const Multiple: Story = {
  render: function MultipleStory() {
    const [values, setValues] = useState<string[]>([]);
    return (
      <div className="max-w-sm">
        <CredentialPicker
          label="Credentials"
          variant="field"
          popoverSize="full"
          multiple
          options={ACCOUNTS}
          columns={COLUMNS}
          triggerColumns={[{ id: "equity" }]}
          allCells={ALL_CELLS}
          value={values}
          onChange={setValues}
        />
      </div>
    );
  },
};

/** The field look, for forms and filters, with a hint. */
export const Field: Story = {
  render: function FieldStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <CredentialPicker
          variant="field"
          label="Bind a credential"
          hint="Only accounts of the required provider"
          options={ACCOUNTS}
          columns={COLUMNS}
          value={value}
          onChange={setValue}
          error={value ? undefined : "Pick a credential"}
        />
      </div>
    );
  },
};

/** Only live accounts of one provider: no provider pane and no mode tabs. */
export const OneProviderLiveOnly: Story = {
  render: function OneProviderLiveOnlyStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <CredentialPicker
          options={ACCOUNTS.filter(
            (option) => option.provider.value === PROVIDER_A.value && option.mode === "live",
          )}
          columns={COLUMNS}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/**
 * Twelve providers and 600 accounts: the provider pane with counts and the virtualized list. On
 * "All" the accounts group by provider ("Provider A (50)" …); scrolling keeps the current group's
 * heading pinned at the top until the next one pushes it out. Picking one provider lists its
 * accounts flat.
 */
export const ManyProviders: Story = {
  render: function ManyProvidersStory() {
    const [value, setValue] = useState<string | null>(null);
    return (
      <div className="max-w-sm">
        <CredentialPicker
          options={MANY_ACCOUNTS}
          columns={COLUMNS}
          triggerColumns={TRIGGER_COLUMNS}
          value={value}
          onChange={setValue}
        />
      </div>
    );
  },
};

/** A saved value that is not among the options reads "Unavailable account". */
export const MissingValue: Story = {
  render: function MissingValueStory() {
    const [value, setValue] = useState<string | null>("credential-removed");
    return (
      <div className="max-w-sm">
        <CredentialPicker options={ACCOUNTS} value={value} onChange={setValue} />
      </div>
    );
  },
};

/** Without options the trigger is static: "No available credentials". */
export const NoOptions: Story = {
  render: function NoOptionsStory() {
    return (
      <div className="max-w-sm">
        <CredentialPicker options={[]} value={null} onChange={() => {}} />
      </div>
    );
  },
};

/** `disabled`: the selection shows without a picker. */
export const Disabled: Story = {
  render: function DisabledStory() {
    return (
      <div className="max-w-sm">
        <CredentialPicker
          label=""
          options={ACCOUNTS}
          triggerColumns={TRIGGER_COLUMNS}
          value="credential-3"
          onChange={() => {}}
          disabled
        />
      </div>
    );
  },
};
