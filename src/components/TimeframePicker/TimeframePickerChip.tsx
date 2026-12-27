import { Plus, Star, X } from "lucide-react";
import { Button } from "../Button/Button";
import type { TimeframeChipAction } from "./timeframePickerOptions";
import {
  timeframePickerChipActionVariants,
  timeframePickerChipCellVariants,
  timeframePickerChipVariants,
} from "./timeframePickerVariants";

export interface TimeframePickerChipProps {
  /** The short label on the chip, for example "15m". */
  label: string;
  /** The long label: the tooltip and the name in the star and remove buttons. */
  longLabel: string;
  /** The current entry: marked in the accent (`aria-current`). */
  selected: boolean;
  /** Enter in the search field picks this chip. */
  active: boolean;
  disabled: boolean;
  /** Id of the text with the disabled reason. */
  describedBy?: string;
  /** A typed timeframe to add: a plus before the label, "Add" in its name. */
  add: boolean;
  /** Picks the entry. */
  onSelect: () => void;
  action: TimeframeChipAction;
  /** Toggles the favorite (an action of kind `favorite`). */
  onToggleFavorite?: () => void;
  /** Removes the entry (an action of kind `remove`). */
  onRemove?: () => void;
}

/**
 * One menu chip: the short label, and at its end the favorite star (shown on hover and focus,
 * always when starred) or, in edit mode, the remove button. The star and the remove button are
 * their own buttons: they neither pick the entry nor close the menu.
 */
export function TimeframePickerChip({
  label,
  longLabel,
  selected,
  active,
  disabled,
  describedBy,
  add,
  onSelect,
  action,
  onToggleFavorite,
  onRemove,
}: TimeframePickerChipProps) {
  const trailing =
    action.kind === "favorite" && onToggleFavorite ? (
      <button
        type="button"
        data-timeframe-column="action"
        aria-pressed={action.active}
        aria-label={
          action.active ? `Remove ${longLabel} from favorites` : `Add ${longLabel} to favorites`
        }
        className={timeframePickerChipActionVariants({
          visibility: action.active ? "always" : "hover",
          tone: action.active ? "favorite" : "default",
        })}
        onClick={onToggleFavorite}
      >
        <Star aria-hidden="true" size={12} />
      </button>
    ) : action.kind === "remove" && onRemove ? (
      <button
        type="button"
        data-timeframe-column="action"
        aria-label={`Remove ${longLabel}`}
        className={timeframePickerChipActionVariants()}
        onClick={onRemove}
      >
        <X aria-hidden="true" size={12} />
      </button>
    ) : null;

  return (
    <div data-timeframe-chip="" className={timeframePickerChipCellVariants()}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-timeframe-column="option"
        aria-current={selected ? "true" : undefined}
        aria-describedby={describedBy}
        title={longLabel}
        disabled={disabled}
        className={timeframePickerChipVariants({ action: trailing !== null, selected, active })}
        onClick={onSelect}
      >
        {add ? (
          <>
            <span className="sr-only">Add </span>
            <Plus aria-hidden="true" size={12} />
          </>
        ) : null}
        {/* `overflow-clip`, not `truncate` (`overflow-hidden`): a scroll container would reserve a
            scrollbar gutter where an app sets `scrollbar-gutter: stable`, and cut short labels. */}
        <span className="min-w-0 overflow-clip text-ellipsis whitespace-nowrap">{label}</span>
      </Button>
      {trailing}
    </div>
  );
}
