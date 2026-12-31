"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "../Button/Button";
import { LoadingButton } from "../LoadingButton/LoadingButton";
import {
  inlineConfirmActionsVariants,
  inlineConfirmErrorVariants,
  inlineConfirmMessageVariants,
  inlineConfirmRowVariants,
  inlineConfirmVariants,
} from "./inlineConfirmVariants";

/** `danger`: a destructive action, such as deleting a chat, in rose. */
export type InlineConfirmIntent = "default" | "danger";

export interface InlineConfirmProps {
  /** The question, for example `Delete "Grid tips"?`. */
  message: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  intent?: InlineConfirmIntent;
  /** The confirmed action runs: Confirm shows its loading state and both buttons wait. */
  loading?: boolean;
  /** Why the confirmed action failed; the row stays so the user can try again or cancel. */
  error?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Asks to confirm an action in place of the row it is about, instead of a dialog that dims the
 * page: the question with Cancel and Confirm (rose with `intent="danger"`), and the error of a
 * failed try. A `group` named by the question. Focus starts on Cancel; Escape inside it cancels
 * and is not passed on.
 */
export function InlineConfirm({
  message,
  confirmLabel,
  cancelLabel,
  intent = "default",
  loading = false,
  error,
  onConfirm,
  onCancel,
}: InlineConfirmProps) {
  const messageId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    if (!loading) onCancel();
  };

  const hasError = error !== undefined && error !== null && error !== false;

  return (
    <div
      role="group"
      aria-labelledby={messageId}
      aria-busy={loading || undefined}
      className={inlineConfirmVariants({ intent })}
      onKeyDown={handleKeyDown}
    >
      <div className={inlineConfirmRowVariants()}>
        <span id={messageId} className={inlineConfirmMessageVariants()}>
          {message}
        </span>
        <div className={inlineConfirmActionsVariants()}>
          <Button
            ref={cancelRef}
            type="button"
            variant="secondary"
            size="2xs"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </Button>
          <LoadingButton
            type="button"
            variant={intent === "danger" ? "danger" : "primary"}
            size="2xs"
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </LoadingButton>
        </div>
      </div>
      {hasError ? (
        <div role="alert" className={inlineConfirmErrorVariants()}>
          {error}
        </div>
      ) : null}
    </div>
  );
}
