import { useMemo, useRef, useState } from "react";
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
import { symbolPickerContent } from "./symbolPickerContent";
import { optionSearchText, type SymbolPickerOption } from "./symbolPickerOptions";
import { SymbolPickerTypeTabs, type SymbolPickerTypeTab } from "./SymbolPickerTypeTabs";
import { buildSymbolPickerView, type SymbolPickerListRow } from "./symbolPickerView";

export interface SymbolPickerPanelProps {
  /** Element id prefix of the listbox and its rows. */
  listboxId: string;
  /** Accessible name of the listbox. */
  ariaLabel: string;
  options: readonly SymbolPickerOption[];
  optionByValue: ReadonlyMap<string, SymbolPickerOption>;
  multiple: boolean;
  selectedValues: readonly string[];
  /** The "All markets" (multiple) or "None" (clearable single) row before the markets. */
  leadingRow: SymbolPickerListRow | null;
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

/**
 * The `SymbolPicker` popover body: the provider pane, the search field, the type tabs, the sortable
 * header and the virtual market list. The search applies to the selected tab and provider. The
 * search and the sort start empty each time it opens.
 */
export function SymbolPickerPanel({
  listboxId,
  ariaLabel,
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
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<PickerSort | null>(null);

  const searchTextByValue = useMemo(
    () => new Map(options.map((option) => [option.value, optionSearchText(option)])),
    [options],
  );
  const terms = useMemo(() => searchTerms(query), [query]);
  const searching = terms.length > 0;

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
  // While searching, Enter must pick the first match, not "All markets" / "None".
  const rows = leadingRow && !searching ? [leadingRow, ...view.rows] : view.rows;

  const tab = selectedTab(favoritesView, instType);

  // The scroll position and the highlighted row start over when the list changes.
  const resetKey = JSON.stringify([query, provider, tab, sort]);
  const { list, activeIndex, activeId, selectIndex, onSearchKeyDown } = usePickerListNavigation(
    listboxId,
    rows,
    resetKey,
    onSelectRow,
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

  const showTabs = onToggleFavorite !== undefined || instTypes.length > 0;
  const contentInput = {
    selectedValues: new Set(selectedValues),
    leadingSelected,
    optionCount: options.length,
    placeholder,
    favoriteValues: new Set(favoriteValues),
    onToggleFavorite,
    columns,
  };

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
      <PickerSearch
        inputRef={searchRef}
        value={query}
        onChange={setQuery}
        placeholder="Search markets"
        listboxId={listboxId}
        activeId={activeId}
        onKeyDown={onSearchKeyDown}
      />
      {showTabs ? (
        <SymbolPickerTypeTabs
          instTypes={instTypes}
          favorites={onToggleFavorite !== undefined}
          value={tab}
          onChange={changeTab}
        />
      ) : null}
      <PickerHeader
        labelColumn="Market"
        ariaLabel="Sort markets"
        columns={columns}
        stars={onToggleFavorite !== undefined}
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
        stars={onToggleFavorite !== undefined}
        columns={columns}
        contentOf={(row) => symbolPickerContent(row, contentInput)}
        empty={view.rows.length === 0}
        emptyText={emptyText}
        onSelectRow={selectIndex}
      />
    </PickerPanelFrame>
  );
}
