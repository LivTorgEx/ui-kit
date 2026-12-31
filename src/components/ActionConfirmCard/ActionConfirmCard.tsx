"use client";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  type ReactNode,
  type Ref,
} from "react";
import { Clock, ShieldQuestionMark, TriangleAlert } from "lucide-react";
import { Badge, type BadgeVariant } from "../Badge/Badge";
import { DescriptionList, type DescriptionListItem } from "../DescriptionList/DescriptionList";
import { LoadingButton } from "../LoadingButton/LoadingButton";
import { RelativeTime } from "../RelativeTime/RelativeTime";
import { attachRef } from "../Select/nativeSelect";
import {
  actionConfirmCardExpiryVariants,
  actionConfirmCardFooterVariants,
  actionConfirmCardIconVariants,
  actionConfirmCardMessageVariants,
  actionConfirmCardStatusVariants,
  actionConfirmCardSummaryVariants,
  actionConfirmCardTitleVariants,
  actionConfirmCardVariants,
  type ActionConfirmCardMessageTone,
} from "./actionConfirmCardVariants";
import { useSecondClock } from "./useSecondClock";

/**
 * `pending`: waiting for the user. `confirming` / `rejecting`: the choice is being sent or the
 * action is running (that button shows its loading state). The others are final: `unknown` when
 * the outcome cannot be known (the page that ran it closed), `cancelled` when the request was
 * stopped before the user answered.
 */
export type ActionConfirmCardStatus =
  | "pending"
  | "confirming"
  | "rejecting"
  | "confirmed"
  | "rejected"
  | "expired"
  | "failed"
  | "unknown"
  | "cancelled";

/** `danger`: a risky action (closing a position, cancelling every order), in rose. */
export type ActionConfirmCardIntent = "default" | "danger";

type ActionConfirmCardFinalStatus =
  | "confirmed"
  | "rejected"
  | "expired"
  | "failed"
  | "unknown"
  | "cancelled";

export interface ActionConfirmCardLabels {
  confirm: string;
  reject: string;
  confirmed: string;
  rejected: string;
  expired: string;
  failed: string;
  unknown: string;
  cancelled: string;
  /** Before a countdown: "Expires in" 4:59. */
  expiresIn: string;
  /** Before a relative time: "Expires" in 3 hours. */
  expires: string;
}

const DEFAULT_ACTION_CONFIRM_CARD_LABELS: ActionConfirmCardLabels = {
  confirm: "Confirm",
  reject: "Reject",
  confirmed: "Confirmed",
  rejected: "Rejected",
  expired: "Expired",
  failed: "Failed",
  unknown: "Outcome unknown",
  cancelled: "Cancelled",
  expiresIn: "Expires in",
  expires: "Expires",
};

export interface ActionConfirmCardProps {
  /** The action as a question, for example "Close BTC-USDT position?". */
  title: ReactNode;
  /** One or two sentences on what happens. */
  summary?: ReactNode;
  /** The action's values as label / value rows. */
  details?: readonly DescriptionListItem[];
  /**
   * What the action would change, below the details: for example the impact preview the same
   * action shows in its own dialog. Pair it with `confirmDisabled` until it has loaded.
   */
  preview?: ReactNode;
  /**
   * When the request lapses. While pending, the time left counts down (m:ss under an hour,
   * relative time further out); at zero the card shows `expired` and calls `onExpire`.
   */
  expiresAt?: Date;
  status?: ActionConfirmCardStatus;
  /**
   * Shown with a final status, for example why it failed (in rose), what to check when the
   * outcome is unknown (in amber), or the order id.
   */
  message?: ReactNode;
  intent?: ActionConfirmCardIntent;
  /**
   * Keeps Confirm and Reject disabled for this long after the card first shows, so a double
   * click or tap that opened it cannot land on a button. Default 0: armed at once. The delay
   * runs once per mounted card: give each action its own card with `key` set to the action id,
   * so a new action in the same place starts disarmed again.
   */
  armDelayMs?: number;
  /** Keeps Confirm disabled (Reject stays usable), for example while `preview` loads. */
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onReject: () => void;
  /**
   * Called once when `expiresAt` passes while pending; set `status="expired"` in it. A click on
   * Confirm or Reject after `expiresAt` (before the countdown shows it) calls this instead.
   */
  onExpire?: () => void;
  labels?: Partial<ActionConfirmCardLabels>;
  /**
   * Ref to the card's `<section>` (focusable with `tabIndex={-1}`), for example to move focus to
   * the card, never to Confirm.
   */
  ref?: Ref<HTMLElement>;
}

const STATUS_BADGES: Record<ActionConfirmCardFinalStatus, BadgeVariant> = {
  confirmed: "success",
  rejected: "neutral",
  expired: "neutral",
  failed: "critical",
  unknown: "warning",
  cancelled: "neutral",
};

/** The message tone of each final status: a failure in rose, an unknown outcome in amber. */
const STATUS_MESSAGE_TONES: Record<ActionConfirmCardFinalStatus, ActionConfirmCardMessageTone> = {
  confirmed: "muted",
  rejected: "muted",
  expired: "muted",
  failed: "error",
  unknown: "warning",
  cancelled: "muted",
};

/** Under an hour left the expiry counts down in m:ss; further out it is relative time. */
const COUNTDOWN_FROM_MS = 60 * 60 * 1000;

function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function finalStatus(status: ActionConfirmCardStatus): ActionConfirmCardFinalStatus | null {
  switch (status) {
    case "confirmed":
    case "rejected":
    case "expired":
    case "failed":
    case "unknown":
    case "cancelled":
      return status;
    case "pending":
    case "confirming":
    case "rejecting":
      return null;
  }
}

/**
 * A request from the assistant to run an action, waiting for the user: title, summary, details
 * rows, an optional preview, an optional expiry, and Reject and Confirm buttons with loading
 * states. Once the action ended (confirmed, rejected, expired, failed, unknown or cancelled,
 * with `message`) the buttons are disabled and a status badge shows, announced politely.
 * `intent="danger"` marks a risky action: rose accent and a rose Confirm button. The details
 * stack each label over its value, in two columns once the card is wide enough, so a narrow chat
 * panel never squeezes them. `armDelayMs` keeps both buttons disabled for a moment after the
 * card shows; `confirmDisabled` keeps Confirm disabled.
 *
 * A `<section>` named by the title; `aria-busy` while a choice is being sent. When a focused
 * button turns disabled (a choice, the expiry or a new `status`), focus moves to the card
 * instead of the page.
 */
export function ActionConfirmCard({
  title,
  summary,
  details,
  preview,
  expiresAt,
  status = "pending",
  message,
  intent = "default",
  armDelayMs = 0,
  confirmDisabled = false,
  onConfirm,
  onReject,
  onExpire,
  labels,
  ref,
}: ActionConfirmCardProps) {
  const text: ActionConfirmCardLabels = { ...DEFAULT_ACTION_CONFIRM_CARD_LABELS, ...labels };
  const titleId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const setSection = useCallback(
    (node: HTMLElement | null) => {
      if (node === null) return;
      sectionRef.current = node;
      const detach = attachRef(ref, node);
      return () => {
        detach();
        sectionRef.current = null;
      };
    },
    [ref],
  );
  const expiresMs = expiresAt?.getTime();
  const counting = status === "pending" && expiresMs !== undefined && Number.isFinite(expiresMs);
  const now = useSecondClock(counting);
  /** The `expiresMs` a click found already past: the clock ticks once a second at most. */
  const [lapsedAt, setLapsedAt] = useState<number | null>(null);
  const remaining = counting && expiresMs !== undefined ? expiresMs - now : null;
  const timedOut = remaining !== null && (remaining <= 0 || lapsedAt === expiresMs);
  const shown: ActionConfirmCardStatus = timedOut ? "expired" : status;
  const ended = finalStatus(shown);
  /** False until `armDelayMs` after the first show. */
  const [armed, setArmed] = useState(() => armDelayMs <= 0);
  const locked = shown !== "pending" || !armed;

  useEffect(() => {
    if (armed) return;
    const timer = window.setTimeout(() => setArmed(true), Math.max(0, armDelayMs));
    return () => window.clearTimeout(timer);
  }, [armed, armDelayMs]);

  const expire = useEffectEvent(() => onExpire?.());
  useEffect(() => {
    if (timedOut) expire();
  }, [timedOut]);

  // The real time at the click, not the last tick: a choice after the expiry expires the card.
  const choose = (handler: () => void) => {
    if (counting && expiresMs !== undefined && Date.now() >= expiresMs) {
      setLapsedAt(expiresMs);
      return;
    }
    handler();
  };

  // A button that turns disabled loses focus to the page: keep it in the card instead. A native
  // listener, because React drops the blur that its own DOM update causes.
  useEffect(() => {
    const section = sectionRef.current;
    if (section === null) return;
    const onFocusOut = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !target.disabled) return;
      if (event.relatedTarget !== null) return;
      queueMicrotask(() => {
        const focused = document.activeElement;
        if (!section.isConnected || (focused !== null && focused !== document.body)) return;
        section.focus({ preventScroll: true });
      });
    };
    section.addEventListener("focusout", onFocusOut);
    return () => section.removeEventListener("focusout", onFocusOut);
  }, []);

  return (
    <section
      ref={setSection}
      tabIndex={-1}
      aria-labelledby={titleId}
      aria-busy={shown === "confirming" || shown === "rejecting" || undefined}
      className={actionConfirmCardVariants({ intent })}
    >
      <div className="flex items-start gap-2">
        <span aria-hidden="true" className={actionConfirmCardIconVariants({ intent })}>
          {intent === "danger" ? <TriangleAlert /> : <ShieldQuestionMark />}
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={titleId} className={actionConfirmCardTitleVariants()}>
            {title}
          </h3>
          {summary ? <div className={actionConfirmCardSummaryVariants()}>{summary}</div> : null}
        </div>
      </div>
      {details && details.length > 0 ? (
        <div className="mt-3">
          <DescriptionList items={details} layout="stacked" columns={2} density="compact" />
        </div>
      ) : null}
      {preview ? <div className="mt-3 min-w-0">{preview}</div> : null}
      <div role="status" className={actionConfirmCardStatusVariants()}>
        {ended === null ? null : (
          <>
            <Badge variant={STATUS_BADGES[ended]}>{text[ended]}</Badge>
            {message ? (
              <span
                className={actionConfirmCardMessageVariants({ tone: STATUS_MESSAGE_TONES[ended] })}
              >
                {message}
              </span>
            ) : null}
          </>
        )}
      </div>
      <div className={actionConfirmCardFooterVariants()}>
        {remaining !== null && expiresAt !== undefined && !timedOut ? (
          <span className={actionConfirmCardExpiryVariants()}>
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {remaining < COUNTDOWN_FROM_MS ? (
              <span>
                {text.expiresIn}{" "}
                <time dateTime={expiresAt.toISOString()}>{formatCountdown(remaining)}</time>
              </span>
            ) : (
              <span>
                {text.expires} <RelativeTime value={expiresAt} />
              </span>
            )}
          </span>
        ) : null}
        <div className="ml-auto flex items-center gap-2">
          <LoadingButton
            type="button"
            variant="secondary"
            size="sm"
            loading={shown === "rejecting"}
            disabled={locked}
            onClick={() => choose(onReject)}
          >
            {text.reject}
          </LoadingButton>
          <LoadingButton
            type="button"
            variant={intent === "danger" ? "danger" : "primary"}
            size="sm"
            loading={shown === "confirming"}
            disabled={locked || confirmDisabled}
            onClick={() => choose(onConfirm)}
          >
            {text.confirm}
          </LoadingButton>
        </div>
      </div>
    </section>
  );
}
