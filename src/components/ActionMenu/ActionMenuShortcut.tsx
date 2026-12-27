import { Kbd } from "../Kbd/Kbd";
import { actionMenuShortcutVariants } from "./actionMenuVariants";

export interface ActionMenuShortcutProps {
  /** The shortcut's keys, from `shortcutKeys`. */
  keys: readonly string[];
}

/**
 * The shortcut at a row's end, one `Kbd` per key. Hidden from assistive technology: the row
 * carries the keys in `aria-keyshortcuts`.
 */
export function ActionMenuShortcut({ keys }: ActionMenuShortcutProps) {
  return (
    <span aria-hidden="true" className={actionMenuShortcutVariants()}>
      {keys.map((key, index) => (
        <Kbd key={`${index}-${key}`}>{key}</Kbd>
      ))}
    </span>
  );
}
