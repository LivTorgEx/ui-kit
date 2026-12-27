/**
 * The keys of a shortcut written as keys joined by "+" ("Alt+I", "Ctrl + Alt + Q"). A "+" that
 * is the key itself comes last, as in "Ctrl++".
 */
export function shortcutKeys(shortcut: string): string[] {
  const trimmed = shortcut.trim();
  const keys = trimmed
    .split("+")
    .map((key) => key.trim())
    .filter((key) => key !== "");
  if (trimmed === "+" || /\+\s*\+$/.test(trimmed)) keys.push("+");
  return keys;
}

/** Display names that differ from the key names `aria-keyshortcuts` uses. */
const ARIA_KEY_NAMES: Readonly<Partial<Record<string, string>>> = {
  ctrl: "Control",
  control: "Control",
  cmd: "Meta",
  command: "Meta",
  "⌘": "Meta",
  meta: "Meta",
  option: "Alt",
  "⌥": "Alt",
  alt: "Alt",
  shift: "Shift",
  esc: "Escape",
  del: "Delete",
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  "+": "Plus",
};

/** The `aria-keyshortcuts` value of a shortcut, for example "Control+Alt+Q". */
export function ariaKeyShortcuts(keys: readonly string[]): string {
  return keys.map((key) => ARIA_KEY_NAMES[key.toLowerCase()] ?? key).join("+");
}
