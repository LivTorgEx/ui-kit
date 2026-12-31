"use client";

import type { Ref } from "react";
import { Panel } from "../components/Panel/Panel";
import { StatusDot, type StatusTone } from "../components/StatusDot/StatusDot";
import { Text, type TextTone } from "../components/Text/Text";
import type { MascotLabels } from "./engine/types";
import type { MascotBubbleKind, MascotBubbleView } from "./engine/uiStore";
import {
  mascotBubbleVariants,
  mascotPanelBodyVariants,
  mascotPanelHeaderVariants,
} from "./mascotVariants";

export interface MascotSpeechBubbleProps {
  bubble: MascotBubbleView;
  labels: MascotLabels;
  ref?: Ref<HTMLDivElement>;
}

const STATUS_TONE: Record<MascotBubbleKind, StatusTone> = {
  speech: "positive",
  thought: "info",
  standby: "neutral",
  alert: "negative",
};

const TEXT_TONE: Record<MascotBubbleKind, TextTone> = {
  speech: "default",
  thought: "muted",
  standby: "muted",
  alert: "negative",
};

function statusLabel(kind: MascotBubbleKind, labels: MascotLabels): string {
  switch (kind) {
    case "speech":
      return labels.speech;
    case "thought":
      return labels.thought;
    case "standby":
      return labels.standby;
    case "alert":
      return labels.alert;
  }
}

/** Terminal-style line above the mascot (free mode): a status header and the message. */
export function MascotSpeechBubble({ bubble, labels, ref }: MascotSpeechBubbleProps) {
  const live = bubble.kind === "speech" || bubble.kind === "alert";
  return (
    <div ref={ref} role="status" aria-live="polite" className={mascotBubbleVariants()}>
      <Panel padding="none">
        <div className={mascotPanelBodyVariants()}>
          <div className={mascotPanelHeaderVariants()}>
            <StatusDot
              tone={STATUS_TONE[bubble.kind]}
              label={statusLabel(bubble.kind, labels)}
              size="sm"
              pulse={live}
            />
            <Text as="span" variant="label" tone="subtle" aria-hidden="true">
              {">_"}
            </Text>
          </div>
          <Text as="p" variant="body-sm" tone={TEXT_TONE[bubble.kind]}>
            {bubble.kind === "thought" ? `${bubble.text}…` : bubble.text}
          </Text>
        </div>
      </Panel>
    </div>
  );
}
