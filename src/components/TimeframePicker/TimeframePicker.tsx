"use client";

import { Button } from "../Button/Button";
import { TimeframePickerMenu } from "./TimeframePickerMenu";
import {
  inlineTimeframeOptions,
  toggleTimeframeFavorite,
  type TimeframePickerOption,
  type TimeframePickerSize,
} from "./timeframePickerOptions";
import { timeframePickerButtonVariants, timeframePickerVariants } from "./timeframePickerVariants";

export type { TimeframePickerOption, TimeframePickerSize } from "./timeframePickerOptions";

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
   * a star per row only with this callback. Without `favorites` every option starts as one.
   */
  onFavoritesChange?: (favorites: string[]) => void;
  /** Accessible name of the inline button group, for example "Chart timeframe". */
  ariaLabel: string;
  /** Disables the inline buttons and the menu trigger. */
  disabled?: boolean;
  /** Button size; `sm` (32px, the toolbar size) by default. */
  size?: TimeframePickerSize;
}

/**
 * Timeframe control for chart headers and toolbars: the favorite timeframes as inline text
 * buttons (the current one in the accent color, `aria-pressed`), then a chevron button that
 * opens every timeframe under its group heading with a check on the current one and, with
 * `onFavoritesChange`, a star per row to add or remove the favorite.
 *
 * Menu keyboard: focus starts on the current timeframe; ArrowUp/ArrowDown move between rows
 * (wrapping), Home/End jump, ArrowLeft/ArrowRight move between a row and its star, Enter or Space
 * activates, and Esc closes. Picking a row picks the timeframe, closes the menu and returns focus
 * to the trigger; a star toggles the favorite and keeps the menu open.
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
}: TimeframePickerProps) {
  const favoriteSet = favorites ? new Set(favorites) : null;
  const starSet = favoriteSet ?? new Set(options.map((option) => option.value));

  const select = (next: string) => {
    if (next !== value) onChange(next);
  };

  return (
    <div role="group" aria-label={ariaLabel} className={timeframePickerVariants()}>
      {inlineTimeframeOptions(options, favoriteSet, value).map((option) => {
        const selected = option.value === value;
        return (
          <Button
            key={option.value}
            type="button"
            variant="ghost"
            size={size}
            aria-pressed={selected}
            title={option.menuLabel}
            disabled={disabled}
            className={timeframePickerButtonVariants({ size, selected })}
            onClick={() => select(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
      <TimeframePickerMenu
        options={options}
        value={value}
        onSelect={select}
        favorites={starSet}
        onToggleFavorite={
          onFavoritesChange
            ? (toggled) => onFavoritesChange(toggleTimeframeFavorite(options, starSet, toggled))
            : undefined
        }
        size={size}
        disabled={disabled}
      />
    </div>
  );
}
