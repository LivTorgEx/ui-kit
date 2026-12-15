"use client";

import type { KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { menuOptionVariants } from "../DropdownMenu/menuVariants";
import { dateRangeCheckVariants } from "./dateRangeFieldVariants";

export interface DateRangePresetOption {
  id: string;
  label: string;
}

export interface DateRangePresetListProps<O extends DateRangePresetOption> {
  options: readonly O[];
  /** Preset of the current value; no option is selected for a custom range. */
  selectedId: string;
  onSelect: (option: O) => void;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  size: "default" | "compact";
}

const OPTION_SELECTOR = '[role="option"]';

/**
 * Internal to `DateRangeField`: the preset `listbox`. Options take focus (one tab stop, on the
 * selected option or the first); ArrowUp/ArrowDown move with wrapping, Home/End jump, and Enter
 * or Space selects.
 */
export function DateRangePresetList<O extends DateRangePresetOption>({
  options,
  selectedId,
  onSelect,
  ariaLabel,
  ariaLabelledBy,
  size,
}: DateRangePresetListProps<O>) {
  const selectedIndex = options.findIndex((option) => option.id === selectedId);
  const tabStopIndex = selectedIndex < 0 ? 0 : selectedIndex;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(OPTION_SELECTOR));
    if (list.length === 0) return;
    const current = list.findIndex((item) => item === document.activeElement);

    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = current < 0 ? 0 : (current + 1) % list.length;
        break;
      case "ArrowUp":
        next = current <= 0 ? list.length - 1 : current - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = list.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    list[next]?.focus();
  };

  return (
    <div
      role="listbox"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-orientation="vertical"
      className="flex flex-col py-1"
      onKeyDown={onKeyDown}
    >
      {options.map((option, index) => {
        const selected = option.id === selectedId;
        return (
          <button
            key={option.id}
            type="button"
            role="option"
            aria-selected={selected}
            tabIndex={index === tabStopIndex ? 0 : -1}
            className={menuOptionVariants({ size, itemAppearance: "list", selected })}
            onClick={() => onSelect(option)}
          >
            <span className="min-w-0 truncate">{option.label}</span>
            <Check aria-hidden="true" className={dateRangeCheckVariants({ selected })} />
          </button>
        );
      })}
    </div>
  );
}
