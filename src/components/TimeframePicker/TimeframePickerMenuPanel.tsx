import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Text } from "../Text/Text";
import { TimeframePickerMenuHeader } from "./TimeframePickerMenuHeader";
import { TimeframePickerMenuSection } from "./TimeframePickerMenuSection";
import { TimeframePickerSearch } from "./TimeframePickerSearch";
import { focusFirstTimeframeChip, onTimeframeMenuKeyDown } from "./timeframePickerNavigation";
import {
  timeframeMenuBlocks,
  type TimeframePickerOption,
  type TimeframePickerQueryOption,
  type TimeframePickerSection,
  type TimeframePickerTarget,
} from "./timeframePickerOptions";
import {
  timeframePickerMenuBodyVariants,
  timeframePickerNoteVariants,
} from "./timeframePickerVariants";

export interface TimeframePickerMenuPanelProps {
  options: readonly TimeframePickerOption[];
  value: string;
  /** The starred values; `null` shows no stars. */
  stars: ReadonlySet<string> | null;
  onToggleFavorite?: (value: string) => void;
  sections: readonly TimeframePickerSection[];
  title?: ReactNode;
  /** Element id of the title, which names the menu. */
  titleId: string;
  searchable: boolean;
  searchPlaceholder: string;
  /** Search text: controlled with `onQueryChange`, else the text the search starts with. */
  query?: string;
  onQueryChange?: (query: string) => void;
  queryOptions: readonly TimeframePickerQueryOption[];
  onAdd?: (value: string) => void;
  /** Edit mode: timeframe chips show a remove button (with `onRemove`). */
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  onRemove?: (value: string) => void;
  /** Runs a picked chip's target; the menu closes. */
  onPick: (target: TimeframePickerTarget) => void;
}

/**
 * The menu body, mounted while the menu is open: the title row with the edit-list pencil, the
 * search field, the typed results and the chip sections. Enter in the search field picks the
 * highlighted chip; ArrowDown moves to the chips.
 */
export function TimeframePickerMenuPanel({
  options,
  value,
  stars,
  onToggleFavorite,
  sections,
  title,
  titleId,
  searchable,
  searchPlaceholder,
  query: queryProp,
  onQueryChange,
  queryOptions,
  onAdd,
  editing,
  onEditingChange,
  onRemove,
  onPick,
}: TimeframePickerMenuPanelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const queryControlled = queryProp !== undefined && onQueryChange !== undefined;
  const [ownQuery, setOwnQuery] = useState(queryProp ?? "");
  const query = searchable ? (queryControlled ? queryProp : ownQuery) : "";

  const changeQuery = (next: string) => {
    if (!queryControlled) setOwnQuery(next);
    onQueryChange?.(next);
  };

  const blocks = timeframeMenuBlocks({
    options,
    value,
    stars,
    sections,
    query,
    queryOptions,
    canAdd: onAdd !== undefined,
    removing: editing && onRemove !== undefined,
  });
  const enterChip = blocks.flatMap((block) => block.chips).find((chip) => chip.active) ?? null;

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    switch (event.key) {
      case "Enter":
        if (enterChip === null) return;
        event.preventDefault();
        onPick(enterChip.target);
        return;
      case "ArrowDown":
        event.preventDefault();
        if (rootRef.current) focusFirstTimeframeChip(rootRef.current);
        return;
    }
  };

  const header =
    title !== undefined || onRemove ? (
      <TimeframePickerMenuHeader
        title={title}
        titleId={titleId}
        edit={onRemove ? { editing, onToggle: () => onEditingChange(!editing) } : null}
      />
    ) : null;

  return (
    <div
      ref={rootRef}
      className={timeframePickerMenuBodyVariants()}
      onKeyDown={onTimeframeMenuKeyDown}
    >
      {header}
      {searchable ? (
        <TimeframePickerSearch
          value={query}
          onChange={changeQuery}
          placeholder={searchPlaceholder}
          onKeyDown={onSearchKeyDown}
        />
      ) : null}
      {blocks.map((block) => (
        <TimeframePickerMenuSection
          key={block.key}
          block={block}
          onSelect={(chip) => onPick(chip.target)}
          onToggleFavorite={onToggleFavorite}
          onRemove={onRemove}
        />
      ))}
      {blocks.length === 0 ? (
        <Text as="p" variant="caption" tone="muted" className={timeframePickerNoteVariants()}>
          {query.trim() ? "No matches" : "No timeframes"}
        </Text>
      ) : null}
    </div>
  );
}
