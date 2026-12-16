import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { Check, Star } from "lucide-react";
import { Button } from "../Button/Button";
import { Icon } from "../Icon/Icon";
import { Text } from "../Text/Text";
import { PickerLines } from "./PickerLines";
import type { PickerCell, PickerColumn } from "./pickerOptions";
import { pickerCheckVariants, pickerColumnVariants, pickerRowVariants } from "./pickerVariants";

/** The favorite star of a row. */
export interface PickerItemFavorite {
  active: boolean;
  /** Accessible name of the star button. */
  ariaLabel: string;
  onToggle: () => void;
}

export interface PickerItemProps {
  /** Element id, for the search field's `aria-activedescendant`. */
  id: string;
  /** Position and height in the virtual list. */
  style: CSSProperties;
  /** Line 1. */
  title: string;
  /** A small marker before line 1. */
  marker?: ReactNode;
  /** Line 2; omitted when empty. */
  details?: string;
  /** Accessible name of the row. */
  ariaLabel: string;
  selected: boolean;
  /** The keyboard-highlighted row. */
  active: boolean;
  disabled?: boolean;
  onSelect: () => void;
  /** Muted line 1, for the "None" row. */
  muted?: boolean;
  /**
   * Favorite toggle: a star button before the labels that toggles without selecting the row.
   * `null` keeps the star's space empty; omit it when the list has no stars.
   */
  favorite?: PickerItemFavorite | null;
  /** The caller columns, and this row's cells by column id; a missing cell shows a muted "—". */
  columns?: readonly PickerColumn[];
  cells?: Readonly<Record<string, PickerCell>>;
}

/** Keeps the star's click from selecting the row. */
function stopRowClick(event: MouseEvent<HTMLButtonElement>) {
  event.stopPropagation();
}

/**
 * One picker list option: optional favorite star, two label lines, the caller cells and a
 * selected check.
 */
export function PickerItem({
  id,
  style,
  title,
  marker,
  details,
  ariaLabel,
  selected,
  active,
  disabled = false,
  onSelect,
  muted = false,
  favorite,
  columns = [],
  cells,
}: PickerItemProps) {
  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      aria-label={ariaLabel}
      style={style}
      className={pickerRowVariants({ active, disabled })}
      onClick={disabled ? undefined : onSelect}
    >
      {favorite === undefined ? null : (
        <span className={pickerColumnVariants({ column: "star" })}>
          {favorite ? (
            <Button
              type="button"
              variant="icon-ghost"
              size="xs"
              tabIndex={-1}
              aria-label={favorite.ariaLabel}
              aria-pressed={favorite.active}
              onClick={(event) => {
                stopRowClick(event);
                favorite.onToggle();
              }}
            >
              <Icon icon={Star} size="sm" tone={favorite.active ? "warning" : "subtle"} />
            </Button>
          ) : null}
        </span>
      )}
      <PickerLines
        title={title}
        marker={marker}
        details={details}
        titleTone={muted ? "muted" : "default"}
      />
      {columns.map((column) => {
        const cell = cells?.[column.id];
        return (
          <Text
            key={column.id}
            as="span"
            variant="caption"
            tone={cell ? (cell.tone ?? "default") : "muted"}
            align="right"
            truncate
            className={pickerColumnVariants({ column: "cell" })}
          >
            {cell ? cell.display : "—"}
          </Text>
        );
      })}
      <Icon icon={Check} size="sm" tone="positive" className={pickerCheckVariants({ selected })} />
    </div>
  );
}
