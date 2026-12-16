import { countByProvider, type PickerFacetOption } from "../PickerParts/pickerOptions";
import {
  optionRows,
  pickerSection,
  resolveValues,
  type PickerRow,
} from "../PickerParts/pickerRows";
import { orderOptions, type PickerSort } from "../PickerParts/pickerSort";
import { optionSearchText, type SymbolPickerOption } from "./symbolPickerOptions";

/** One row of the market list. */
export type SymbolPickerListRow = PickerRow<SymbolPickerOption>;

export interface SymbolPickerViewInput {
  options: readonly SymbolPickerOption[];
  optionByValue: ReadonlyMap<string, SymbolPickerOption>;
  searchTextByValue: ReadonlyMap<string, string>;
  /** Lower-cased search terms; every one has to match, the first one ranks the rows. */
  terms: readonly string[];
  /** The provider pane choice; `null` is "All". */
  provider: string | null;
  /** The type tabs' instrument types: the order of the type groups. */
  instTypes: readonly PickerFacetOption[];
  /** The type tab; `null` is "All". */
  instType: string | null;
  /** The Favorites tab: favorites by type, then recents that are not favorites. */
  favoritesView: boolean;
  favoriteValues: readonly string[];
  recentValues: readonly string[];
  sort: PickerSort | null;
}

export interface SymbolPickerView {
  /** Market rows with their headings, in display order. */
  rows: SymbolPickerListRow[];
  /** Markets per provider value under the search and the type tab (the provider pane counts). */
  providerCounts: ReadonlyMap<string, number>;
  /** Markets under the search and the type tab, over every provider (the "All" count). */
  totalCount: number;
}

/** The markets of one instrument type. */
interface InstTypeGroup {
  instType: PickerFacetOption;
  options: SymbolPickerOption[];
}

/**
 * The options by instrument type: the `instTypes` order first, then other types as first seen.
 * Each group is "<type label> (<count>)" with its rows in `order`.
 */
function instTypeSections(
  options: readonly SymbolPickerOption[],
  instTypes: readonly PickerFacetOption[],
  order: (options: readonly SymbolPickerOption[]) => readonly SymbolPickerOption[],
): SymbolPickerListRow[] {
  const groups = new Map<string, InstTypeGroup>(
    instTypes.map((instType) => [instType.value, { instType, options: [] }]),
  );
  for (const option of options) {
    const group = groups.get(option.instType.value);
    if (group) group.options.push(option);
    else groups.set(option.instType.value, { instType: option.instType, options: [option] });
  }
  return [...groups.values()].flatMap(({ instType, options: groupOptions }) =>
    pickerSection(
      `type:${instType.value}`,
      `${instType.label} (${groupOptions.length})`,
      optionRows(order(groupOptions)),
    ),
  );
}

/**
 * The list rows and the provider counts for the search, the type tab and the provider. A type
 * tab lists its markets flat; "All" and "Favorites" group them by instrument type (Favorites adds
 * a "Recent" section). Rows follow the column sort, else the search rank, else the given order.
 */
export function buildSymbolPickerView({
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
}: SymbolPickerViewInput): SymbolPickerView {
  const matchesSearch = (option: SymbolPickerOption) => {
    const text = searchTextByValue.get(option.value) ?? optionSearchText(option);
    return terms.every((term) => text.includes(term));
  };
  const inProvider = (option: SymbolPickerOption) =>
    provider === null || option.provider.value === provider;
  const order = (list: readonly SymbolPickerOption[]) => orderOptions(list, sort, terms[0]);

  let favorites: SymbolPickerOption[] = [];
  let recents: SymbolPickerOption[] = [];
  let scoped: readonly SymbolPickerOption[];
  if (favoritesView) {
    const favoriteSet = new Set(favoriteValues);
    favorites = resolveValues(favoriteValues, optionByValue).filter(matchesSearch);
    recents = resolveValues(
      recentValues.filter((value) => !favoriteSet.has(value)),
      optionByValue,
    ).filter(matchesSearch);
    scoped = [...favorites, ...recents];
  } else {
    scoped = options.filter(
      (option) =>
        (instType === null || option.instType.value === instType) && matchesSearch(option),
    );
  }

  let rows: SymbolPickerListRow[];
  if (favoritesView) {
    rows = [
      ...instTypeSections(favorites.filter(inProvider), instTypes, order),
      ...pickerSection("recent", "Recent", optionRows(order(recents.filter(inProvider)))),
    ];
  } else if (instType === null) {
    rows = instTypeSections(scoped.filter(inProvider), instTypes, order);
  } else {
    rows = optionRows(order(scoped.filter(inProvider)));
  }

  return { rows, providerCounts: countByProvider(scoped), totalCount: scoped.length };
}
