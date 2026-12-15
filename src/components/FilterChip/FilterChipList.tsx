"use client";

import { Children, useRef, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { filterChipItemsVariants, filterChipListVariants } from "./filterChipVariants";

export interface FilterChipListProps {
  /** `FilterChip` elements, one per active filter. */
  children: ReactNode;
  /** Removes every filter. The button shows only while the list has chips. */
  onClearAll: () => void;
  clearLabel?: string;
  /** Text before the chips, for example the number of matching rows. */
  summary?: ReactNode;
  /** Accessible name of the group. */
  ariaLabel?: string;
}

/**
 * Row of active filters with a "clear all" button. Keep it rendered while filters can change:
 * it takes focus when its last chip, or every chip, is removed.
 */
export function FilterChipList({
  children,
  onClearAll,
  clearLabel = "Clear all",
  summary,
  ariaLabel = "Active filters",
}: FilterChipListProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hasChips = Children.toArray(children).length > 0;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={ariaLabel}
      tabIndex={-1}
      data-filter-chip-list=""
      className={filterChipListVariants()}
    >
      {summary ? (
        <Text as="span" variant="caption" tone="muted">
          {summary}
        </Text>
      ) : null}
      {hasChips ? (
        <>
          {/* `role="list"`: Safari drops list semantics from a list styled with `list-style: none`. */}
          <ul role="list" className={filterChipItemsVariants()}>
            {children}
          </ul>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              // The chips and this button leave the list, so focus moves to the list first.
              rootRef.current?.focus();
              onClearAll();
            }}
          >
            {clearLabel}
          </Button>
        </>
      ) : null}
    </div>
  );
}
