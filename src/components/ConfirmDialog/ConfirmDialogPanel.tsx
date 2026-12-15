"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Alert } from "../Alert/Alert";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { DialogActions } from "../Dialog/DialogActions";
import { TextField } from "../Field/TextField";
import { TextareaField } from "../Field/TextareaField";
import { LoadingButton } from "../LoadingButton/LoadingButton";
import { Text } from "../Text/Text";
import type { ConfirmDialogInput, ConfirmDialogProps } from "./types";

export type ConfirmDialogPanelProps = Omit<ConfirmDialogProps, "open">;

/** Internal: the open `ConfirmDialog`. It mounts on open, so its state starts fresh each time. */
export function ConfirmDialogPanel({
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  intent = "default",
  loading = false,
  requireText,
  reason,
  error,
  initialFocus = "cancel",
  secondaryAction,
  onConfirm,
  onCancel,
}: ConfirmDialogPanelProps) {
  const formId = useId();
  const descriptionId = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [typedText, setTypedText] = useState("");
  const [reasonText, setReasonText] = useState("");
  const [pending, setPending] = useState(false);

  const busy = loading || pending;
  const trimmedReason = reasonText.trim();
  const inputComplete =
    (requireText === undefined || typedText === requireText.value) &&
    (reason === undefined || !reason.required || trimmedReason !== "");
  const canConfirm = !busy && inputComplete;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canConfirm) return;
    const input: ConfirmDialogInput =
      reason !== undefined && trimmedReason !== "" ? { reason: trimmedReason } : {};
    const result = onConfirm(input);
    if (!(result instanceof Promise)) return;
    setPending(true);
    // A rejection keeps the dialog open; the caller explains it through `error`.
    result.then(
      () => setPending(false),
      () => setPending(false),
    );
  };

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next && !busy) onCancel();
      }}
      title={title}
      role="alertdialog"
      ariaDescribedBy={description ? descriptionId : undefined}
      initialFocusRef={initialFocus === "confirm" && inputComplete ? confirmRef : cancelRef}
      restoreFocus
      actions={
        <DialogActions className="flex-wrap">
          {secondaryAction ? (
            <div className="mr-auto flex items-center gap-2">{secondaryAction}</div>
          ) : null}
          <Button
            ref={cancelRef}
            type="button"
            variant="secondary"
            size="xs"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelText}
          </Button>
          <LoadingButton
            ref={confirmRef}
            type="submit"
            form={formId}
            variant={intent === "danger" ? "danger" : "primary"}
            size="xs"
            loading={busy}
            disabled={!inputComplete}
          >
            {confirmText}
          </LoadingButton>
        </DialogActions>
      }
    >
      <form id={formId} noValidate onSubmit={submit} className="flex flex-col gap-4">
        {description ? (
          <Text as="div" id={descriptionId} variant="body-sm" tone="muted">
            {description}
          </Text>
        ) : null}
        {requireText ? (
          <TextField
            label={requireText.label}
            value={typedText}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setTypedText(event.target.value)}
            fieldSize="sm"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            readOnly={busy}
          />
        ) : null}
        {reason ? (
          <TextareaField
            label={reason.label}
            value={reasonText}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
              setReasonText(event.target.value)
            }
            maxLength={reason.maxLength}
            required={reason.required}
            rows={3}
            fieldSize="sm"
            readOnly={busy}
          />
        ) : null}
        {error ? (
          <Alert variant="error" role="alert">
            {error}
          </Alert>
        ) : null}
      </form>
    </Dialog>
  );
}
