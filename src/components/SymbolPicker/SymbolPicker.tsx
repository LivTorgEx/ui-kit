"use client";

import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { ActionMenuEntry } from "../ActionMenu/ActionMenu";
import type { IconComponent } from "../Icon/Icon";
import { distinctFacets } from "../PickerParts/pickerOptions";
import { PickerLines } from "../PickerParts/PickerLines";
import { PickerPlaceholder } from "../PickerParts/PickerPlaceholder";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import {
  PickerShell,
  type PickerPopoverSize,
  type PickerSize,
  type PickerVariant,
} from "../PickerParts/PickerShell";
import { SymbolPickerDialog } from "./SymbolPickerDialog";
import type { SymbolPickerLeadingRow } from "./symbolPickerListRows";
import type {
  SymbolPickerColumn,
  SymbolPickerFacetOption,
  SymbolPickerOption,
  SymbolPickerPresentation,
} from "./symbolPickerOptions";
import { SymbolPickerPanel } from "./SymbolPickerPanel";
import { selectionLines } from "./symbolPickerSelection";
import { useSymbolPickerOpen } from "./useSymbolPickerOpen";

export type {
  SymbolPickerCell,
  SymbolPickerCellTone,
  SymbolPickerColumn,
  SymbolPickerFacetOption,
  SymbolPickerOption,
  SymbolPickerPresentation,
} from "./symbolPickerOptions";

/**
 * Popover width: `default` is a wide panel (about 720px with the provider pane); `full` takes the
 * trigger's width, but from `sm` never less than the layout needs.
 */
export type SymbolPickerPopoverSize = PickerPopoverSize;

/** Trigger look; both keep the control height of `size`. */
export type SymbolPickerVariant = PickerVariant;

/** Trigger height: `md` the 36px Trade control (default), `sm` the 32px toolbar size. */
export type SymbolPickerSize = PickerSize;

export interface SymbolPickerBaseProps {
  /** The markets to pick from. Plain data: the picker never fetches or interprets values. */
  options: readonly SymbolPickerOption[];
  /** Field label above the trigger; an empty string hides it. Defaults to "Market". */
  label?: string;
  /** Hint below the trigger, linked with `aria-describedby`. */
  hint?: string;
  /** Error below the trigger (instead of the hint); sets `aria-invalid`. */
  error?: string;
  /** Trigger text without a selection. Defaults to "Select market". */
  placeholder?: string;
  /** Shown in the list when no market matches. Defaults to "No markets found". */
  emptyText?: string;
  /**
   * Show the selection without a picker. The picker is static as well without options when there
   * is no provider to switch to.
   */
  disabled?: boolean;
  /** Fill the parent's width and height. */
  block?: boolean;
  /** `text`: plain text in a header or toolbar (default). `field`: the kit field look, for forms and filters. */
  variant?: SymbolPickerVariant;
  /** Trigger height: `md` (36px, default) or `sm` (32px, beside the `sm` buttons of a toolbar). */
  size?: SymbolPickerSize;
  /**
   * `popover` (default): the panel opens under the trigger. `dialog`: the trigger shows a search
   * icon at its end and opens a modal symbol search (full screen on small screens): the search
   * field, provider and type chips, "Recent symbols", and rows with the description, type tag,
   * provider and a "+N" that lists the same market (equal label and type) on other providers.
   */
  presentation?: SymbolPickerPresentation;
  /**
   * The trigger is a square icon-only button with this icon instead of the selection and the
   * chevron (`popover`) or search icon (`dialog`), for a toolbar item such as "Compare or add
   * symbol". `ariaLabel` names it and is its tooltip. With nothing to pick it is a disabled
   * button.
   */
  triggerIcon?: IconComponent;
  /** Popover width (`popover` presentation). Defaults to `default`. */
  popoverSize?: SymbolPickerPopoverSize;
  /** Title of the `dialog` presentation. Defaults to "Symbol search". */
  dialogTitle?: ReactNode;
  /** Accessible name of the trigger, for example when `label` is hidden. */
  ariaLabel?: string;
  /**
   * Controlled open state of the popover or dialog; omit (`undefined`) for internal state. A
   * static picker shows closed.
   */
  open?: boolean;
  /**
   * Called when the picker asks to open or close (also when it turns static while open). With
   * `open` the owner applies the change.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Search text. With `onQueryChange` it is controlled, and a close from inside (a pick, Esc or
   * a click outside) clears it with `onQueryChange("")`. Without `onQueryChange` it is the text
   * the search starts with each time the picker opens, for example a key typed on a chart.
   */
  query?: string;
  /** Called with every search edit. */
  onQueryChange?: (query: string) => void;
  /** Caller content between the search field and the list, for example compare options. */
  accessory?: ReactNode;
  /**
   * The actions of a market's "More" menu (`dialog` rows), for example "Add to a new pane". An
   * empty list shows no menu on that row.
   */
  rowActions?: (option: SymbolPickerOption) => readonly ActionMenuEntry[];
  /**
   * Providers of the provider pane, in display order. Defaults to the distinct `option.provider`
   * values in first-seen order. The pane shows "All" and each provider with its market count for
   * the current search and type; it is hidden for a single provider that is not locked.
   */
  providers?: readonly SymbolPickerFacetOption[];
  /**
   * Controlled provider; `null` is "All". Omit (`undefined`) for internal state that starts at
   * "All".
   */
  provider?: string | null;
  /** Called with the picked provider (`null` for "All"). */
  onProviderChange?: (value: string | null) => void;
  /**
   * Lock the provider: the pane shows only the selected provider (or the first one when none is
   * selected), without "All", and it cannot change.
   */
  providerLocked?: boolean;
  /**
   * Instrument types of the type tabs, in display order; "All" and "Favorites" group the markets
   * by type in this order (other types follow). Defaults to the distinct
   * `option.instType` values of the options under the current provider, in first-seen order.
   */
  instTypes?: readonly SymbolPickerFacetOption[];
  /**
   * Controlled instrument type; `null` is "All". Omit (`undefined`) for internal state that starts
   * at "All". A provider change resets a type the new provider does not list to "All". The search
   * applies to the selected type tab and provider; picking a tab keeps the search.
   */
  instType?: string | null;
  /** Called with the picked instrument type (`null` for "All"). */
  onInstTypeChange?: (value: string | null) => void;
  /** Favorite market values, in display order. */
  favoriteValues?: readonly string[];
  /** Recently picked market values, newest first. */
  recentValues?: readonly string[];
  /**
   * Enables favorites: each row gets a star toggle (it does not select the row), and a leading
   * "Favorites" tab lists the favorites by type, then the recents that are not favorites.
   */
  onToggleFavorite?: (value: string) => void;
  /**
   * Extra table columns after "Market", filled from `option.cells`. Every column sorts by the
   * cells' `sortValue`.
   */
  columns?: readonly SymbolPickerColumn[];
}

/** One market; picking a row closes the popover. */
export interface SymbolPickerSingleProps extends SymbolPickerBaseProps {
  multiple?: false;
  /** The selected market value; `null` shows the placeholder. A value missing from `options` shows as is. */
  value: string | null;
  onChange: (value: string | null) => void;
  /** Adds a "None" row (with the placeholder text) that picks `null`. */
  clearable?: boolean;
}

/** Several markets. The popover stays open while picking. */
export interface SymbolPickerMultipleProps extends SymbolPickerBaseProps {
  multiple: true;
  /** The selected market values. */
  value: readonly string[];
  onChange: (values: string[]) => void;
  /**
   * `[]` means every market: an "All markets" row picks it and the trigger reads "All markets".
   * With `false` there is no such row and `[]` shows the placeholder. Defaults to `true`.
   */
  emptyMeansAll?: boolean;
}

export type SymbolPickerProps = SymbolPickerSingleProps | SymbolPickerMultipleProps;

/** The distinct instrument types of a provider's options (`null`: every option), first seen first. */
function providerInstTypes(
  options: readonly SymbolPickerOption[],
  provider: string | null,
): SymbolPickerFacetOption[] {
  return distinctFacets(
    provider === null ? options : options.filter((option) => option.provider.value === provider),
    (option) => option.instType,
  );
}

const NO_VALUES: readonly string[] = [];
const NO_COLUMNS: readonly SymbolPickerColumn[] = [];
const ALL_ROW: SymbolPickerLeadingRow = { kind: "all" };
const NONE_ROW: SymbolPickerLeadingRow = { kind: "none" };

/**
 * Market picker in the Trade style: a two-line trigger (market, then "provider · type") that
 * opens an exchange-style selector: a provider pane with counts, a search field, type tabs with
 * favorites and recents, and a sortable, virtualized market table with optional caller columns.
 * The `dialog` presentation opens the same choice as a modal symbol search instead. Single or
 * multiple choice. Values are opaque and labels show exactly as given.
 */
export function SymbolPicker(props: SymbolPickerProps) {
  const {
    options,
    label = "Market",
    hint,
    error,
    placeholder = "Select market",
    emptyText = "No markets found",
    disabled = false,
    block = false,
    variant = "text",
    size = "md",
    presentation = "popover",
    triggerIcon,
    popoverSize = "default",
    dialogTitle = "Symbol search",
    ariaLabel,
    open: openProp,
    onOpenChange,
    query,
    onQueryChange,
    accessory,
    rowActions,
    providers: providersProp,
    provider: providerProp,
    onProviderChange,
    providerLocked = false,
    instTypes: instTypesProp,
    instType: instTypeProp,
    onInstTypeChange,
    favoriteValues = NO_VALUES,
    recentValues = NO_VALUES,
    onToggleFavorite,
    columns = NO_COLUMNS,
  } = props;
  const listboxId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const [internalProvider, setInternalProvider] = useState<string | null>(null);
  const [internalInstType, setInternalInstType] = useState<string | null>(null);
  const [internalFavoritesView, setFavoritesView] = useState(false);

  const providers = useMemo(
    () => providersProp ?? distinctFacets(options, (option) => option.provider),
    [options, providersProp],
  );
  const selectedProvider = providerProp === undefined ? internalProvider : providerProp;
  const activeProvider = providerLocked
    ? (selectedProvider ?? providers[0]?.value ?? null)
    : selectedProvider;
  const instTypesFor = (provider: string | null): readonly SymbolPickerFacetOption[] =>
    instTypesProp ?? providerInstTypes(options, provider);
  const instTypes = useMemo(
    () => instTypesProp ?? providerInstTypes(options, activeProvider),
    [activeProvider, instTypesProp, options],
  );
  const activeInstType = instTypeProp === undefined ? internalInstType : instTypeProp;
  const favoritesView = onToggleFavorite !== undefined && internalFavoritesView;

  const optionByValue = useMemo(
    () => new Map(options.map((option) => [option.value, option])),
    [options],
  );
  const selectedValues: readonly string[] = props.multiple
    ? props.value
    : props.value === null
      ? []
      : [props.value];
  const emptyMeansAll = props.multiple ? (props.emptyMeansAll ?? true) : false;
  const lines = selectionLines({
    options,
    optionByValue,
    multiple: props.multiple === true,
    values: selectedValues,
    emptyMeansAll,
  });

  // The pane lists only the locked provider, or every provider when there is a choice.
  const lockedProvider =
    activeProvider === null
      ? null
      : (providers.find((provider) => provider.value === activeProvider) ?? {
          value: activeProvider,
          label: activeProvider,
        });
  const paneProviders = providerLocked
    ? lockedProvider && [lockedProvider]
    : providers.length > 1
      ? providers
      : null;
  const hasProviderChoice = !providerLocked && providers.length > 1;
  const isStatic = disabled || (!options.length && !hasProviderChoice);

  const [open, applyOpen] = useSymbolPickerOpen(isStatic, openProp, onOpenChange);
  const setOpen = (next: boolean) => {
    if (next === open) return;
    applyOpen(next);
    if (!next && query) onQueryChange?.("");
  };

  const changeInstType = (next: string | null) => {
    if (next === activeInstType) return;
    if (instTypeProp === undefined) setInternalInstType(next);
    onInstTypeChange?.(next);
  };

  const changeProvider = (next: string | null) => {
    if (providerLocked || next === activeProvider) return;
    if (providerProp === undefined) setInternalProvider(next);
    onProviderChange?.(next);
    if (
      activeInstType !== null &&
      !instTypesFor(next).some((instType) => instType.value === activeInstType)
    ) {
      changeInstType(null);
    }
  };

  const selectRow = (row: PickerItemRow<SymbolPickerOption>) => {
    switch (row.kind) {
      case "all":
        if (props.multiple) props.onChange([]);
        return;
      case "none":
        if (!props.multiple) {
          props.onChange(null);
          setOpen(false);
        }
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

  const leadingRow = props.multiple
    ? emptyMeansAll
      ? ALL_ROW
      : null
    : props.clearable
      ? NONE_ROW
      : null;
  const selection = lines ? (
    <PickerLines title={lines.title} details={lines.details} />
  ) : (
    <PickerPlaceholder text={placeholder} />
  );

  const panel = (
    <SymbolPickerPanel
      presentation={presentation}
      listboxId={listboxId}
      ariaLabel={ariaLabel || label || "Markets"}
      searchRef={searchRef}
      query={query}
      onQueryChange={onQueryChange}
      accessory={accessory}
      rowActions={rowActions}
      options={options}
      optionByValue={optionByValue}
      multiple={props.multiple === true}
      selectedValues={selectedValues}
      leadingRow={leadingRow}
      leadingSelected={selectedValues.length === 0}
      placeholder={placeholder}
      emptyText={emptyText}
      paneProviders={paneProviders}
      providerLocked={providerLocked}
      provider={activeProvider}
      onProviderChange={changeProvider}
      instTypes={instTypes}
      instType={activeInstType}
      onInstTypeChange={changeInstType}
      favoritesView={favoritesView}
      onFavoritesViewChange={setFavoritesView}
      favoriteValues={favoriteValues}
      recentValues={recentValues}
      onToggleFavorite={onToggleFavorite}
      columns={columns}
      onSelectRow={selectRow}
    />
  );

  // An icon trigger stays a button (disabled while static); the field trigger shows the
  // selection without a picker.
  if (presentation === "dialog" && (!isStatic || triggerIcon !== undefined)) {
    return (
      <SymbolPickerDialog
        label={label}
        hint={hint}
        error={error}
        block={block}
        variant={variant}
        size={size}
        icon={triggerIcon}
        disabled={isStatic}
        ariaLabel={ariaLabel}
        open={open}
        onOpenChange={setOpen}
        selection={selection}
        title={dialogTitle}
        searchRef={searchRef}
      >
        {panel}
      </SymbolPickerDialog>
    );
  }

  return (
    <PickerShell
      label={label}
      hint={hint}
      error={error}
      block={block}
      variant={variant}
      size={size}
      popoverSize={popoverSize}
      pane={paneProviders !== null}
      ariaLabel={ariaLabel}
      icon={triggerIcon}
      isStatic={isStatic}
      open={open}
      onOpenChange={setOpen}
      selection={selection}
    >
      {panel}
    </PickerShell>
  );
}
