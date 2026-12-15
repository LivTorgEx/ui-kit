import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import {
  selectionBarActionsVariants,
  selectionBarCountVariants,
  selectionBarVariants,
} from "./selectionBarVariants";

/** Singular and plural name of the selected rows, for example `{ one: "row", other: "rows" }`. */
export interface SelectionBarNoun {
  one: string;
  other: string;
}

/**
 * Where the bar sticks: `none` at the top of the scroll container; `app-shell` under the
 * `AppShell` top bar, for a page in `AppShell` (the window scrolls under its sticky top bar).
 */
export type SelectionBarStickyOffset = "none" | "app-shell";

/** Offer to select every row that matches the filters, not only the loaded ones. */
export interface SelectionBarSelectAll {
  /** Rows that match the filters; the offer shows while fewer are selected. */
  count: number;
  onSelect: () => void;
}

export interface SelectionBarProps {
  /** Selected rows. At 0 the bar hides and only its (empty) live region stays. */
  count: number;
  noun: SelectionBarNoun;
  /** Buttons for the selected rows. */
  actions: ReactNode;
  /** Explains rows the actions will skip, for example "2 are already archived". */
  notice?: ReactNode;
  /** Clears the selection. Esc does not clear it; only this button does. */
  onClear: () => void;
  selectAllMatching?: SelectionBarSelectAll;
  clearLabel?: string;
  /** Defaults to `none`. Use `app-shell` on a page in `AppShell`, or the top bar covers the bar. */
  stickyOffset?: SelectionBarStickyOffset;
}

const numberFormat = new Intl.NumberFormat("en-US");

/**
 * Bulk actions for the selected rows, shown in place of the filter row while rows are selected.
 * It sticks to the top while the list scrolls (below the `AppShell` top bar with
 * `stickyOffset="app-shell"`). It stacks above sticky table headers: where both stick at the
 * same edge, the bar covers the header row. The count ("3 rows selected") is a polite live
 * region. Keep it rendered while selection is possible, so the first count is announced too.
 */
export function SelectionBar({
  count,
  noun,
  actions,
  notice,
  onClear,
  selectAllMatching,
  clearLabel = "Clear selection",
  stickyOffset = "none",
}: SelectionBarProps) {
  const visible = count > 0;
  const countText = visible
    ? `${numberFormat.format(count)} ${count === 1 ? noun.one : noun.other} selected`
    : "";

  return (
    <div className={selectionBarVariants({ visible, stickyOffset })}>
      <p role="status" aria-atomic="true" className={selectionBarCountVariants()}>
        {countText}
      </p>
      {visible && selectAllMatching && selectAllMatching.count > count ? (
        <Button type="button" variant="ghost" size="xs" onClick={selectAllMatching.onSelect}>
          Select all {numberFormat.format(selectAllMatching.count)} matching
        </Button>
      ) : null}
      {visible && notice ? (
        <Text as="div" variant="caption" tone="muted">
          {notice}
        </Text>
      ) : null}
      {visible ? (
        <div className={selectionBarActionsVariants()}>
          {actions}
          <Button type="button" variant="ghost" size="xs" onClick={onClear}>
            {clearLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
