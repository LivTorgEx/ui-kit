"use client";

import { useEffect, useEffectEvent } from "react";
import { isApplePlatform, isTextEntryTarget, matchesHotkey, parseHotkey } from "../utils/hotkey";

export interface UseHotkeyOptions {
  /** Listens only while true. Defaults to true; pass false to turn single-key shortcuts off. */
  enabled?: boolean;
  /**
   * Also fires while focus is in a text field, select or editable content. Defaults to false,
   * so typing never triggers a shortcut; use it for modifier combinations such as "mod+k".
   */
  allowInInputs?: boolean;
}

/**
 * Calls `handler` when the key combination is pressed anywhere in the document (`keydown`).
 *
 * `combo` is one key with optional modifiers joined by "+": "mod+k" (Cmd on Apple platforms,
 * Ctrl elsewhere), "ctrl+enter", "shift+?", "/", "j", "escape". Letters and digits also match
 * by their physical key on non-Latin layouts. Events another handler already handled
 * (`defaultPrevented`) and IME composition are ignored. Call `event.preventDefault()` in the
 * handler to stop the browser's own action for the keys, such as Ctrl+K in the address bar.
 */
export function useHotkey(
  combo: string,
  handler: (event: KeyboardEvent) => void,
  { enabled = true, allowInInputs = false }: UseHotkeyOptions = {},
): void {
  const onHotkey = useEffectEvent((event: KeyboardEvent) => handler(event));

  useEffect(() => {
    if (!enabled) return;
    const hotkey = parseHotkey(combo);
    const apple = isApplePlatform();

    const listener = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (!allowInInputs && isTextEntryTarget(event.target)) return;
      if (!matchesHotkey(event, hotkey, apple)) return;
      onHotkey(event);
    };

    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, [combo, enabled, allowInInputs]);
}
