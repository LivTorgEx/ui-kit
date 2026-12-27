"use client";

import { useId, useState, type ReactNode } from "react";
import { cva } from "class-variance-authority";
import { Tab } from "../Tabs/Tab";
import { Tabs } from "../Tabs/Tabs";
import { EMOJI_CATEGORIES, type EmojiEntry } from "./emojiData";
import { EmojiPickerGrid } from "./EmojiPickerGrid";

/** A tab of the picker's bottom tab row. */
export type EmojiPickerTab = "emojis" | "icons";

export interface EmojiPickerProps {
  /** Called with the picked emoji (a click, or Enter or Space on the highlighted one). */
  onSelect: (entry: EmojiEntry) => void;
  /**
   * The content of the Icons tab. Without it the picker shows only the emoji, with no tab row.
   */
  renderIcons?: () => ReactNode;
  /** The tab shown when the picker opens (default `"emojis"`). */
  defaultTab?: EmojiPickerTab;
  /** Called when the user switches the tab. */
  onTabChange?: (tab: EmojiPickerTab) => void;
}

const TABS: readonly { value: EmojiPickerTab; label: string }[] = [
  { value: "emojis", label: "Emojis" },
  { value: "icons", label: "Icons" },
];

/**
 * The panel: as wide as nine emoji and at most 28rem high, both less where a popover has less
 * room (a popover at the side of a toolbar on a phone has only the width beside the toolbar).
 */
const emojiPickerVariants = cva(
  "flex h-[min(28rem,calc(var(--radix-popover-content-available-height,28.5rem)-0.5rem))] w-[23.5rem] max-w-[min(calc(100vw-2rem),calc(var(--radix-popover-content-available-width,100vw)-0.5rem))] flex-col",
);

/** The shown tab: the emoji grid scrolls itself; the Icons content scrolls in the panel. */
const emojiPickerPanelVariants = cva("min-h-0 flex-1", {
  variants: {
    tab: {
      emojis: "flex flex-col",
      icons: "overflow-y-auto",
    },
  },
  defaultVariants: {
    tab: "emojis",
  },
});

/** The bottom tab row. */
const emojiPickerTabRowVariants = cva("border-t border-gray-200 px-2 dark:border-gray-800");

/**
 * Emoji and icon picker panel, for a toolbar popover: the category row, the emoji grid under its
 * section headings, and the bottom tabs Emojis and Icons. The caller renders the Icons tab
 * (`renderIcons`); without it only the emoji show. The emoji are the Unicode set (`emojiData`).
 */
export function EmojiPicker({
  onSelect,
  renderIcons,
  defaultTab = "emojis",
  onTabChange,
}: EmojiPickerProps) {
  const id = useId();
  const [tab, setTab] = useState<EmojiPickerTab>(defaultTab);

  if (!renderIcons) {
    return (
      <div className={emojiPickerVariants()}>
        <EmojiPickerGrid categories={EMOJI_CATEGORIES} onSelect={onSelect} />
      </div>
    );
  }

  const tabId = (value: EmojiPickerTab) => `${id}-tab-${value}`;
  const panelId = `${id}-panel`;
  const changeTab = (value: EmojiPickerTab) => {
    if (value === tab) return;
    setTab(value);
    onTabChange?.(value);
  };

  return (
    <div className={emojiPickerVariants()}>
      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(tab)}
        className={emojiPickerPanelVariants({ tab })}
      >
        {tab === "emojis" ? (
          <EmojiPickerGrid categories={EMOJI_CATEGORIES} onSelect={onSelect} />
        ) : (
          renderIcons()
        )}
      </div>
      <div className={emojiPickerTabRowVariants()}>
        <Tabs ariaLabel="Picker content">
          {TABS.map(({ value, label }) => (
            <Tab
              key={value}
              id={tabId(value)}
              size="md"
              selected={value === tab}
              aria-controls={panelId}
              onClick={() => changeTab(value)}
            >
              {label}
            </Tab>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
