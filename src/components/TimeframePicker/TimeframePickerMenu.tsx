"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { actionMenuLabelVariants } from "../ActionMenu/actionMenuVariants";
import { Button } from "../Button/Button";
import { menuContentVariants } from "../DropdownMenu/menuVariants";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { TimeframePickerMenuRow } from "./TimeframePickerMenuRow";
import { focusCurrentTimeframe, onTimeframeMenuKeyDown } from "./timeframePickerNavigation";
import {
  groupTimeframeOptions,
  timeframeMenuLabel,
  type TimeframePickerOption,
  type TimeframePickerSize,
} from "./timeframePickerOptions";
import {
  timeframePickerChevronVariants,
  timeframePickerMenuVariants,
} from "./timeframePickerVariants";

const MENU_LABEL = "All timeframes";

export interface TimeframePickerMenuProps {
  options: readonly TimeframePickerOption[];
  value: string;
  /** Picks a timeframe; the menu closes and focus returns to the trigger. */
  onSelect: (value: string) => void;
  /** The favorite values; with `onToggleFavorite`, each row shows a star. */
  favorites: ReadonlySet<string>;
  onToggleFavorite?: (value: string) => void;
  size: TimeframePickerSize;
  disabled: boolean;
}

/**
 * The chevron button and its popover with every timeframe under its group heading: a check on
 * the current one and, with `onToggleFavorite`, a favorite star per row.
 */
export function TimeframePickerMenu({
  options,
  value,
  onSelect,
  favorites,
  onToggleFavorite,
  size,
  disabled,
}: TimeframePickerMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const groups = groupTimeframeOptions(options);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="icon-ghost"
          size={size}
          aria-label={MENU_LABEL}
          disabled={disabled}
        >
          <ChevronDown
            aria-hidden="true"
            size={16}
            className={timeframePickerChevronVariants({ open })}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        aria-label={MENU_LABEL}
        align="start"
        className={cn(menuContentVariants(), timeframePickerMenuVariants())}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) {
            focusCurrentTimeframe(event.currentTarget);
          }
        }}
        onKeyDown={onTimeframeMenuKeyDown}
      >
        {groups.map((group, index) => {
          const headingId = `${menuId}-group-${index}`;
          return (
            <div key={group.name} role="group" aria-labelledby={headingId}>
              <div id={headingId} className={actionMenuLabelVariants()}>
                {group.name}
              </div>
              {group.options.map((option) => (
                <TimeframePickerMenuRow
                  key={option.value}
                  label={timeframeMenuLabel(option)}
                  selected={option.value === value}
                  onSelect={() => {
                    setOpen(false);
                    onSelect(option.value);
                  }}
                  favorite={
                    onToggleFavorite
                      ? {
                          active: favorites.has(option.value),
                          onToggle: () => onToggleFavorite(option.value),
                        }
                      : undefined
                  }
                />
              ))}
            </div>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}
