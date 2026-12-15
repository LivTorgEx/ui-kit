import type { ReactNode } from "react";

export type ToastTone = "info" | "success" | "warning" | "error";

export interface ToastAction {
  label: string;
  onAction: () => void;
}

export interface ToastOptions {
  /** Defaults to `"info"`. */
  tone?: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  /** Optional button inside the toast; the toast closes after `onAction`. */
  action?: ToastAction;
  /**
   * Time on screen before it closes by itself: 8000 ms for errors, 5000 ms otherwise. The timer
   * pauses while the pointer is over the toasts or focus is inside them. `Infinity` keeps the
   * toast until it is dismissed.
   */
  durationMs?: number;
}

export interface ToastApi {
  /** Shows a toast and returns its id. */
  show(options: ToastOptions): string;
  success(title: ReactNode, description?: ReactNode): string;
  error(title: ReactNode, description?: ReactNode): string;
  /**
   * Replaces the content of a toast that is open or waiting to show: tone, title, description,
   * action and duration, with the same defaults as `show`. The toast keeps its place, its
   * countdown restarts with the new duration, and screen readers announce the new content. Does
   * nothing after the toast has closed, so a pending toast that must stay until it is updated
   * should use `durationMs: Infinity`.
   */
  update(id: string, options: ToastOptions): void;
  dismiss(id: string): void;
}
