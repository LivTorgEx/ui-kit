import type { ReactNode } from "react";
import {
  statusDotFrameVariants,
  statusDotLabelVariants,
  statusDotPulseVariants,
  statusDotVariants,
} from "./statusDotVariants";

export type StatusTone = "positive" | "warning" | "negative" | "info" | "neutral";
export type StatusDotSize = "sm" | "md";

export interface StatusDotProps {
  tone: StatusTone;
  /** Status text. It always carries the meaning; the dot color only supports it. */
  label: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Animated halo for live states; it respects reduced motion. */
  pulse?: boolean;
  size?: StatusDotSize;
}

/** Colored dot with a status label. The dot is decorative (`aria-hidden`). */
export function StatusDot({
  tone,
  label,
  hideLabel = false,
  pulse = false,
  size = "md",
}: StatusDotProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className={statusDotFrameVariants({ size })}>
        {pulse ? <span className={statusDotPulseVariants({ tone })} /> : null}
        <span className={statusDotVariants({ tone })} />
      </span>
      <span className={statusDotLabelVariants({ size, hidden: hideLabel })}>{label}</span>
    </span>
  );
}
