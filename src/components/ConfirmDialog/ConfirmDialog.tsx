"use client";

import { ConfirmDialogPanel } from "./ConfirmDialogPanel";
import type { ConfirmDialogProps } from "./types";

export type {
  ConfirmDialogInitialFocus,
  ConfirmDialogInput,
  ConfirmDialogIntent,
  ConfirmDialogProps,
  ConfirmDialogReason,
  ConfirmDialogRequireText,
} from "./types";

/**
 * Confirmation dialog on the kit `Dialog` (native modal `<dialog>`): `role="alertdialog"`, focus
 * stays inside while it is open and returns to the previously focused element when it closes.
 * Optional type-to-confirm and reason fields; an async `onConfirm` keeps it open and pending.
 */
export function ConfirmDialog({ open, ...props }: ConfirmDialogProps) {
  // The panel mounts on every open, so typed text, reason and pending state start empty.
  return open ? <ConfirmDialogPanel {...props} /> : null;
}
