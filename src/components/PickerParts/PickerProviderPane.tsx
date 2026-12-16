import type { KeyboardEvent } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import type { PickerFacetOption } from "./pickerOptions";
import { pickerProviderItemVariants, pickerProviderPaneVariants } from "./pickerVariants";

export interface PickerProviderPaneProps {
  /** Providers in display order; with `locked` only the locked one. */
  providers: readonly PickerFacetOption[];
  /** Options per provider value under the current search and tab. */
  counts: ReadonlyMap<string, number>;
  /** Options over every provider, the "All" count. */
  totalCount: number;
  /** The selected provider; `null` is "All". */
  value: string | null;
  /** Show only the selected provider, without "All"; it cannot change. */
  locked: boolean;
  onChange: (value: string | null) => void;
}

interface PaneEntry {
  value: string | null;
  label: string;
  count: number;
}

/** Index after an arrow, Home or End key in the pane, or `null` for any other key. */
function nextEntryIndex(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowDown":
    case "ArrowRight":
      return Math.min(current + 1, count - 1);
    case "ArrowUp":
    case "ArrowLeft":
      return Math.max(current - 1, 0);
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * The picker provider pane: "All" and every provider with its option count, as a radio group
 * with one tab stop. Arrow keys, Home and End move and select.
 */
export function PickerProviderPane({
  providers,
  counts,
  totalCount,
  value,
  locked,
  onChange,
}: PickerProviderPaneProps) {
  const entries: PaneEntry[] = [
    ...(locked ? [] : [{ value: null, label: "All", count: totalCount }]),
    ...providers.map((provider) => ({
      value: provider.value,
      label: provider.label,
      count: counts.get(provider.value) ?? 0,
    })),
  ];
  const selectedIndex = entries.findIndex((entry) => entry.value === value);
  // The tab stop: the selected entry, or the first one.
  const focusIndex = Math.max(0, selectedIndex);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { target } = event;
    if (!(target instanceof Node)) return;
    const radios = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    );
    const current = radios.findIndex((radio) => radio.contains(target));
    if (current < 0) return;
    const next = nextEntryIndex(event.key, current, radios.length);
    if (next === null) return;
    event.preventDefault();
    radios[next].focus();
    if (!locked) onChange(entries[next].value);
  };

  return (
    <div
      role="radiogroup"
      aria-label="Provider"
      onKeyDown={handleKeyDown}
      className={pickerProviderPaneVariants()}
    >
      {entries.map((entry, index) => {
        const selected = index === selectedIndex;
        return (
          <Button
            key={entry.value === null ? "all" : `provider:${entry.value}`}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-disabled={locked || undefined}
            tabIndex={index === focusIndex ? 0 : -1}
            variant={selected ? "choice-selected" : "ghost"}
            size="sm"
            className={pickerProviderItemVariants()}
            onClick={locked ? undefined : () => onChange(entry.value)}
          >
            <span className="min-w-0 truncate">{entry.label}</span>
            <Text as="span" variant="caption" tone="muted" className="tabular-nums">
              {entry.count}
            </Text>
          </Button>
        );
      })}
    </div>
  );
}
