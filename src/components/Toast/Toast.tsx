"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react";
import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import { toastIconVariants, toastVariants } from "./toastVariants";
import type { ToastAction, ToastTone } from "./types";

export interface ToastProps {
  id: string;
  /**
   * Content version; it increases when `update` replaces the content. A new revision restarts
   * the countdown and announces the toast again.
   */
  revision: number;
  tone: ToastTone;
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
  /** Time before the toast dismisses itself; `Infinity` disables it. */
  durationMs: number;
  /** Pauses the countdown, keeping the remaining time. */
  paused: boolean;
  /** Accessible name of the close button. */
  dismissLabel: string;
  /** Live region that receives a short-lived text copy, so screen readers announce the toast. */
  announcer: HTMLElement | null;
  onDismiss: (id: string) => void;
  /** Called when the toast unmounts while it contains focus, so focus is not lost. */
  onFocusLost: () => void;
}

/** Each tone has its own icon, so the meaning never depends on color alone. */
const toneIcons: Record<ToastTone, ReactElement> = {
  info: <Info aria-hidden="true" className={toastIconVariants({ tone: "info" })} />,
  success: <CircleCheck aria-hidden="true" className={toastIconVariants({ tone: "success" })} />,
  warning: <TriangleAlert aria-hidden="true" className={toastIconVariants({ tone: "warning" })} />,
  error: <CircleX aria-hidden="true" className={toastIconVariants({ tone: "error" })} />,
};

/** How long the announcement copy stays in the live region. */
const ANNOUNCE_MS = 1000;
/** Largest delay `setTimeout` accepts; longer values would fire immediately. */
const MAX_TIMEOUT_MS = 2_147_483_647;

/** One toast in the `ToastProvider` list. Rendered by the provider; use `useToast` to show one. */
export function Toast({
  id,
  revision,
  tone,
  title,
  description,
  action,
  durationMs,
  paused,
  dismissLabel,
  announcer,
  onDismiss,
  onFocusLost,
}: ToastProps) {
  const itemRef = useRef<HTMLLIElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const focusedRef = useRef<HTMLElement | null>(null);
  const remainingMsRef = useRef(durationMs);
  const countdownRevisionRef = useRef(revision);
  const [announcedRevision, setAnnouncedRevision] = useState<number | null>(null);

  // Count down only while not paused; a pause keeps the time that is left.
  useEffect(() => {
    if (countdownRevisionRef.current !== revision) {
      // `update` replaced the content: the new duration starts from the beginning.
      countdownRevisionRef.current = revision;
      remainingMsRef.current = durationMs;
    }
    if (paused || !Number.isFinite(remainingMsRef.current)) return;
    const startedAt = Date.now();
    const timer = window.setTimeout(
      () => onDismiss(id),
      Math.min(Math.max(0, remainingMsRef.current), MAX_TIMEOUT_MS),
    );
    return () => {
      window.clearTimeout(timer);
      remainingMsRef.current -= Date.now() - startedAt;
    };
  }, [paused, id, onDismiss, revision, durationMs]);

  // Each revision is copied into the live region for a moment, so it is announced once.
  useEffect(() => {
    const timer = window.setTimeout(() => setAnnouncedRevision(revision), ANNOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [revision]);

  // An update can remove the focused control (the action button); keep focus in the toast.
  useLayoutEffect(() => {
    const focused = focusedRef.current;
    if (focused === null || focused.isConnected) return;
    focusedRef.current = null;
    dismissRef.current?.focus();
  }, [revision]);

  // Layout cleanup runs before the item leaves the DOM, while it can still hold focus.
  useLayoutEffect(() => {
    const item = itemRef.current;
    return () => {
      if (item !== null && item.contains(document.activeElement)) onFocusLost();
    };
  }, [onFocusLost]);

  return (
    <li
      ref={itemRef}
      className={toastVariants({ tone })}
      onFocus={(event: FocusEvent<HTMLLIElement>) => {
        if (event.target instanceof HTMLElement) focusedRef.current = event.target;
      }}
      onBlur={(event: FocusEvent<HTMLLIElement>) => {
        // A removed element may report a blur; keep it, so the update effect can move focus.
        if (event.target instanceof HTMLElement && event.target.isConnected) {
          focusedRef.current = null;
        }
      }}
      onKeyDown={(event: KeyboardEvent<HTMLLIElement>) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onDismiss(id);
      }}
    >
      {toneIcons[tone]}
      <div className="min-w-0 flex-1">
        <Text as="p" variant="body-sm" weight="semibold">
          {title}
        </Text>
        {description ? (
          <Text as="div" variant="body-sm" tone="muted" className="mt-0.5">
            {description}
          </Text>
        ) : null}
        {action ? (
          <div className="mt-2">
            <Button
              type="button"
              variant="secondary"
              size="xs"
              onClick={() => {
                action.onAction();
                onDismiss(id);
              }}
            >
              {action.label}
            </Button>
          </div>
        ) : null}
      </div>
      <Button
        ref={dismissRef}
        type="button"
        variant="icon-ghost"
        size="xs"
        aria-label={dismissLabel}
        title={dismissLabel}
        onClick={() => onDismiss(id)}
      >
        <X aria-hidden="true" size={14} />
      </Button>
      {announcer !== null && announcedRevision !== revision
        ? createPortal(
            // A new key per revision re-inserts the copy, so the live region announces it.
            <p key={revision}>
              {title}
              {description ? <> {description}</> : null}
            </p>,
            announcer,
          )
        : null}
    </li>
  );
}
