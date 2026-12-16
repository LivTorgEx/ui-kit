/** One timeframe. Values are opaque; labels show as given. */
export interface TimeframePickerOption {
  /** Opaque value passed to `onChange` and kept in `favorites`. */
  value: string;
  /** Short label of the inline button, for example "15m". */
  label: string;
  /** Long label of the menu row, for example "15 minutes"; defaults to `label`. */
  menuLabel?: string;
  /** Menu group heading, for example "Minutes". Groups show in first-appearance order. */
  group: string;
}

/** The options of one menu group, in `options` order. */
export interface TimeframePickerGroup {
  name: string;
  options: TimeframePickerOption[];
}

/** The menu label of an option. */
export function timeframeMenuLabel(option: TimeframePickerOption): string {
  return option.menuLabel ?? option.label;
}

/** Groups the options by `group`, in first-appearance order. */
export function groupTimeframeOptions(
  options: readonly TimeframePickerOption[],
): TimeframePickerGroup[] {
  const groups: TimeframePickerGroup[] = [];
  for (const option of options) {
    const group = groups.find(({ name }) => name === option.group);
    if (group) group.options.push(option);
    else groups.push({ name: option.group, options: [option] });
  }
  return groups;
}

/**
 * The inline options: the favorites (every option without `favorites`) and the current value,
 * in `options` order, so the current timeframe is always visible.
 */
export function inlineTimeframeOptions(
  options: readonly TimeframePickerOption[],
  favorites: ReadonlySet<string> | null,
  value: string,
): TimeframePickerOption[] {
  return options.filter(
    (option) => favorites === null || favorites.has(option.value) || option.value === value,
  );
}

/** The favorites with `value` added or removed, in `options` order. */
export function toggleTimeframeFavorite(
  options: readonly TimeframePickerOption[],
  favorites: ReadonlySet<string>,
  value: string,
): string[] {
  return options
    .filter((option) =>
      option.value === value ? !favorites.has(option.value) : favorites.has(option.value),
    )
    .map((option) => option.value);
}

/** Button size of the inline buttons and the menu trigger. */
export type TimeframePickerSize = "xs" | "sm" | "md";
