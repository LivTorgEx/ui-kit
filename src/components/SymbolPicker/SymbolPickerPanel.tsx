import { useMemo, useState, type ReactNode, type RefObject } from "react";
import type { ActionMenuEntry } from "../ActionMenu/ActionMenu";
import { PickerHeader } from "../PickerParts/PickerHeader";
import { PickerList } from "../PickerParts/PickerList";
import {
  searchTerms,
  type PickerColumn,
  type PickerFacetOption,
} from "../PickerParts/pickerOptions";
import { PickerPanelFrame } from "../PickerParts/PickerPanelFrame";
import { PickerProviderPane } from "../PickerParts/PickerProviderPane";
import { PickerSearch } from "../PickerParts/PickerSearch";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import type { PickerSort } from "../PickerParts/pickerSort";
import { usePickerListNavigation } from "../PickerParts/usePickerListNavigation";
import { SymbolPickerChipBar, type SymbolPickerChip } from "./SymbolPickerChipBar";
import { symbolPickerContent } from "./symbolPickerContent";
import { symbolPickerDialogContent } from "./symbolPickerDialogContent";
import { SymbolPickerDialogHeader } from "./SymbolPickerDialogHeader";
import { SymbolPickerDialogList } from "./SymbolPickerDialogList";
import {
  dialogListRows,
  pickedRow,
  popoverListRows,
  recentOptions,
  type SymbolPickerItemRow,
  type SymbolPickerLeadingRow,
} from "./symbolPickerListRows";
import {
  optionSearchText,
  type SymbolPickerOption,
  type SymbolPickerPresentation,
} from "./symbolPickerOptions";
import { SymbolPickerTypeChips } from "./SymbolPickerTypeChips";
import { SymbolPickerTypeTabs, type SymbolPickerTypeTab } from "./SymbolPickerTypeTabs";
import {
  symbolPickerAccessoryVariants,
  symbolPickerDialogBodyVariants,
} from "./symbolPickerVariants";
import { buildSymbolPickerView } from "./symbolPickerView";

const NO_OPTIONS: readonly SymbolPickerOption[] = [];

export interface SymbolPickerPanelProps {
  /** `popover`: the provider pane, type tabs and table. `dialog`: the symbol search layout. */
  presentation: SymbolPickerPresentation;
  /** Element id prefix of the listbox and its rows. */
  listboxId: string;
  /** Accessible name of the listbox. */
  ariaLabel: string;
  /** The search field. */
  searchRef: RefObject<HTMLInputElement | null>;
  /**
   * Search text: controlled together with `onQueryChange`; alone, the text the search starts
   * with each time the panel opens.
   */
  query?: string;
  onQueryChange?: (query: string) => void;
  /** Caller content between the search field and the list. */
  accessory?: ReactNode;
  /** The actions of a market's "More" menu (dialog rows). */
  rowActions?: (option: SymbolPickerOption) => readonly ActionMenuEntry[];
  options: readonly SymbolPickerOption[];
  optionByValue: ReadonlyMap<string, SymbolPickerOption>;
  multiple: boolean;
  selectedValues: readonly string[];
  /** The "All markets" (multiple) or "None" (clearable single) row before the markets. */
  leadingRow: SymbolPickerLeadingRow | null;
  /** The leading row is selected (`[]` or `null`). */
  leadingSelected: boolean;
  placeholder: string;
  emptyText: string;
  /** Providers the pane lists (with `providerLocked` only the locked one); `null` hides the pane. */
  paneProviders: readonly PickerFacetOption[] | null;
  providerLocked: boolean;
  /** The provider choice; `null` is "All". */
  provider: string | null;
  onProviderChange: (value: string | null) => void;
  /** The type tabs, also the order of the type groups. */
  instTypes: readonly PickerFacetOption[];
  /** The type choice; `null` is "All". */
  instType: string | null;
  onInstTypeChange: (value: string | null) => void;
  /** The Favorites tab is selected (only with `onToggleFavorite`). */
  favoritesView: boolean;
  onFavoritesViewChange: (favoritesView: boolean) => void;
  favoriteValues: readonly string[];
  recentValues: readonly string[];
  onToggleFavorite?: (value: string) => void;
  columns: readonly PickerColumn[];
  onSelectRow: (row: PickerItemRow<SymbolPickerOption>) => void;
}

/** The selected type tab. */
function selectedTab(favoritesView: boolean, instType: string | null): SymbolPickerTypeTab {
  if (favoritesView) return { kind: "favorites" };
  return instType === null ? { kind: "all" } : { kind: "type", value: instType };
}

/** The dialog's provider chips: "All providers" and each provider; none when it is locked. */
function providerChips(
  paneProviders: readonly PickerFacetOption[] | null,
  providerLocked: boolean,
  provider: string | null,
  onProviderChange: (value: string | null) => void,
): SymbolPickerChip[] | null {
  if (paneProviders === null || providerLocked) return null;
  return [
    {
      key: "all",
      label: "All providers",
      selected: provider === null,
      onSelect: () => onProviderChange(null),
    },
    ...paneProviders.map((item) => ({
      key: `provider:${item.value}`,
      label: item.label,
      selected: provider === item.value,
      onSelect: () => onProviderChange(item.value),
    })),
  ];
}

/**
 * The `SymbolPicker` body. `popover`: the provider pane, the search field, the type tabs, the
 * sortable header and the virtual market table. `dialog`: the search field, provider and type
 * chips, "Recent symbols" in "All" without a search, and rows with the description, type tag,
 * provider and the "+N" of the same market on other providers. The search applies to the
 * selected type and provider. The sort and the "+N" toggles start over each time it opens.
 */
export function SymbolPickerPanel({
  presentation,
  listboxId,
  ariaLabel,
  searchRef,
  query: queryProp,
  onQueryChange,
  accessory,
  rowActions,
  options,
  optionByValue,
  multiple,
  selectedValues,
  leadingRow,
  leadingSelected,
  placeholder,
  emptyText,
  paneProviders,
  providerLocked,
  provider,
  onProviderChange,
  instTypes,
  instType,
  onInstTypeChange,
  favoritesView,
  onFavoritesViewChange,
  favoriteValues,
  recentValues,
  onToggleFavorite,
  columns,
  onSelectRow,
}: SymbolPickerPanelProps) {
  const dialog = presentation === "dialog";
  const queryControlled = queryProp !== undefined && onQueryChange !== undefined;
  const [ownQuery, setOwnQuery] = useState(queryProp ?? "");
  const query = queryControlled ? queryProp : ownQuery;
  const [sort, setSort] = useState<PickerSort | null>(null);
  const [toggledGroups, setToggledGroups] = useState<ReadonlySet<string>>(() => new Set());

  const changeQuery = (next: string) => {
    if (!queryControlled) setOwnQuery(next);
    onQueryChange?.(next);
  };

  const searchTextByValue = useMemo(
    () => new Map(options.map((option) => [option.value, optionSearchText(option)])),
    [options],
  );
  const terms = useMemo(() => searchTerms(query), [query]);
  const searching = terms.length > 0;
  const selectedSet = useMemo(() => new Set(selectedValues), [selectedValues]);
  const favoriteSet = useMemo(() => new Set(favoriteValues), [favoriteValues]);

  const view = useMemo(
    () =>
      buildSymbolPickerView({
        options,
        optionByValue,
        searchTextByValue,
        terms,
        provider,
        instTypes,
        instType,
        favoritesView,
        favoriteValues,
        recentValues,
        sort,
      }),
    [
      options,
      optionByValue,
      searchTextByValue,
      terms,
      provider,
      instTypes,
      instType,
      favoritesView,
      favoriteValues,
      recentValues,
      sort,
    ],
  );
  // The dialog's "All" lists the recent markets first while nothing is searched.
  const showRecents = dialog && !favoritesView && instType === null && !searching;
  const recents = useMemo(
    () => (showRecents ? recentOptions(recentValues, optionByValue, provider) : NO_OPTIONS),
    [showRecents, recentValues, optionByValue, provider],
  );
  const listRows = useMemo(
    () =>
      dialog
        ? dialogListRows({ rows: view.rows, recents, selectedValues: selectedSet, toggledGroups })
        : popoverListRows(view.rows),
    [dialog, view.rows, recents, selectedSet, toggledGroups],
  );
  // While searching, Enter must pick the first match, not "All markets" / "None".
  const rows: SymbolPickerItemRow[] =
    leadingRow && !searching ? [leadingRow, ...listRows] : listRows;

  const tab = selectedTab(favoritesView, instType);

  // The scroll position and the highlighted row start over when the list changes.
  const resetKey = JSON.stringify([query, provider, tab, sort]);
  const { list, activeIndex, activeId, selectIndex, onSearchKeyDown } = usePickerListNavigation(
    listboxId,
    rows,
    resetKey,
    (row) => onSelectRow(pickedRow(row)),
  );

  // The search stays: it applies to the picked tab.
  const changeTab = (next: SymbolPickerTypeTab) => {
    switch (next.kind) {
      case "favorites":
        onFavoritesViewChange(true);
        return;
      case "all":
        onFavoritesViewChange(false);
        onInstTypeChange(null);
        return;
      case "type":
        onFavoritesViewChange(false);
        onInstTypeChange(next.value);
        return;
    }
  };

  const toggleGroup = (key: string) => {
    setToggledGroups((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const showTabs = onToggleFavorite !== undefined || instTypes.length > 0;
  const stars = onToggleFavorite !== undefined;
  const contentInput = {
    selectedValues: selectedSet,
    leadingSelected,
    optionCount: options.length,
    placeholder,
    favoriteValues: favoriteSet,
    onToggleFavorite,
    columns,
  };

  const search = (
    <PickerSearch
      inputRef={searchRef}
      value={query}
      onChange={changeQuery}
      placeholder="Search markets"
      listboxId={listboxId}
      activeId={activeId}
      onKeyDown={onSearchKeyDown}
    />
  );
  const accessoryRow = accessory ? (
    <div className={symbolPickerAccessoryVariants()}>{accessory}</div>
  ) : null;

  if (dialog) {
    const chips = providerChips(paneProviders, providerLocked, provider, onProviderChange);
    const dialogInput = { ...contentInput, onToggleGroup: toggleGroup, rowActions };
    return (
      <div className={symbolPickerDialogBodyVariants()}>
        {search}
        {accessoryRow}
        {chips ? <SymbolPickerChipBar ariaLabel="Provider" chips={chips} /> : null}
        {showTabs ? (
          <SymbolPickerTypeChips
            instTypes={instTypes}
            favorites={stars}
            value={tab}
            onChange={changeTab}
          />
        ) : null}
        {columns.length ? (
          <SymbolPickerDialogHeader
            columns={columns}
            stars={stars}
            actionColumn={rowActions !== undefined}
            sort={sort}
            onSortChange={setSort}
          />
        ) : null}
        <SymbolPickerDialogList
          listboxId={listboxId}
          ariaLabel={ariaLabel}
          multiple={multiple}
          rows={rows}
          activeIndex={activeIndex}
          listRef={list.ref}
          onScroll={list.onScroll}
          start={list.start}
          end={list.end}
          totalHeight={list.totalHeight}
          scrollTop={list.scrollTop}
          stars={stars}
          columns={columns}
          actionColumn={rowActions !== undefined}
          contentOf={(row) => symbolPickerDialogContent(row, dialogInput)}
          empty={listRows.length === 0}
          emptyText={emptyText}
          onSelectRow={selectIndex}
        />
      </div>
    );
  }

  return (
    <PickerPanelFrame
      pane={
        paneProviders ? (
          <PickerProviderPane
            providers={paneProviders}
            counts={view.providerCounts}
            totalCount={view.totalCount}
            value={provider}
            locked={providerLocked}
            onChange={onProviderChange}
          />
        ) : null
      }
    >
      {search}
      {accessoryRow}
      {showTabs ? (
        <SymbolPickerTypeTabs
          instTypes={instTypes}
          favorites={stars}
          value={tab}
          onChange={changeTab}
        />
      ) : null}
      <PickerHeader
        labelColumn="Market"
        ariaLabel="Sort markets"
        columns={columns}
        stars={stars}
        sort={sort}
        onSortChange={setSort}
      />
      <PickerList
        listboxId={listboxId}
        ariaLabel={ariaLabel}
        multiple={multiple}
        rows={rows}
        activeIndex={activeIndex}
        listRef={list.ref}
        onScroll={list.onScroll}
        start={list.start}
        end={list.end}
        totalHeight={list.totalHeight}
        scrollTop={list.scrollTop}
        stars={stars}
        columns={columns}
        contentOf={(row) => symbolPickerContent(pickedRow(row), contentInput)}
        empty={listRows.length === 0}
        emptyText={emptyText}
        onSelectRow={selectIndex}
      />
    </PickerPanelFrame>
  );
}
