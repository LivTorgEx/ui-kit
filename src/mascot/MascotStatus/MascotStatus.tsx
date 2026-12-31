"use client";

import type { ReactNode } from "react";
import { CirclePause, WifiOff } from "lucide-react";
import { Button } from "../../components/Button/Button";
import { ChatToolStatusLine } from "../../components/ChatMessage/ChatToolStatusLine";
import type { ChatToolStatus } from "../../components/ChatMessage/chatMessageTypes";
import { Spinner } from "../../components/Spinner/Spinner";
import { mascotSurfaceVariants } from "../MascotSurface/mascotSurfaceVariants";
import {
  mascotStatusActionsVariants,
  mascotStatusIconVariants,
  mascotStatusLabelVariants,
  mascotStatusLinesVariants,
  mascotStatusMainVariants,
  mascotStatusRowVariants,
  mascotStatusStepVariants,
} from "./mascotStatusVariants";

/**
 * `working`: the assistant thinks or runs a tool. `waiting`: it waits for the user (a confirm
 * card). `executing`: a confirmed action runs. `reconnecting`: the connection is back soon.
 */
export type MascotStatusState = "working" | "waiting" | "executing" | "reconnecting";

/** One of the last tool lines under the status. */
export interface MascotStatusLine {
  id: string;
  status: ChatToolStatus;
  text: ReactNode;
}

export interface MascotStatusLabels {
  stop: string;
  /** The step count, for example "Step 4". */
  step: (count: number) => string;
}

const DEFAULT_MASCOT_STATUS_LABELS: MascotStatusLabels = {
  stop: "Stop",
  step: (count) => `Step ${count}`,
};

export interface MascotStatusProps {
  state: MascotStatusState;
  /** What runs, for example "Draw trendline · HYPE-USDT 1h" or "Waiting for your confirm". */
  label: ReactNode;
  /** Tool calls so far; null shows no count. */
  step: number | null;
  /** The last tool lines; `[]` keeps the status to one line. */
  lines: readonly MascotStatusLine[];
  /** Shows Stop. */
  onStop?: () => void;
  /** Stop shows but cannot be pressed, for example while a confirmed action runs. */
  stopDisabled?: boolean;
  /** Controls under the status row, such as the Back, Next and End of a tour stop. */
  actions?: ReactNode;
  labels?: Partial<MascotStatusLabels>;
}

function statusIcon(state: MascotStatusState): ReactNode {
  switch (state) {
    case "working":
    case "executing":
      return <Spinner size="sm" />;
    case "waiting":
      return <CirclePause />;
    case "reconnecting":
      return <WifiOff />;
  }
}

/**
 * The run status in the assistant's column: an icon for the state, the label, "Step N" and
 * Stop on one row; the app's `actions` under it; then the last tool lines (a spinner, a check
 * or a cross each). It announces nothing itself: the column's status region does. The column
 * clips the tool lines first when its room is short. Square corners.
 */
export function MascotStatus({
  state,
  label,
  step,
  lines,
  onStop,
  stopDisabled = false,
  actions,
  labels,
}: MascotStatusProps) {
  const text: MascotStatusLabels = { ...DEFAULT_MASCOT_STATUS_LABELS, ...labels };
  const hasActions = actions !== undefined && actions !== null && actions !== false;
  return (
    <div className={mascotSurfaceVariants({ tone: "plain" })} data-mascot-status="">
      <div className={mascotStatusMainVariants()} data-mascot-status-main="">
        <div className={mascotStatusRowVariants()}>
          <span aria-hidden="true" className={mascotStatusIconVariants({ state })}>
            {statusIcon(state)}
          </span>
          <span className={mascotStatusLabelVariants()}>{label}</span>
          {step === null ? null : (
            <span className={mascotStatusStepVariants()}>{text.step(step)}</span>
          )}
          {onStop === undefined ? null : (
            <Button
              type="button"
              variant="secondary"
              size="2xs"
              disabled={stopDisabled}
              onClick={onStop}
            >
              {text.stop}
            </Button>
          )}
        </div>
        {hasActions ? <div className={mascotStatusActionsVariants()}>{actions}</div> : null}
      </div>
      {lines.length === 0 ? null : (
        <ul className={mascotStatusLinesVariants()}>
          {lines.map((line) => (
            <li key={line.id} className="min-w-0">
              <ChatToolStatusLine status={line.status}>{line.text}</ChatToolStatusLine>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
