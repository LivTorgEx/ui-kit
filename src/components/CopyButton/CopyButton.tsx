"use client";

import { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import {
  copyButtonIconVariants,
  copyButtonValueVariants,
  copyButtonVariants,
} from "./copyButtonVariants";

export type CopyButtonSize = "xs" | "sm";
export type CopyButtonTruncate = "end" | "middle";

export interface CopyButtonProps {
  /** Text written to the clipboard. */
  value: string;
  /** Accessible name of the button (and its tooltip when the value is hidden). */
  label?: string;
  /** Announced after a successful copy. */
  copiedLabel?: string;
  /** Announced when the clipboard is unavailable or refuses the write. */
  failedLabel?: string;
  /** Shows the value as the button text. */
  showValue?: boolean;
  /** With `showValue`: cut the end with an ellipsis, or keep the start and end (`abcd…wxyz`). */
  truncate?: CopyButtonTruncate;
  size?: CopyButtonSize;
  onCopied?: () => void;
}

type CopyStatus = "idle" | "copied" | "failed";

/** How long the check (or failure) icon stays visible. */
const FEEDBACK_MS = 1500;
/** Values up to this length are shown in full even with `truncate="middle"`. */
const MIDDLE_TRUNCATE_MIN_LENGTH = 12;

function truncateMiddle(value: string): string {
  if (value.length <= MIDDLE_TRUNCATE_MIN_LENGTH) return value;
  return `${value.slice(0, 4)}…${value.slice(-4)}`;
}

/**
 * Copies `value` with the Clipboard API (needs a secure context: https or localhost). A
 * visually hidden `role="status"` announces the result.
 */
export function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied",
  failedLabel = "Copy failed",
  showValue = false,
  truncate,
  size = "xs",
  onCopied,
}: CopyButtonProps) {
  const [feedback, setFeedback] = useState<{ status: CopyStatus; attempt: number }>({
    status: "idle",
    attempt: 0,
  });

  useEffect(() => {
    if (feedback.status === "idle") return;
    const timer = window.setTimeout(
      () => setFeedback((current) => ({ ...current, status: "idle" })),
      FEEDBACK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const copy = async () => {
    let status: CopyStatus = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      status = "failed";
    }
    setFeedback((current) => ({ status, attempt: current.attempt + 1 }));
    if (status === "copied") onCopied?.();
  };

  const iconClassName = copyButtonIconVariants({ size, status: feedback.status });
  const displayValue = truncate === "middle" ? truncateMiddle(value) : value;

  return (
    <span className="inline-flex min-w-0 max-w-full items-center">
      <button
        type="button"
        aria-label={showValue ? undefined : label}
        title={showValue ? value : label}
        onClick={() => void copy()}
        className={copyButtonVariants({ size, withValue: showValue })}
      >
        {showValue ? (
          <>
            <span className="sr-only">{label} </span>
            <span className={copyButtonValueVariants({ truncate: truncate ?? "none" })}>
              {displayValue}
            </span>
          </>
        ) : null}
        {feedback.status === "copied" ? (
          <Check aria-hidden="true" className={iconClassName} />
        ) : feedback.status === "failed" ? (
          <X aria-hidden="true" className={iconClassName} />
        ) : (
          <Copy aria-hidden="true" className={iconClassName} />
        )}
      </button>
      <span role="status" className="sr-only">
        {feedback.status === "copied"
          ? copiedLabel
          : feedback.status === "failed"
            ? failedLabel
            : ""}
      </span>
    </span>
  );
}
