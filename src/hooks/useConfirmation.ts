"use client";

import { useContext } from "react";
import { ConfirmationContext } from "../context/ConfirmationContext";
import type { ConfirmDialogIntent, ConfirmDialogProps } from "../components/ConfirmDialog/types";

/** Dialog content of the object form of `confirm`. */
export type ConfirmationRequest = Pick<
  ConfirmDialogProps,
  | "title"
  | "description"
  | "intent"
  | "confirmText"
  | "cancelText"
  | "initialFocus"
  | "requireText"
  | "reason"
>;

export interface ConfirmationResult {
  confirmed: boolean;
  /** Trimmed reason when the request has a `reason` field and the user filled it in. */
  reason?: string;
}

/** Options of the positional form of `confirm`. */
export interface ConfirmationOptions {
  intent?: ConfirmDialogIntent;
  confirmText?: string;
  cancelText?: string;
}

/**
 * Opens the shared `ConfirmDialog` and resolves when the user answers.
 * - Object form: resolves `{ confirmed, reason }`.
 * - Positional form `(title, description, options)`: resolves `true` when confirmed.
 */
export interface ConfirmationFn {
  (request: ConfirmationRequest): Promise<ConfirmationResult>;
  (title: string, description?: string, options?: ConfirmationOptions): Promise<boolean>;
}

export function useConfirmation(): ConfirmationFn {
  const confirm = useContext(ConfirmationContext);
  if (!confirm) {
    throw new Error("useConfirmation must be used within a ConfirmationProvider");
  }
  return confirm;
}
