"use client";

import { useId, type MouseEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { filterChipRemoveVariants, filterChipVariants } from "./filterChipVariants";

export interface FilterChipProps {
  /** The active filter, for example "Status: Active". */
  label: ReactNode;
  onRemove: () => void;
  /** Start of the remove button's accessible name; the chip label follows it. */
  removeLabel?: string;
}

/** The `FilterChipList` root, which takes focus when its last chip is removed. */
const FILTER_CHIP_LIST_SELECTOR = "[data-filter-chip-list]";

/**
 * One active filter with a button that removes it. Use it inside `FilterChipList` (it renders an
 * `<li>`). Removing a chip moves focus to the next chip, the previous one, or the list.
 */
export function FilterChip({ label, onRemove, removeLabel = "Remove filter" }: FilterChipProps) {
  const labelId = useId();
  const removeTextId = useId();

  const remove = (event: MouseEvent<HTMLButtonElement>) => {
    // The chip leaves the list, so focus moves before it does.
    const item = event.currentTarget.closest("li");
    const neighbour = item?.nextElementSibling ?? item?.previousElementSibling;
    const neighbourButton = neighbour?.querySelector("button");
    const list = item?.closest(FILTER_CHIP_LIST_SELECTOR);
    if (neighbourButton) neighbourButton.focus();
    else if (list instanceof HTMLElement) list.focus();
    onRemove();
  };

  return (
    <li className={filterChipVariants()}>
      <span id={labelId} className="min-w-0 truncate">
        {label}
      </span>
      <span id={removeTextId} hidden>
        {removeLabel}
      </span>
      <button
        type="button"
        aria-labelledby={`${removeTextId} ${labelId}`}
        className={filterChipRemoveVariants()}
        onClick={remove}
      >
        <X aria-hidden="true" size={14} />
      </button>
    </li>
  );
}
