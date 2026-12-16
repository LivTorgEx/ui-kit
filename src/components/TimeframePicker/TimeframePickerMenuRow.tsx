import { Check, Star } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { Icon } from "../Icon/Icon";
import {
  timeframePickerCheckVariants,
  timeframePickerRowButtonVariants,
  timeframePickerRowVariants,
} from "./timeframePickerVariants";

export interface TimeframePickerMenuRowProps {
  /** The row text, for example "15 minutes". */
  label: string;
  /** The current timeframe: checked and highlighted. */
  selected: boolean;
  /** Picks this timeframe. */
  onSelect: () => void;
  /**
   * Favorite star: a separate toggle that neither picks the timeframe nor closes the menu.
   * Omit it to show no star.
   */
  favorite?: { active: boolean; onToggle: () => void };
}

/** One menu row: the timeframe button with a check on the current one, then its star. */
export function TimeframePickerMenuRow({
  label,
  selected,
  onSelect,
  favorite,
}: TimeframePickerMenuRowProps) {
  return (
    <div data-timeframe-row="" className={timeframePickerRowVariants()}>
      <button
        type="button"
        aria-current={selected ? "true" : undefined}
        data-timeframe-column="option"
        className={cn(
          menuOptionVariants({ itemAppearance: "list", selected }),
          timeframePickerRowButtonVariants(),
        )}
        onClick={onSelect}
      >
        <span className="flex min-w-0 items-center gap-2">
          <Icon
            icon={Check}
            size="sm"
            tone="positive"
            className={timeframePickerCheckVariants({ selected })}
          />
          <span className="min-w-0 truncate">{label}</span>
        </span>
      </button>
      {favorite ? (
        <Button
          type="button"
          variant="icon-ghost"
          size="sm"
          aria-pressed={favorite.active}
          aria-label={
            favorite.active ? `Remove ${label} from favorites` : `Add ${label} to favorites`
          }
          data-timeframe-column="star"
          onClick={favorite.onToggle}
        >
          <Icon icon={Star} size="sm" tone={favorite.active ? "warning" : "subtle"} />
        </Button>
      ) : null}
    </div>
  );
}
