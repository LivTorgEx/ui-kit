"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../utils/cn";
import { Button } from "../Button/Button";
import { menuContentVariants } from "../DropdownMenu/menuVariants";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover/Popover";
import { TimeframePickerMenuPanel } from "./TimeframePickerMenuPanel";
import { focusTimeframeMenuStart } from "./timeframePickerNavigation";
import type {
  TimeframePickerOption,
  TimeframePickerQueryOption,
  TimeframePickerSection,
  TimeframePickerSize,
  TimeframePickerTarget,
} from "./timeframePickerOptions";
import {
  timeframePickerChevronVariants,
  timeframePickerMenuVariants,
} from "./timeframePickerVariants";

const MENU_LABEL = "All timeframes";
const NO_QUERY_OPTIONS: readonly TimeframePickerQueryOption[] = [];

export interface TimeframePickerMenuProps {
  options: readonly TimeframePickerOption[];
  value: string;
  /** Runs a picked chip's target; the menu has closed. */
  onPick: (target: TimeframePickerTarget) => void;
  /** The starred values; `null` shows no stars. */
  stars: ReadonlySet<string> | null;
  onToggleFavorite?: (value: string) => void;
  sections: readonly TimeframePickerSection[];
  size: TimeframePickerSize;
  disabled: boolean;
  /** Controlled open state; `undefined` keeps it inside. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: ReactNode;
  searchable: boolean;
  searchPlaceholder: string;
  query?: string;
  onQueryChange?: (query: string) => void;
  queryOptions?: readonly TimeframePickerQueryOption[];
  onAdd?: (value: string) => void;
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  onRemove?: (value: string) => void;
}

/**
 * The chevron button and its popover: the title row with the edit-list pencil, the search
 * field and the chip sections. Closing it from inside (a pick, Esc or a click outside) ends edit
 * mode and clears the search, also when the caller controls them.
 */
export function TimeframePickerMenu({
  options,
  value,
  onPick,
  stars,
  onToggleFavorite,
  sections,
  size,
  disabled,
  open: openProp,
  onOpenChange,
  title,
  searchable,
  searchPlaceholder,
  query,
  onQueryChange,
  queryOptions = NO_QUERY_OPTIONS,
  onAdd,
  editing,
  onEditingChange,
  onRemove,
}: TimeframePickerMenuProps) {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = openProp ?? ownOpen;
  const [ownEditing, setOwnEditing] = useState(false);
  // Edit mode starts off each time the menu opens, also when the caller closed it.
  if (!open && ownEditing) setOwnEditing(false);
  const editingValue = editing ?? ownEditing;
  const titleId = useId();

  const changeEditing = (next: boolean) => {
    if (editing === undefined) setOwnEditing(next);
    onEditingChange?.(next);
  };

  const setOpen = (next: boolean) => {
    if (next === open) return;
    if (openProp === undefined) setOwnOpen(next);
    onOpenChange?.(next);
    if (next) return;
    if (editingValue) changeEditing(false);
    if (query) onQueryChange?.("");
  };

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
        aria-label={title === undefined ? MENU_LABEL : undefined}
        aria-labelledby={title === undefined ? undefined : titleId}
        align="start"
        className={cn(menuContentVariants(), timeframePickerMenuVariants())}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (event.currentTarget instanceof HTMLElement) {
            focusTimeframeMenuStart(event.currentTarget);
          }
        }}
      >
        <TimeframePickerMenuPanel
          options={options}
          value={value}
          stars={stars}
          onToggleFavorite={onToggleFavorite}
          sections={sections}
          title={title}
          titleId={titleId}
          searchable={searchable}
          searchPlaceholder={searchPlaceholder}
          query={query}
          onQueryChange={onQueryChange}
          queryOptions={queryOptions}
          onAdd={onAdd}
          editing={editingValue}
          onEditingChange={changeEditing}
          onRemove={onRemove}
          onPick={(target) => {
            setOpen(false);
            onPick(target);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
