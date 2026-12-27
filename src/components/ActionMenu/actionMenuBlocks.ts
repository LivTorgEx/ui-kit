import type { ActionMenuEntry, ActionMenuRadioItem } from "./actionMenuTypes";

/**
 * The rows of one menu level as rendered: single entries, and each run of consecutive radio rows
 * as one group, labelled by the `label` entry right before it.
 */
export type ActionMenuBlock =
  | { kind: "entry"; entry: ActionMenuEntry }
  | { kind: "radios"; id: string; labelEntryId: string | null; entries: ActionMenuRadioItem[] };

export function actionMenuBlocks(items: readonly ActionMenuEntry[]): ActionMenuBlock[] {
  const blocks: ActionMenuBlock[] = [];
  items.forEach((item, index) => {
    if (item.kind !== "radio") {
      blocks.push({ kind: "entry", entry: item });
      return;
    }
    const last = blocks[blocks.length - 1];
    if (last !== undefined && last.kind === "radios") {
      last.entries.push(item);
      return;
    }
    const previous = index > 0 ? items[index - 1] : undefined;
    blocks.push({
      kind: "radios",
      id: item.id,
      labelEntryId: previous !== undefined && previous.kind === "label" ? previous.id : null,
      entries: [item],
    });
  });
  return blocks;
}

/** The menu level has checkbox or radio rows, so every row keeps the check column. */
export function hasCheckColumn(items: readonly ActionMenuEntry[]): boolean {
  return items.some((item) => item.kind === "checkbox" || item.kind === "radio");
}
