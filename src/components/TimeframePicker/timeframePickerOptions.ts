/** One entry of a `TimeframePicker`: an inline button and a menu chip. Values are opaque. */
export interface TimeframePickerEntry {
  /** Opaque value passed to the picking callback and kept in `favorites`. */
  value: string;
  /** Short label of the inline button and the menu chip, for example "15m". */
  label: string;
  /** Long label (tooltip and search text), for example "15 minutes"; defaults to `label`. */
  menuLabel?: string;
  /** The entry shows but cannot be picked. */
  disabled?: boolean;
  /**
   * Why the entry is disabled, for example "Not available in Simulation". The menu shows it under
   * the entry's section; the inline button has it in its tooltip.
   */
  disabledReason?: string;
}

/** One timeframe. Values are opaque; labels show as given. */
export interface TimeframePickerOption extends TimeframePickerEntry {
  /** Menu section heading, for example "Minutes". Sections show in first-appearance order. */
  group: string;
}

/**
 * A menu section with its own values after the timeframe sections, for example "Ticks" or
 * "Ranges". Its entries are not timeframes: picking one calls the section's `onSelect`, never
 * `onChange`, and they have no favorite star and no remove button.
 */
export interface TimeframePickerSection {
  /** Opaque id, unique among the sections. */
  id: string;
  /** Section heading, for example "Ranges". */
  label: string;
  options: readonly TimeframePickerEntry[];
  /** The section's current value, marked like the current timeframe; `null` for none. */
  value: string | null;
  /** Called with the picked entry's value (not the current one); the menu closes. */
  onSelect: (value: string) => void;
}

/**
 * What the typed search text stands for, from the caller's parser (the picker never parses the
 * text). `pick`: a timeframe the menu does not list (for example one removed in edit mode);
 * picking it calls `onChange`. `add`: a new timeframe; picking it calls `onAdd`.
 */
export interface TimeframePickerQueryOption extends TimeframePickerEntry {
  action: "pick" | "add";
}

/** The options of one menu group, in `options` order. */
export interface TimeframePickerGroup {
  name: string;
  options: TimeframePickerOption[];
}

/** The long label of an entry. */
export function timeframeMenuLabel(entry: TimeframePickerEntry): string {
  return entry.menuLabel ?? entry.label;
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

/** What picking a chip or an inline button does. */
export type TimeframePickerTarget =
  /** Picks a timeframe (`onChange`). */
  | { kind: "timeframe"; value: string }
  /** Adds a typed timeframe (`onAdd`). */
  | { kind: "add"; value: string }
  /** Picks an entry of an extra section (its `onSelect`). */
  | { kind: "section"; sectionId: string; value: string };

/** One inline button. */
export interface TimeframeInlineEntry {
  /** React key, unique in the row. */
  key: string;
  entry: TimeframePickerEntry;
  selected: boolean;
  target: TimeframePickerTarget;
}

export interface TimeframeInlineInput {
  options: readonly TimeframePickerOption[];
  /** The favorites; `null` shows every option. */
  favorites: ReadonlySet<string> | null;
  value: string;
  /** Only the current entry shows inline (narrow toolbars). */
  collapsed: boolean;
  sections: readonly TimeframePickerSection[];
}

/**
 * The inline buttons: the favorites and the current timeframe in `options` order (only the
 * current one when `collapsed`). When `value` is not an option, the current entry of the first
 * extra section that has one shows instead, so the current choice is always visible.
 */
export function inlineTimeframeEntries({
  options,
  favorites,
  value,
  collapsed,
  sections,
}: TimeframeInlineInput): TimeframeInlineEntry[] {
  const timeframes = collapsed
    ? options.filter((option) => option.value === value)
    : inlineTimeframeOptions(options, favorites, value);
  const entries: TimeframeInlineEntry[] = timeframes.map((option) => ({
    key: `timeframe:${option.value}`,
    entry: option,
    selected: option.value === value,
    target: { kind: "timeframe", value: option.value },
  }));
  if (options.some((option) => option.value === value)) return entries;
  for (const section of sections) {
    const current = section.options.find((option) => option.value === section.value);
    if (current) {
      entries.push({
        key: `section:${section.id}:${current.value}`,
        entry: current,
        selected: true,
        target: { kind: "section", sectionId: section.id, value: current.value },
      });
      break;
    }
  }
  return entries;
}

/** The trailing control of a menu chip. */
export type TimeframeChipAction =
  /** The favorite star (timeframes, with `onFavoritesChange`). */
  | { kind: "favorite"; active: boolean }
  /** The remove button of edit mode (timeframes, with `onRemove`). */
  | { kind: "remove" }
  | { kind: "none" };

/** One menu chip. */
export interface TimeframeMenuChip {
  /** React key, unique in the menu. */
  key: string;
  entry: TimeframePickerEntry;
  target: TimeframePickerTarget;
  /** The current timeframe, or the current entry of its section. */
  selected: boolean;
  /** Enter in the search field picks this chip. */
  active: boolean;
  /** A typed result (`queryOptions`). */
  typed: boolean;
  action: TimeframeChipAction;
}

/** One menu section: a heading (none for the typed results at the top) and its chips. */
export interface TimeframeMenuBlock {
  /** React key, unique in the menu. */
  key: string;
  label: string | null;
  chips: TimeframeMenuChip[];
  /** The distinct reasons of the section's disabled chips, in chip order. */
  reasons: string[];
}

export interface TimeframeMenuInput {
  options: readonly TimeframePickerOption[];
  value: string;
  /** The starred values; `null` shows no stars. */
  stars: ReadonlySet<string> | null;
  sections: readonly TimeframePickerSection[];
  /** The search text. */
  query: string;
  queryOptions: readonly TimeframePickerQueryOption[];
  /** `add` query options are offered (an `onAdd` exists). */
  canAdd: boolean;
  /** Edit mode with an `onRemove`: timeframe chips get a remove button instead of the star. */
  removing: boolean;
}

/** Lower-cased search terms of the typed text; every term has to match. */
export function timeframeSearchTerms(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

/** Whether every term is part of the entry's short or long label (case-insensitive). */
export function timeframeEntryMatches(
  entry: TimeframePickerEntry,
  terms: readonly string[],
): boolean {
  const text = `${entry.label} ${timeframeMenuLabel(entry)}`.toLowerCase();
  return terms.every((term) => text.includes(term));
}

/** The distinct reasons of the disabled chips, in chip order. */
function chipReasons(chips: readonly TimeframeMenuChip[]): string[] {
  const reasons: string[] = [];
  for (const { entry } of chips) {
    const reason = entry.disabled ? entry.disabledReason : undefined;
    if (reason && !reasons.includes(reason)) reasons.push(reason);
  }
  return reasons;
}

function block(key: string, label: string | null, chips: TimeframeMenuChip[]): TimeframeMenuBlock {
  return { key, label, chips, reasons: chipReasons(chips) };
}

/**
 * The chip Enter picks while searching: an enabled chip whose short label is the typed text
 * exactly, else the first enabled typed result, else the first enabled chip. `null` without one.
 */
export function timeframeEnterChip(
  blocks: readonly TimeframeMenuBlock[],
  query: string,
): TimeframeMenuChip | null {
  const text = query.trim();
  const chips = blocks
    .flatMap((menuBlock) => menuBlock.chips)
    .filter((chip) => !chip.entry.disabled);
  return (
    chips.find((chip) => chip.entry.label === text) ??
    chips.find((chip) => chip.typed) ??
    chips[0] ??
    null
  );
}

/**
 * The menu: the typed results (while searching) first, then one section per timeframe group,
 * then the extra sections, each with only the entries that match the search. Sections without
 * entries are left out. Typed results whose value is an option are left out (the option shows),
 * and `add` results need `canAdd`. While searching, the chip Enter picks is `active`.
 */
export function timeframeMenuBlocks({
  options,
  value,
  stars,
  sections,
  query,
  queryOptions,
  canAdd,
  removing,
}: TimeframeMenuInput): TimeframeMenuBlock[] {
  const terms = timeframeSearchTerms(query);
  const searching = terms.length > 0;
  const matches = (entry: TimeframePickerEntry) =>
    !searching || timeframeEntryMatches(entry, terms);
  const optionValues = new Set(options.map((option) => option.value));
  const blocks: TimeframeMenuBlock[] = [];

  if (searching) {
    const typed = queryOptions
      .filter((option) => !optionValues.has(option.value) && (option.action === "pick" || canAdd))
      .map(
        (option): TimeframeMenuChip => ({
          key: `query:${option.action}:${option.value}`,
          entry: option,
          target:
            option.action === "add"
              ? { kind: "add", value: option.value }
              : { kind: "timeframe", value: option.value },
          selected: option.action === "pick" && option.value === value,
          active: false,
          typed: true,
          action: { kind: "none" },
        }),
      );
    if (typed.length) blocks.push(block("query", null, typed));
  }

  groupTimeframeOptions(options).forEach((group, index) => {
    const chips = group.options.filter(matches).map(
      (option): TimeframeMenuChip => ({
        key: `timeframe:${option.value}`,
        entry: option,
        target: { kind: "timeframe", value: option.value },
        selected: option.value === value,
        active: false,
        typed: false,
        action: removing
          ? { kind: "remove" }
          : stars
            ? { kind: "favorite", active: stars.has(option.value) }
            : { kind: "none" },
      }),
    );
    if (chips.length) blocks.push(block(`group:${index}`, group.name, chips));
  });

  for (const section of sections) {
    const chips = section.options.filter(matches).map(
      (option): TimeframeMenuChip => ({
        key: `section:${section.id}:${option.value}`,
        entry: option,
        target: { kind: "section", sectionId: section.id, value: option.value },
        selected: option.value === section.value,
        active: false,
        typed: false,
        action: { kind: "none" },
      }),
    );
    if (chips.length) blocks.push(block(`section:${section.id}`, section.label, chips));
  }

  if (!searching) return blocks;
  const enter = timeframeEnterChip(blocks, query);
  return enter === null
    ? blocks
    : blocks.map((menuBlock) => ({
        ...menuBlock,
        chips: menuBlock.chips.map((chip) =>
          chip.key === enter.key ? { ...chip, active: true } : chip,
        ),
      }));
}

/** Button size of the inline buttons and the menu trigger. */
export type TimeframePickerSize = "xs" | "sm" | "md";
