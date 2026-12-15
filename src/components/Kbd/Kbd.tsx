import type { ReactNode } from "react";
import { kbdVariants } from "./kbdVariants";

export interface KbdProps {
  /** The key as printed on the keyboard, for example "K", "Esc" or "Ctrl". */
  children: ReactNode;
}

/**
 * One keyboard key (`<kbd>`) for shortcut hints. Write a combination as separate keys, for
 * example `<Kbd>Ctrl</Kbd> <Kbd>K</Kbd>`.
 */
export function Kbd({ children }: KbdProps) {
  return <kbd className={kbdVariants()}>{children}</kbd>;
}
