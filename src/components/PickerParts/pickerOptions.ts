/** One facet choice (for example a provider): an opaque value and its display label. */
export interface PickerFacetOption {
  /** Opaque value; compared exactly, never parsed or case-folded. */
  value: string;
  /** Display label, shown exactly as given. */
  label: string;
}

/**
 * Text tone of a caller column cell: `loss` (red) for a negative PnL or other negative number,
 * `negative` (rose) for an error.
 */
export type PickerCellTone = "default" | "positive" | "negative" | "loss" | "muted";

/** One caller column of a picker table, for example "Last price" or "Equity". */
export interface PickerColumn {
  /** Key of the column in an option's `cells`; compared exactly. */
  id: string;
  /** Header label, shown exactly as given. */
  label: string;
}

/** One cell of a caller column. */
export interface PickerCell {
  /** Text shown in the cell, exactly as given. */
  display: string;
  /** Sort key of the column; a cell without one sorts last in both directions. */
  sortValue?: number;
  /** Text tone. Defaults to `default` in the list. */
  tone?: PickerCellTone;
}

/** What the shared picker parts (pane, search, sort, list) need from an option. */
export interface PickerOptionBase {
  /** Opaque value; compared exactly, never parsed. */
  value: string;
  /** Line 1 label, shown exactly as given. */
  label: string;
  /** The option's provider (line 2 and the provider pane). */
  provider: PickerFacetOption;
  /** The row shows but cannot be selected. */
  disabled?: boolean;
  /** Cells of the caller columns, keyed by column id. A missing cell shows "—". */
  cells?: Readonly<Record<string, PickerCell>>;
}

/** Distinct facet options in first-seen order, keyed by their exact value. */
export function distinctFacets<T>(
  options: readonly T[],
  facetOf: (option: T) => PickerFacetOption,
): PickerFacetOption[] {
  const facets = new Map<string, PickerFacetOption>();
  for (const option of options) {
    const facet = facetOf(option);
    if (!facets.has(facet.value)) facets.set(facet.value, facet);
  }
  return [...facets.values()];
}

/** Lower-cased search terms of the typed text; every term has to match. */
export function searchTerms(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

/** Options per provider value. */
export function countByProvider(options: readonly PickerOptionBase[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const option of options) {
    counts.set(option.provider.value, (counts.get(option.provider.value) ?? 0) + 1);
  }
  return counts;
}

/** The accessible text of the caller cells: "<column label> <display>" for every present cell. */
export function cellAriaParts(
  columns: readonly PickerColumn[],
  cells: Readonly<Record<string, PickerCell>> | undefined,
): string[] {
  return columns.flatMap((column) => {
    const cell = cells?.[column.id];
    return cell ? [`${column.label} ${cell.display}`] : [];
  });
}
