import { Fragment, useId, type ReactElement, type ReactNode, type Ref } from "react";
import { CircleCheck, CircleMinus, CircleSlash, CircleX } from "lucide-react";
import { Badge, type BadgeVariant } from "../Badge/Badge";
import { Button } from "../Button/Button";
import {
  resultListHeaderVariants,
  resultListItemVariants,
  resultListItemsVariants,
  resultListLabelVariants,
  resultListMessageVariants,
  resultListSummaryVariants,
  resultListVariants,
} from "./resultListVariants";

/** What happened to one item of a bulk run. */
export type ResultListOutcome = "done" | "unchanged" | "skipped" | "failed";

/** The result of one item. */
export interface ResultListItem {
  id: string;
  /** The item, for example its name or a link to it. */
  label: ReactNode;
  outcome: ResultListOutcome;
  /** Why it was skipped or failed, or what changed. */
  message?: ReactNode;
}

export interface ResultListProps {
  /** One entry per item, in the order to show. */
  items: readonly ResultListItem[];
  /** Runs the action again for the failed items; the button shows while any item failed. */
  onRetryFailed?: () => void;
  retryLabel?: string;
  /**
   * The root, a group named by the summary ("4 done, 1 failed"). Focus it after a run to move
   * focus to the summary.
   */
  ref?: Ref<HTMLDivElement>;
}

interface OutcomeStyle {
  /** Badge text of an item. */
  label: string;
  /** Summary text after the count, for example "2 failed". */
  summary: string;
  variant: BadgeVariant;
  /** Each outcome has its own icon, so the meaning never depends on color alone. */
  icon: ReactElement;
}

/** Summary order. */
const OUTCOMES: readonly ResultListOutcome[] = ["done", "unchanged", "skipped", "failed"];

const outcomeStyles: Record<ResultListOutcome, OutcomeStyle> = {
  done: { label: "Done", summary: "done", variant: "success", icon: <CircleCheck /> },
  unchanged: {
    label: "Unchanged",
    summary: "unchanged",
    variant: "neutral",
    icon: <CircleMinus />,
  },
  skipped: { label: "Skipped", summary: "skipped", variant: "warning", icon: <CircleSlash /> },
  failed: { label: "Failed", summary: "failed", variant: "critical", icon: <CircleX /> },
};

/**
 * Per-item results of a bulk action: a summary with the count per outcome, an optional "Retry
 * failed" button, and the items as a list. Every outcome pairs an icon with its label.
 */
export function ResultList({
  items,
  onRetryFailed,
  retryLabel = "Retry failed",
  ref,
}: ResultListProps) {
  const summaryId = useId();
  const counts = new Map<ResultListOutcome, number>();
  for (const item of items) counts.set(item.outcome, (counts.get(item.outcome) ?? 0) + 1);
  const present = OUTCOMES.filter((outcome) => counts.has(outcome));

  return (
    <div
      ref={ref}
      role="group"
      aria-labelledby={summaryId}
      tabIndex={-1}
      className={resultListVariants()}
    >
      <div className={resultListHeaderVariants()}>
        <p id={summaryId} className={resultListSummaryVariants()}>
          {present.map((outcome, index) => {
            const style = outcomeStyles[outcome];
            return (
              <Fragment key={outcome}>
                {/* Read as "4 done, 1 failed"; the badges alone have no separator. */}
                {index > 0 ? <span className="sr-only">, </span> : null}
                <Badge variant={style.variant} icon={style.icon}>
                  {counts.get(outcome)} {style.summary}
                </Badge>
              </Fragment>
            );
          })}
        </p>
        {onRetryFailed && counts.has("failed") ? (
          <Button type="button" variant="secondary" size="xs" onClick={onRetryFailed}>
            {retryLabel}
          </Button>
        ) : null}
      </div>
      {/* `role="list"`: Safari drops list semantics from a list styled with `list-style: none`. */}
      <ul role="list" className={resultListItemsVariants()}>
        {items.map((item) => {
          const style = outcomeStyles[item.outcome];
          return (
            <li key={item.id} className={resultListItemVariants()}>
              <span className="w-28 shrink-0">
                <Badge variant={style.variant} icon={style.icon}>
                  {style.label}
                </Badge>
              </span>
              <div className="min-w-0 flex-1">
                <div className={resultListLabelVariants()}>{item.label}</div>
                {item.message ? (
                  <div className={resultListMessageVariants()}>{item.message}</div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
