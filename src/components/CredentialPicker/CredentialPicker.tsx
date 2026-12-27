"use client";

import { useId, useMemo, useState } from "react";
import { distinctFacets } from "../PickerParts/pickerOptions";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import {
  PickerShell,
  type PickerPopoverSize,
  type PickerVariant,
} from "../PickerParts/PickerShell";
import { usePickerOpen } from "../PickerParts/usePickerOpen";
import {
  CREDENTIAL_PICKER_MODES,
  type CredentialPickerCell,
  type CredentialPickerColumn,
  type CredentialPickerMode,
  type CredentialPickerOption,
  type CredentialPickerTriggerColumn,
  type CredentialPickerTriggerLayout,
} from "./credentialPickerOptions";
import { CredentialPickerPanel } from "./CredentialPickerPanel";
import { CredentialPickerSelection } from "./CredentialPickerSelection";
import { credentialPickerTrigger } from "./credentialPickerTrigger";

export type {
  CredentialPickerCell,
  CredentialPickerCellTone,
  CredentialPickerColumn,
  CredentialPickerFacetOption,
  CredentialPickerMode,
  CredentialPickerOption,
  CredentialPickerTriggerColumn,
  CredentialPickerTriggerLayout,
} from "./credentialPickerOptions";

/**
 * Popover width: `default` is a wide panel (about 720px with the provider pane); `full` takes the
 * trigger's width, but from `sm` never less than the layout needs.
 */
export type CredentialPickerPopoverSize = PickerPopoverSize;

/** Trigger look; both keep the 36px control height. */
export type CredentialPickerVariant = PickerVariant;

export interface CredentialPickerBaseProps {
  /** The accounts to pick from. Plain data: the picker never fetches or interprets values. */
  options: readonly CredentialPickerOption[];
  /** Field label above the trigger; an empty string hides it. Defaults to "Credential". */
  label?: string;
  /** Hint below the trigger, linked with `aria-describedby`. */
  hint?: string;
  /** Error below the trigger (instead of the hint); sets `aria-invalid`. */
  error?: string;
  /** Trigger text without a selection (single choice). Defaults to "Select a credential". */
  placeholder?: string;
  /** Static trigger text without options. Defaults to "No available credentials". */
  noOptionsText?: string;
  /**
   * Trigger text for a single value missing from `options`. Defaults to "Unavailable account".
   */
  unavailableText?: string;
  /** Shown in the list when no account matches. Defaults to "No matching credentials". */
  emptyText?: string;
  /** Show the selection without a picker (display only). Without options it is static as well. */
  disabled?: boolean;
  /** Fill the parent's width and height. */
  block?: boolean;
  /** `text`: plain text in a header or toolbar (default). `field`: the kit field look, for forms and filters. */
  variant?: CredentialPickerVariant;
  /** Popover width. Defaults to `default`. */
  popoverSize?: CredentialPickerPopoverSize;
  /** Accessible name of the trigger, for example when `label` is hidden. */
  ariaLabel?: string;
  /** Called when the popover opens or closes (also when the picker turns static while open). */
  onOpenChange?: (open: boolean) => void;
  /**
   * Table columns after "Account" (for example Equity and uPnL), filled from `option.cells`.
   * Every column sorts by the cells' `sortValue`; cells without one sort last.
   */
  columns?: readonly CredentialPickerColumn[];
  /**
   * Cells on the trigger's line 2, in order (see `CredentialPickerTriggerColumn`). Defaults to
   * none: line 2 is "<provider> · <detail>".
   */
  triggerColumns?: readonly CredentialPickerTriggerColumn[];
  /**
   * Where the trigger shows `triggerColumns`. `inline` (the default): on line 2 after the details.
   * `side`: a right-aligned value column after the name and details, one value per line in column
   * order (the first column on line 1, the second on line 2), without labels and in the cells'
   * tones like the list rows (a missing cell shows a muted "—"). The values never truncate; the
   * name and "provider · detail" do. Both layouts keep the 36px trigger, for example `side` for a
   * narrow chart header.
   */
  triggerLayout?: CredentialPickerTriggerLayout;
  /**
   * With `triggerLayout="inline"`: line 2's details ("provider · detail" and the plain trigger
   * cells) read first and are cut only at their end; the labeled trigger cells after them take
   * the room left, keep their tones, and are cut at their end or left out when the line is full,
   * for example in a narrow chart tile among several. Defaults to `false`: the labeled cells never
   * truncate and the details give way. The `side` layout has no labeled cells on line 2.
   */
  triggerDetailsFirst?: boolean;
  /**
   * Trigger cells that replace the default ones (the shown account's `cells`, or `allCells` for
   * "All credentials"), for example live values; the list keeps `option.cells`. With several
   * accounts selected only these cells show.
   */
  triggerCells?: Readonly<Record<string, CredentialPickerCell>>;
}

/** One account; picking a row closes the popover. */
export interface CredentialPickerSingleProps extends CredentialPickerBaseProps {
  /** Single choice (the default): one account, and the popover closes on pick. */
  multiple?: false;
  /**
   * The selected account value; `null` shows the placeholder. A value missing from `options`
   * shows `unavailableText`.
   */
  value: string | null;
  /** Called with the picked account's value (exactly as in `options`); never with `null`. */
  onChange: (value: string) => void;
}

/**
 * Several accounts; `[]` means every account. An "All credentials" row (hidden while searching)
 * picks `[]`, and the popover stays open while picking.
 */
export interface CredentialPickerMultipleProps extends CredentialPickerBaseProps {
  /** Multiple choice: several accounts, with an "All credentials" row; the popover stays open. */
  multiple: true;
  /** The selected account values; `[]` is "All credentials". */
  value: readonly string[];
  /**
   * Called with the next selection: picking an account adds or removes its value (in pick
   * order), and "All credentials" calls it with `[]`.
   */
  onChange: (values: string[]) => void;
  /** Cells of the "All credentials" row and trigger, for example the totals. */
  allCells?: Readonly<Record<string, CredentialPickerCell>>;
}

export type CredentialPickerProps = CredentialPickerSingleProps | CredentialPickerMultipleProps;

const NO_COLUMNS: readonly CredentialPickerColumn[] = [];
const NO_TRIGGER_COLUMNS: readonly CredentialPickerTriggerColumn[] = [];

/**
 * Account (credential) picker with the `SymbolPicker` design: a two-line trigger (demo marker and
 * name, then "provider · detail" with optional cells, or the cells in a value column with
 * `triggerLayout="side"`) that opens a selector with a provider pane
 * (counts), a search field, "All | Live | Demo" mode tabs (when both modes exist) and a sortable,
 * virtualized account table with optional caller columns (grouped by provider on "All", under
 * pinned group headings). Single or multiple choice. Values are
 * opaque and labels show exactly as given.
 */
export function CredentialPicker(props: CredentialPickerProps) {
  const {
    options,
    label = "Credential",
    hint,
    error,
    placeholder = "Select a credential",
    noOptionsText = "No available credentials",
    unavailableText = "Unavailable account",
    emptyText = "No matching credentials",
    disabled = false,
    block = false,
    variant = "text",
    popoverSize = "default",
    ariaLabel,
    onOpenChange,
    columns = NO_COLUMNS,
    triggerColumns = NO_TRIGGER_COLUMNS,
    triggerLayout = "inline",
    triggerDetailsFirst = false,
    triggerCells,
  } = props;
  const listboxId = useId();
  const [internalProvider, setInternalProvider] = useState<string | null>(null);
  const [internalMode, setInternalMode] = useState<CredentialPickerMode | null>(null);

  const providers = useMemo(() => distinctFacets(options, (option) => option.provider), [options]);
  const modes = useMemo(
    () =>
      CREDENTIAL_PICKER_MODES.filter((mode) =>
        options.some((option) => option.mode === mode.value),
      ).map((mode) => mode.value),
    [options],
  );
  const paneProviders = providers.length > 1 ? providers : null;
  // A choice the options no longer have reads as "All".
  const activeProvider =
    paneProviders?.some((provider) => provider.value === internalProvider) === true
      ? internalProvider
      : null;
  const activeMode =
    modes.length > 1 && internalMode !== null && modes.includes(internalMode) ? internalMode : null;

  const optionByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );
  const selectedValues: readonly string[] = props.multiple
    ? props.value
    : props.value === null
      ? []
      : [props.value];
  const allCells = props.multiple ? props.allCells : undefined;

  const isStatic = disabled || !options.length;
  const [open, setOpen] = usePickerOpen(isStatic, onOpenChange);

  const selectRow = (row: PickerItemRow<CredentialPickerOption>) => {
    switch (row.kind) {
      case "all":
        if (props.multiple) props.onChange([]);
        return;
      case "none":
        return;
      case "option":
        if (!props.multiple) {
          props.onChange(row.option.value);
          setOpen(false);
          return;
        }
        props.onChange(
          props.value.includes(row.option.value)
            ? props.value.filter((item) => item !== row.option.value)
            : [...props.value, row.option.value],
        );
        return;
    }
  };

  const trigger = credentialPickerTrigger({
    options,
    optionByValue,
    multiple: props.multiple === true,
    values: selectedValues,
    triggerColumns,
    triggerLayout,
    triggerCells,
    allCells,
    placeholder,
    noOptionsText,
    unavailableText,
  });
  return (
    <PickerShell
      label={label}
      hint={hint}
      error={error}
      block={block}
      variant={variant}
      popoverSize={popoverSize}
      pane={paneProviders !== null}
      ariaLabel={ariaLabel}
      isStatic={isStatic}
      open={open}
      onOpenChange={setOpen}
      selection={<CredentialPickerSelection trigger={trigger} detailsFirst={triggerDetailsFirst} />}
    >
      <CredentialPickerPanel
        listboxId={listboxId}
        ariaLabel={ariaLabel || label || "Credentials"}
        options={options}
        multiple={props.multiple === true}
        selectedValues={selectedValues}
        allCells={allCells}
        emptyText={emptyText}
        paneProviders={paneProviders}
        provider={activeProvider}
        onProviderChange={setInternalProvider}
        modes={modes}
        mode={activeMode}
        onModeChange={setInternalMode}
        columns={columns}
        onSelectRow={selectRow}
      />
    </PickerShell>
  );
}
