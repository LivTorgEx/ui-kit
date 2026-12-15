/** A parsed `useHotkey` combination. */
export interface Hotkey {
  /** Lower-case `KeyboardEvent.key` value, for example "k", "?", "escape" or "arrowdown". */
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  /** Cmd on Apple platforms, Ctrl elsewhere. */
  mod: boolean;
}

const KEY_ALIASES: Readonly<Record<string, string>> = {
  esc: "escape",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
};

/**
 * Parses a combination such as "mod+k", "shift+?", "/", "j" or "escape": modifiers (`mod`,
 * `ctrl`, `meta`, `alt`, `shift`) joined to one key with "+", case-insensitive.
 */
export function parseHotkey(combo: string): Hotkey {
  const parts = combo
    .toLowerCase()
    .split("+")
    .map((part) => part.trim());
  const key = parts.pop() ?? "";
  const modifiers = new Set(parts);
  return {
    key: KEY_ALIASES[key] ?? key,
    ctrl: modifiers.has("ctrl") || modifiers.has("control"),
    meta: modifiers.has("meta") || modifiers.has("cmd"),
    alt: modifiers.has("alt") || modifiers.has("option"),
    shift: modifiers.has("shift"),
    mod: modifiers.has("mod"),
  };
}

/** Apple platforms use Cmd where others use Ctrl. */
export function isApplePlatform(): boolean {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

/** The physical key (`KeyboardEvent.code`) of a Latin letter or digit, for non-Latin layouts. */
function physicalCode(key: string): string | null {
  if (/^[a-z]$/.test(key)) return `Key${key.toUpperCase()}`;
  if (/^[0-9]$/.test(key)) return `Digit${key}`;
  return null;
}

/**
 * Whether `event` is the combination. Modifiers must match exactly, except that Shift is ignored
 * for symbols that already need it on most layouts ("?" or "!"). On a non-Latin layout a letter
 * or digit also matches by its physical key, so "mod+k" works with any layout.
 */
export function matchesHotkey(event: KeyboardEvent, hotkey: Hotkey, apple: boolean): boolean {
  const ctrl = hotkey.ctrl || (hotkey.mod && !apple);
  const meta = hotkey.meta || (hotkey.mod && apple);
  if (event.ctrlKey !== ctrl || event.metaKey !== meta || event.altKey !== hotkey.alt) {
    return false;
  }

  // A character with no case ("?", "/", "1") carries its own Shift state.
  const caseless = hotkey.key.length === 1 && hotkey.key.toLowerCase() === hotkey.key.toUpperCase();
  if (caseless ? hotkey.shift && !event.shiftKey : event.shiftKey !== hotkey.shift) return false;

  const pressed = event.key.toLowerCase();
  if (pressed === hotkey.key) return true;

  const code = physicalCode(hotkey.key);
  const latin = pressed.length === 1 && pressed.charCodeAt(0) < 128;
  return code !== null && !latin && event.code === code;
}

const NON_TEXT_INPUT_TYPES: ReadonlySet<string> = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

/** Whether the event target takes typed text: a text input, textarea, select or editable content. */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return true;
  return target instanceof HTMLInputElement && !NON_TEXT_INPUT_TYPES.has(target.type);
}
