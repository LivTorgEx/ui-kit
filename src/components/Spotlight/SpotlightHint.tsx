"use client";

import { type KeyboardEvent, type ReactNode, type Ref } from "react";
import { X } from "lucide-react";

import { Button } from "../Button/Button";
import { Text } from "../Text/Text";
import {
  spotlightHintActionsVariants,
  spotlightHintEndVariants,
  spotlightHintHeaderVariants,
  spotlightHintVariants,
} from "./spotlightVariants";

export interface SpotlightLabels {
  /** Accessible name of the hint bubble. */
  region: string;
  next: string;
  back: string;
  done: string;
  /** Leaves a tour before its last stop. */
  end: string;
  close: string;
}

export interface SpotlightHintProps {
  ref?: Ref<HTMLElement>;
  step: ReactNode;
  hint: ReactNode;
  onNext: (() => void) | undefined;
  onBack: (() => void) | undefined;
  onDone: (() => void) | undefined;
  onEnd: (() => void) | undefined;
  onClose: (() => void) | undefined;
  labels: SpotlightLabels;
}

/**
 * The bubble beside the ring: the step label, the hint (announced politely when it changes),
 * and End, Back, Next, Done and close buttons for the handlers given. Escape inside it closes it
 * when `onClose` is given, and is then not passed on to the window under it.
 */
export function SpotlightHint({
  ref,
  step,
  hint,
  onNext,
  onBack,
  onDone,
  onEnd,
  onClose,
  labels,
}: SpotlightHintProps) {
  const hasStep = step !== undefined && step !== null;
  const hasHint = hint !== undefined && hint !== null;
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape" || event.defaultPrevented || onClose === undefined) return;
    event.preventDefault();
    onClose();
  };

  return (
    <section
      ref={ref}
      aria-label={labels.region}
      className={spotlightHintVariants()}
      onKeyDown={handleKeyDown}
    >
      {hasStep || onClose !== undefined ? (
        <div className={spotlightHintHeaderVariants()}>
          {hasStep ? (
            <Text as="span" variant="caption" tone="muted" weight="semibold">
              {step}
            </Text>
          ) : (
            <span />
          )}
          {onClose === undefined ? null : (
            <Button
              type="button"
              variant="icon-ghost"
              size="2xs"
              aria-label={labels.close}
              onClick={onClose}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      ) : null}
      <div aria-live="polite">
        {hasHint ? (
          <Text as="div" variant="body-sm">
            {hint}
          </Text>
        ) : null}
      </div>
      {onNext !== undefined ||
      onBack !== undefined ||
      onDone !== undefined ||
      onEnd !== undefined ? (
        <div className={spotlightHintActionsVariants()}>
          {onEnd === undefined ? null : (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className={spotlightHintEndVariants()}
              onClick={onEnd}
            >
              {labels.end}
            </Button>
          )}
          {onBack === undefined ? null : (
            <Button type="button" variant="secondary" size="sm" onClick={onBack}>
              {labels.back}
            </Button>
          )}
          {onNext === undefined ? null : (
            <Button
              type="button"
              variant={onDone === undefined ? "primary" : "secondary"}
              size="sm"
              onClick={onNext}
            >
              {labels.next}
            </Button>
          )}
          {onDone === undefined ? null : (
            <Button type="button" variant="primary" size="sm" onClick={onDone}>
              {labels.done}
            </Button>
          )}
        </div>
      ) : null}
    </section>
  );
}
