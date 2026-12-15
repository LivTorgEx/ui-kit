import type { ReactNode } from "react";

export type ConfirmDialogIntent = "default" | "danger";

/** Button that has focus when the dialog opens. */
export type ConfirmDialogInitialFocus = "cancel" | "confirm";

/** Type to confirm: the confirm button stays disabled until the field matches `value` exactly. */
export interface ConfirmDialogRequireText {
  value: string;
  /** Field label that says what to type, for example `Type "delete 3 records" to confirm`. */
  label: string;
}

/** Free-text reason field; its trimmed text reaches `onConfirm`. */
export interface ConfirmDialogReason {
  /** Keeps the confirm button disabled until the reason has text. */
  required: boolean;
  label: string;
  maxLength: number;
}

export interface ConfirmDialogInput {
  /** Trimmed reason. Absent when the dialog has no reason field or the field is empty. */
  reason?: string;
}

export interface ConfirmDialogProps {
  open: boolean;
  /** A question that names the action, for example "Delete this record?". */
  title: string;
  /** Consequences of the action. Rendered in the dialog body and linked as its description. */
  description?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  intent?: ConfirmDialogIntent;
  /** Shows the confirm button as pending and blocks closing, as a pending `onConfirm` does. */
  loading?: boolean;
  requireText?: ConfirmDialogRequireText;
  reason?: ConfirmDialogReason;
  /** Why the last attempt failed. Shown inside the dialog, which stays open. */
  error?: ReactNode;
  /**
   * Button focused when the dialog opens. Defaults to `"cancel"`. A confirm button that is still
   * disabled (type to confirm, required reason) falls back to cancel.
   */
  initialFocus?: ConfirmDialogInitialFocus;
  /** Extra action shown at the start of the button row, for example a related safer action. */
  secondaryAction?: ReactNode;
  /**
   * Runs on confirm. When it returns a promise, the dialog stays open and pending until the
   * promise settles; close it by setting `open` to `false` after success. On rejection it stays
   * open, so pass the reason through `error`.
   */
  onConfirm: (input: ConfirmDialogInput) => void | Promise<void>;
  /** Cancel button, close button, Esc, or a click outside the dialog. Ignored while pending. */
  onCancel: () => void;
}
