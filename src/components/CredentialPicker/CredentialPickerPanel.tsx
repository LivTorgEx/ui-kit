import { useMemo, useRef, useState } from "react";
import { PickerHeader } from "../PickerParts/PickerHeader";
import { PickerList } from "../PickerParts/PickerList";
import {
  searchTerms,
  type PickerCell,
  type PickerColumn,
  type PickerFacetOption,
} from "../PickerParts/pickerOptions";
import { PickerPanelFrame } from "../PickerParts/PickerPanelFrame";
import { PickerProviderPane } from "../PickerParts/PickerProviderPane";
import { PickerSearch } from "../PickerParts/PickerSearch";
import type { PickerItemRow } from "../PickerParts/pickerRows";
import type { PickerSort } from "../PickerParts/pickerSort";
import { usePickerListNavigation } from "../PickerParts/usePickerListNavigation";
import { credentialPickerContent } from "./credentialPickerContent";
import { CredentialPickerModeTabs } from "./CredentialPickerModeTabs";
import {
  credentialSearchText,
  type CredentialPickerMode,
  type CredentialPickerOption,
} from "./credentialPickerOptions";
import { buildCredentialPickerView, type CredentialPickerListRow } from "./credentialPickerView";

export interface CredentialPickerPanelProps {
  /** Element id prefix of the listbox and its rows. */
  listboxId: string;
  /** Accessible name of the listbox. */
  ariaLabel: string;
  options: readonly CredentialPickerOption[];
  multiple: boolean;
  selectedValues: readonly string[];
  /** Cells of the "All credentials" row (multiple). */
  allCells: Readonly<Record<string, PickerCell>> | undefined;
  emptyText: string;
  /** Providers of the pane; `null` hides the pane. */
  paneProviders: readonly PickerFacetOption[] | null;
  /** The provider choice; `null` is "All". */
  provider: string | null;
  onProviderChange: (value: string | null) => void;
  /** The modes the options have; the tabs show when there are two. */
  modes: readonly CredentialPickerMode[];
  /** The mode choice; `null` is "All". */
  mode: CredentialPickerMode | null;
  onModeChange: (mode: CredentialPickerMode | null) => void;
  columns: readonly PickerColumn[];
  onSelectRow: (row: PickerItemRow<CredentialPickerOption>) => void;
}

const ALL_ROW: CredentialPickerListRow = { kind: "all" };

/**
 * The `CredentialPicker` popover body: the provider pane, the search field, the mode tabs, the
 * sortable header and the virtual account list (grouped by provider on "All", under pinned group
 * headings). The search applies to the selected mode and provider. The search and the sort start empty each time it opens.
 */
export function CredentialPickerPanel({
  listboxId,
  ariaLabel,
  options,
  multiple,
  selectedValues,
  allCells,
  emptyText,
  paneProviders,
  provider,
  onProviderChange,
  modes,
  mode,
  onModeChange,
  columns,
  onSelectRow,
}: CredentialPickerPanelProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<PickerSort | null>(null);

  const searchTextByValue = useMemo(
    () => new Map(options.map((option) => [option.value, credentialSearchText(option)])),
    [options],
  );
  const terms = useMemo(() => searchTerms(query), [query]);
  const searching = terms.length > 0;

  const view = useMemo(
    () =>
      buildCredentialPickerView({
        options,
        searchTextByValue,
        terms,
        provider,
        paneProviders,
        mode,
        sort,
      }),
    [options, searchTextByValue, terms, provider, paneProviders, mode, sort],
  );
  // While searching, Enter must pick the first match, not "All credentials".
  const rows = multiple && !searching ? [ALL_ROW, ...view.rows] : view.rows;

  // The scroll position and the highlighted row start over when the list changes.
  const resetKey = JSON.stringify([query, provider, mode, sort]);
  const { list, activeIndex, activeId, selectIndex, onSearchKeyDown } = usePickerListNavigation(
    listboxId,
    rows,
    resetKey,
    onSelectRow,
  );

  const contentInput = {
    selectedValues: new Set(selectedValues),
    allSelected: selectedValues.length === 0,
    optionCount: options.length,
    allCells,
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
            locked={false}
            onChange={onProviderChange}
          />
        ) : null
      }
    >
      <PickerSearch
        inputRef={searchRef}
        value={query}
        onChange={setQuery}
        placeholder="Search accounts"
        listboxId={listboxId}
        activeId={activeId}
        onKeyDown={onSearchKeyDown}
      />
      {modes.length > 1 ? (
        <CredentialPickerModeTabs modes={modes} value={mode} onChange={onModeChange} />
      ) : null}
      <PickerHeader
        labelColumn="Account"
        ariaLabel="Sort accounts"
        columns={columns}
        stars={false}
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
        stars={false}
        columns={columns}
        contentOf={(row) => credentialPickerContent(row, contentInput)}
        empty={view.rows.length === 0}
        emptyText={emptyText}
        onSelectRow={selectIndex}
      />
    </PickerPanelFrame>
  );
}
