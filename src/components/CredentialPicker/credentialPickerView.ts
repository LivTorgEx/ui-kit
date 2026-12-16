import { countByProvider, type PickerFacetOption } from "../PickerParts/pickerOptions";
import { optionRows, pickerSection, type PickerRow } from "../PickerParts/pickerRows";
import { orderOptions, type PickerSort } from "../PickerParts/pickerSort";
import {
  credentialSearchText,
  type CredentialPickerMode,
  type CredentialPickerOption,
} from "./credentialPickerOptions";

/** One row of the account list. */
export type CredentialPickerListRow = PickerRow<CredentialPickerOption>;

export interface CredentialPickerViewInput {
  options: readonly CredentialPickerOption[];
  searchTextByValue: ReadonlyMap<string, string>;
  /** Lower-cased search terms; every one has to match, the first one ranks the rows. */
  terms: readonly string[];
  /** The provider pane choice; `null` is "All". */
  provider: string | null;
  /**
   * The provider pane's providers (`null` without a pane): on "All" the rows group by provider in
   * this order.
   */
  paneProviders: readonly PickerFacetOption[] | null;
  /** The mode tab; `null` is "All". */
  mode: CredentialPickerMode | null;
  sort: PickerSort | null;
}

export interface CredentialPickerView {
  /** Account rows (with the provider headings on "All") in display order. */
  rows: CredentialPickerListRow[];
  /** Accounts per provider value under the search and the mode tab (the provider pane counts). */
  providerCounts: ReadonlyMap<string, number>;
  /** Accounts under the search and the mode tab, over every provider (the "All" count). */
  totalCount: number;
}

/** The accounts of one provider. */
interface ProviderGroup {
  provider: PickerFacetOption;
  options: CredentialPickerOption[];
}

/**
 * The accounts by provider: the pane order first, then other providers as first seen. Each group
 * is "<provider label> (<count>)" with its rows in `order`.
 */
function providerSections(
  options: readonly CredentialPickerOption[],
  providers: readonly PickerFacetOption[],
  order: (options: readonly CredentialPickerOption[]) => readonly CredentialPickerOption[],
): CredentialPickerListRow[] {
  const groups = new Map<string, ProviderGroup>(
    providers.map((provider) => [provider.value, { provider, options: [] }]),
  );
  for (const option of options) {
    const group = groups.get(option.provider.value);
    if (group) group.options.push(option);
    else groups.set(option.provider.value, { provider: option.provider, options: [option] });
  }
  return [...groups.values()].flatMap(({ provider, options: groupOptions }) =>
    pickerSection(
      `provider:${provider.value}`,
      `${provider.label} (${groupOptions.length})`,
      optionRows(order(groupOptions)),
    ),
  );
}

/**
 * The list rows and the provider counts for the search, the mode tab and the provider. With the
 * pane on "All" the rows group by provider in the pane order; one provider lists its accounts
 * flat. Rows follow the column sort, else the search rank, else the given order.
 */
export function buildCredentialPickerView({
  options,
  searchTextByValue,
  terms,
  provider,
  paneProviders,
  mode,
  sort,
}: CredentialPickerViewInput): CredentialPickerView {
  const scoped = options.filter((option) => {
    if (mode !== null && option.mode !== mode) return false;
    const text = searchTextByValue.get(option.value) ?? credentialSearchText(option);
    return terms.every((term) => text.includes(term));
  });
  const order = (list: readonly CredentialPickerOption[]) => orderOptions(list, sort, terms[0]);
  let rows: CredentialPickerListRow[];
  if (provider !== null) {
    rows = optionRows(order(scoped.filter((option) => option.provider.value === provider)));
  } else if (paneProviders && paneProviders.length > 1) {
    rows = providerSections(scoped, paneProviders, order);
  } else {
    rows = optionRows(order(scoped));
  }
  return {
    rows,
    providerCounts: countByProvider(scoped),
    totalCount: scoped.length,
  };
}
