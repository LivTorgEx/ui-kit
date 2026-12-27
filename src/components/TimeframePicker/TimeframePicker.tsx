"use client";

import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { TimeframePickerMenu } from "./TimeframePickerMenu";
import {
  inlineTimeframeEntries,
  timeframeMenuLabel,
  toggleTimeframeFavorite,
  type TimeframePickerEntry,
  type TimeframePickerOption,
  type TimeframePickerQueryOption,
  type TimeframePickerSection,
  type TimeframePickerSize,
  type TimeframePickerTarget,
} from "./timeframePickerOptions";
import { timeframePickerButtonVariants, timeframePickerVariants } from "./timeframePickerVariants";

export type {
  TimeframePickerEntry,
  TimeframePickerOption,
  TimeframePickerQueryOption,
  TimeframePickerSection,
  TimeframePickerSize,
} from "./timeframePickerOptions";

const NO_SECTIONS: readonly TimeframePickerSection[] = [];

export interface TimeframePickerProps {
  /** Every timeframe, in display order. Values are opaque. */
  options: readonly TimeframePickerOption[];
  /** The current timeframe's value. */
  value: string;
  /** Called with another timeframe's value when the user picks it inline or in the menu. */
  onChange: (value: string) => void;
  /**
   * The favorite values, shown inline in `options` order. Without it every option shows
   * inline. The current timeframe always shows inline, also when it is not a favorite.
   */
  favorites?: readonly string[];
  /**
   * Called with the new favorites (in `options` order) when a menu star toggles. The menu shows
   * a star per timeframe chip only with this callback. Without `favorites` every option starts
   * as one.
   */
  onFavoritesChange?: (favorites: string[]) => void;
  /** Accessible name of the inline button group, for example "Chart timeframe". */
  ariaLabel: string;
  /** Disables the inline buttons and the menu trigger. */
  disabled?: boolean;
  /** Button size; `sm` (32px, the toolbar size) by default. */
  size?: TimeframePickerSize;
  /**
   * Only the current entry shows inline, for narrow toolbars; the favorites keep their stars in
   * the menu.
   */
  collapsed?: boolean;
  /** Controlled menu state, with `onOpenChange`. Omit it to keep the state inside. */
  open?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Menu title, for example "Chart interval". It names the menu. */
  menuTitle?: ReactNode;
  /** Shows the search field at the top of the menu; typing filters the chips. */
  searchable?: boolean;
  /** Placeholder and accessible name of the search field. Defaults to "Search". */
  searchPlaceholder?: string;
  /**
   * The search text. With `onQueryChange` the search is controlled; without it, the text the
   * search starts with each time the menu opens (for example a digit typed on a chart). Closing
   * the menu clears the search.
   */
  query?: string;
  /** Called with the search text as the user types it, and with "" when the menu closes. */
  onQueryChange?: (query: string) => void;
  /**
   * While searching, what the typed text stands for, from the caller's parser (the picker never
   * parses the text): shown before the matching chips. A result whose value is an option is left
   * out (the option itself shows); `add` results need `onAdd`. Enter picks a chip whose label is
   * the typed text, else the first result, else the first matching chip.
   */
  queryOptions?: readonly TimeframePickerQueryOption[];
  /** "Search or add": called with an `add` result's value when the user picks it. */
  onAdd?: (value: string) => void;
  /**
   * Sections with their own values after the timeframe sections, for example "Ticks" and
   * "Ranges". When `value` is not an option, a section's current entry shows inline instead.
   */
  extraSections?: readonly TimeframePickerSection[];
  /**
   * Edit mode, with `onEditingChange`; omit it to keep the state inside. In edit mode every
   * timeframe chip has a remove button instead of its star. Closing the menu ends edit mode.
   */
  editing?: boolean;
  /** Called when the edit-list pencil toggles edit mode, and with `false` when the menu closes. */
  onEditingChange?: (editing: boolean) => void;
  /**
   * Called with a timeframe's value when its remove button is pressed in edit mode. The menu
   * shows the edit-list pencil only with this callback.
   */
  onRemove?: (value: string) => void;
}

/** The tooltip of an inline button: the long label, and why it is disabled. */
function inlineTitle(entry: TimeframePickerEntry): string | undefined {
  return entry.disabled && entry.disabledReason
    ? `${timeframeMenuLabel(entry)}: ${entry.disabledReason}`
    : entry.menuLabel;
}

/**
 * Timeframe control for chart headers and toolbars: the favorite timeframes as inline text
 * buttons (the current one in the accent color, `aria-pressed`), then a chevron button that
 * opens the menu: an optional title with the edit-list pencil, an optional search field ("Search
 * or add"), then every timeframe as a chip under its group heading, four per row, and the extra
 * sections. The current entry is marked; with `onFavoritesChange` a chip shows a star on hover
 * (always when starred) that adds or removes the favorite. Disabled entries show their reason
 * under their section.
 *
 * Menu keyboard: focus starts in the search field (else on the current chip); Enter there picks
 * the highlighted chip and ArrowDown moves to the chips. On the chips ArrowLeft/ArrowRight move
 * (wrapping), ArrowUp/ArrowDown go a row up or down (ArrowUp from the first row back to the
 * search), Home/End jump, Enter or Space activates, Tab reaches the stars, and Esc closes.
 * Picking a chip closes the menu and returns focus to the trigger; a star or a remove button
 * keeps the menu open.
 */
export function TimeframePicker({
  options,
  value,
  onChange,
  favorites,
  onFavoritesChange,
  ariaLabel,
  disabled = false,
  size = "sm",
  collapsed = false,
  open,
  onOpenChange,
  menuTitle,
  searchable = false,
  searchPlaceholder = "Search",
  query,
  onQueryChange,
  queryOptions,
  onAdd,
  extraSections = NO_SECTIONS,
  editing,
  onEditingChange,
  onRemove,
}: TimeframePickerProps) {
  const favoriteSet = favorites ? new Set(favorites) : null;
  const starSet = favoriteSet ?? new Set(options.map((option) => option.value));

  const pick = (target: TimeframePickerTarget) => {
    switch (target.kind) {
      case "timeframe":
        if (target.value !== value) onChange(target.value);
        return;
      case "add":
        onAdd?.(target.value);
        return;
      case "section": {
        const section = extraSections.find(({ id }) => id === target.sectionId);
        if (section && target.value !== section.value) section.onSelect(target.value);
        return;
      }
    }
  };

  const inline = inlineTimeframeEntries({
    options,
    favorites: favoriteSet,
    value,
    collapsed,
    sections: extraSections,
  });

  return (
    <div role="group" aria-label={ariaLabel} className={timeframePickerVariants()}>
      {inline.map(({ key, entry, selected, target }) => (
        <Button
          key={key}
          type="button"
          variant="ghost"
          size={size}
          aria-pressed={selected}
          title={inlineTitle(entry)}
          disabled={disabled || entry.disabled === true}
          className={timeframePickerButtonVariants({ size, selected })}
          onClick={() => pick(target)}
        >
          {entry.label}
        </Button>
      ))}
      <TimeframePickerMenu
        options={options}
        value={value}
        onPick={pick}
        stars={onFavoritesChange ? starSet : null}
        onToggleFavorite={
          onFavoritesChange
            ? (toggled) => onFavoritesChange(toggleTimeframeFavorite(options, starSet, toggled))
            : undefined
        }
        sections={extraSections}
        size={size}
        disabled={disabled}
        open={open}
        onOpenChange={onOpenChange}
        title={menuTitle}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        query={query}
        onQueryChange={onQueryChange}
        queryOptions={queryOptions}
        onAdd={onAdd}
        editing={editing}
        onEditingChange={onEditingChange}
        onRemove={onRemove}
      />
    </div>
  );
}
