"use client";

import { useId, useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";
import { cva } from "class-variance-authority";
import {
  CakeSlice,
  Flag,
  Heart,
  Lightbulb,
  PawPrint,
  Rocket,
  Smile,
  Volleyball,
  type LucideIcon,
} from "lucide-react";
import { PickerHeading } from "../PickerParts/PickerHeading";
import { PICKER_ROW_HEIGHT, usePickerVirtualList } from "../PickerParts/usePickerVirtualList";
import { Tab } from "../Tabs/Tab";
import { Tabs } from "../Tabs/Tabs";
import type { EmojiCategory, EmojiCategoryId, EmojiEntry } from "./emojiData";

/** Emoji per grid row (the `grid-cols-9` of `emojiRowVariants`). */
const EMOJI_GRID_COLUMNS = 9;

/** The icon of each category in the category row (drawn in the tab's text colour). */
const categoryIcons: Record<EmojiCategoryId, LucideIcon> = {
  smiles: Smile,
  animals: PawPrint,
  food: CakeSlice,
  activities: Volleyball,
  travel: Rocket,
  objects: Lightbulb,
  symbols: Heart,
  flags: Flag,
};

/** The category row above the grid. */
const emojiCategoryRowVariants = cva("border-b border-gray-200 px-2 dark:border-gray-800");

/** A category icon. */
const emojiCategoryIconVariants = cva("h-5 w-5 shrink-0");

/** The scrolling listbox; the highlighted emoji shows its highlight while the list has focus. */
const emojiListVariants = cva("group min-h-0 flex-1 overflow-y-auto outline-none");

/** One row of emoji in the virtual list. */
const emojiRowVariants = cva("absolute inset-x-0 grid grid-cols-9 px-2");

/** One emoji; `active` is the keyboard-highlighted one. */
const emojiCellVariants = cva(
  "flex cursor-pointer select-none items-center justify-center font-['Apple_Color_Emoji','Segoe_UI_Emoji','Noto_Color_Emoji',sans-serif] text-2xl leading-none hover:bg-gray-100 dark:hover:bg-gray-800",
  {
    variants: {
      active: {
        true: "group-focus:bg-gray-100 group-focus:ring-1 group-focus:ring-inset group-focus:ring-emerald-400/60 dark:group-focus:bg-gray-800",
        false: "",
      },
    },
    defaultVariants: {
      active: false,
    },
  },
);

/** One row of the virtual list: a section heading, or up to `EMOJI_GRID_COLUMNS` emoji. */
export type EmojiGridRow =
  | { kind: "heading"; category: EmojiCategory }
  /** The emoji `first` to `first + count - 1` of the flat emoji list. */
  | { kind: "emojis"; category: EmojiCategory; first: number; count: number };

/** One emoji of the flat list, with its place in the grid. */
export interface EmojiGridCell {
  entry: EmojiEntry;
  row: number;
  column: number;
}

export interface EmojiGridLayout {
  rows: readonly EmojiGridRow[];
  /** Every emoji, in category order. */
  cells: readonly EmojiGridCell[];
  /** The heading row and the first emoji of each category. */
  starts: ReadonlyMap<EmojiCategoryId, { row: number; cell: number }>;
}

/** The rows of the grid: each category with emoji gets its heading and its emoji rows. */
export function emojiGridLayout(categories: readonly EmojiCategory[]): EmojiGridLayout {
  const rows: EmojiGridRow[] = [];
  const cells: EmojiGridCell[] = [];
  const starts = new Map<EmojiCategoryId, { row: number; cell: number }>();
  for (const category of categories) {
    if (category.emojis.length === 0) continue;
    starts.set(category.id, { row: rows.length, cell: cells.length });
    rows.push({ kind: "heading", category });
    for (let offset = 0; offset < category.emojis.length; offset += EMOJI_GRID_COLUMNS) {
      const entries = category.emojis.slice(offset, offset + EMOJI_GRID_COLUMNS);
      const row = rows.length;
      rows.push({ kind: "emojis", category, first: cells.length, count: entries.length });
      entries.forEach((entry, column) => cells.push({ entry, row, column }));
    }
  }
  return { rows, cells, starts };
}

/** The first emoji in or after row `row`, or the last emoji when none follows. */
export function firstCellFrom(layout: EmojiGridLayout, row: number): number {
  for (let index = Math.max(0, row); index < layout.rows.length; index += 1) {
    const current = layout.rows[index];
    if (current?.kind === "emojis") return current.first;
  }
  return layout.cells.length - 1;
}

/**
 * The emoji one row below (`step = 1`) or above (`-1`) emoji `index`, in the same column or the
 * last one of a shorter row; headings are skipped. `index` itself at the first or last row.
 */
export function verticalMove(layout: EmojiGridLayout, index: number, step: 1 | -1): number {
  const cell = layout.cells[index];
  if (!cell) return index;
  for (let row = cell.row + step; row >= 0 && row < layout.rows.length; row += step) {
    const target = layout.rows[row];
    if (target?.kind === "emojis") return target.first + Math.min(cell.column, target.count - 1);
  }
  return index;
}

/** Keeps the focus where it is when an emoji is clicked (the grid takes focus by keyboard). */
function keepFocus(event: MouseEvent<HTMLDivElement>) {
  event.preventDefault();
}

export interface EmojiPickerGridProps {
  /** The sections, in order; a category without emoji is left out. */
  categories: readonly EmojiCategory[];
  /** Called with the picked emoji. */
  onSelect: (entry: EmojiEntry) => void;
}

/**
 * The Emojis tab: the category row and the emoji grid under its section headings. Only the
 * visible rows render. The category of the topmost row is selected in the category row; picking
 * a category scrolls its heading to the top. In the grid (a listbox), the arrows move the
 * highlight (Up and Down by rows), Home and End go to the first and the last emoji, and Enter or
 * Space picks the highlighted one.
 */
export function EmojiPickerGrid({ categories, onSelect }: EmojiPickerGridProps) {
  const listboxId = useId();
  const layout = useMemo(() => emojiGridLayout(categories), [categories]);
  const {
    ref: listRef,
    onScroll,
    start,
    end,
    totalHeight,
    scrollTop,
    scrollToRow,
  } = usePickerVirtualList(layout.rows.length, "emoji");
  const [activeIndex, setActiveIndex] = useState(-1);

  const topRow = Math.floor(scrollTop / PICKER_ROW_HEIGHT);
  const activeCategory = layout.rows[Math.min(topRow, layout.rows.length - 1)]?.category.id;
  const activeCell = layout.cells[activeIndex];
  // The highlighted emoji is in the rendered rows (the wheel can scroll it out).
  const activeRendered = !!activeCell && activeCell.row >= start && activeCell.row < end;
  const cellId = (index: number) => `${listboxId}-emoji-${index}`;

  const moveActive = (index: number) => {
    const cell = layout.cells[index];
    if (!cell) return;
    setActiveIndex(index);
    // The first row of a section scrolls in with its heading above it.
    const afterHeading = layout.rows[cell.row - 1]?.kind === "heading";
    scrollToRow(cell.row, afterHeading ? PICKER_ROW_HEIGHT : 0);
  };

  const pick = (index: number) => {
    const cell = layout.cells[index];
    if (!cell) return;
    setActiveIndex(index);
    onSelect(cell.entry);
  };

  const showCategory = (id: EmojiCategoryId) => {
    const section = layout.starts.get(id);
    const element = listRef.current;
    if (!section || !element) return;
    element.scrollTop = section.row * PICKER_ROW_HEIGHT;
    // The heading is at the top now (or as far up as the list scrolls): render it before the
    // scroll event arrives.
    scrollToRow(section.row);
    setActiveIndex(section.cell);
  };

  const handleFocus = () => {
    // Keyboard focus highlights the active emoji when it is rendered, else the first visible one.
    moveActive(activeRendered ? activeIndex : firstCellFrom(layout, topRow));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = layout.cells.length - 1;
    if (last < 0 || event.nativeEvent.isComposing) return;
    const from = activeCell ? activeIndex : firstCellFrom(layout, topRow);
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveActive(Math.min(from + 1, last));
        return;
      case "ArrowLeft":
        event.preventDefault();
        moveActive(Math.max(from - 1, 0));
        return;
      case "ArrowDown":
        event.preventDefault();
        moveActive(verticalMove(layout, from, 1));
        return;
      case "ArrowUp":
        event.preventDefault();
        moveActive(verticalMove(layout, from, -1));
        return;
      case "Home":
        event.preventDefault();
        moveActive(0);
        return;
      case "End":
        event.preventDefault();
        moveActive(last);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        if (activeCell) pick(activeIndex);
        return;
    }
  };

  const renderRow = (row: EmojiGridRow, index: number) => {
    const style = { top: index * PICKER_ROW_HEIGHT, height: PICKER_ROW_HEIGHT };
    switch (row.kind) {
      case "heading":
        return (
          <PickerHeading
            key={`heading:${row.category.id}`}
            label={row.category.label}
            style={style}
          />
        );
      case "emojis":
        return (
          <div
            key={`emojis:${row.first}`}
            role="presentation"
            style={style}
            className={emojiRowVariants()}
          >
            {layout.cells.slice(row.first, row.first + row.count).map((cell, column) => {
              const index = row.first + column;
              return (
                <div
                  key={index}
                  id={cellId(index)}
                  role="option"
                  aria-selected={index === activeIndex}
                  aria-label={cell.entry.name}
                  aria-setsize={layout.cells.length}
                  aria-posinset={index + 1}
                  className={emojiCellVariants({ active: index === activeIndex })}
                  onClick={() => pick(index)}
                >
                  {cell.entry.emoji}
                </div>
              );
            })}
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className={emojiCategoryRowVariants()}>
        <Tabs ariaLabel="Emoji categories">
          {categories.map((category) => {
            if (!layout.starts.has(category.id)) return null;
            const CategoryIcon = categoryIcons[category.id];
            return (
              <Tab
                key={category.id}
                size="xs"
                iconOnly
                selected={category.id === activeCategory}
                aria-label={category.label}
                aria-controls={listboxId}
                onClick={() => showCategory(category.id)}
              >
                <CategoryIcon aria-hidden="true" className={emojiCategoryIconVariants()} />
              </Tab>
            );
          })}
        </Tabs>
      </div>
      <div
        ref={listRef}
        id={listboxId}
        role="listbox"
        aria-label="Emojis"
        aria-activedescendant={activeRendered ? cellId(activeIndex) : undefined}
        tabIndex={0}
        onScroll={onScroll}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        onMouseDown={keepFocus}
        className={emojiListVariants()}
      >
        <div role="presentation" className="relative" style={{ height: totalHeight }}>
          {layout.rows.slice(start, end).map((row, offset) => renderRow(row, start + offset))}
        </div>
      </div>
    </div>
  );
}
