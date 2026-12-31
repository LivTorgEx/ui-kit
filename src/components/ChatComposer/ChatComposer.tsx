"use client";

import {
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { SendHorizontal, Square } from "lucide-react";
import { Button } from "../Button/Button";
import { LoadingButton } from "../LoadingButton/LoadingButton";
import { TextareaField } from "../Field/TextareaField";
import type { FieldVariant } from "../Field/_base";
import {
  chatComposerBarVariants,
  chatComposerCountVariants,
  chatComposerLeadingVariants,
  chatComposerTrailingVariants,
  chatComposerVariants,
} from "./chatComposerVariants";

export interface ChatComposerLabels {
  /** Accessible name of the text field. */
  message: string;
  send: string;
  stop: string;
}

const DEFAULT_CHAT_COMPOSER_LABELS: ChatComposerLabels = {
  message: "Message",
  send: "Send",
  stop: "Stop",
};

export interface ChatComposerProps {
  /** Called with the trimmed text on Send or Enter; never with empty text or while `busy`. */
  onSubmit: (text: string) => void;
  /** Controlled text; pair it with `onChange` and clear it in `onSubmit`. */
  value?: string;
  /** Initial text when uncontrolled; an uncontrolled composer clears itself after a send. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  /**
   * An answer is on its way: nothing can be sent. With `onStop` the Send button becomes Stop;
   * without it Send shows its loading state.
   */
  busy?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  /** Most characters; the count shows from 80% of it. */
  maxLength?: number;
  /**
   * Controls at the start of the bar under the field, such as a model picker or attach. The
   * composer is not a form: their buttons and Enter in their inputs never send.
   */
  leading?: ReactNode;
  /** Controls before the Send button; like `leading`, they never send. */
  trailing?: ReactNode;
  /** The field grows from `minRows` to `maxRows` lines, then scrolls. */
  minRows?: number;
  maxRows?: number;
  /** The field look; `trading` (default) follows the light and dark theme. */
  variant?: FieldVariant;
  /** A hairline above the composer, for the bottom of a chat surface. */
  divider?: boolean;
  /** Form name of the text field. */
  name?: string;
  labels?: Partial<ChatComposerLabels>;
  /** Ref to the `<textarea>`, for example to focus it when a panel opens. */
  ref?: Ref<HTMLTextAreaElement>;
}

/** From this share of `maxLength` the length hint shows. */
const COUNT_FROM = 0.8;

/**
 * The chat input: a `TextareaField` with `autoResize`, and a bar with `leading` and `trailing`
 * slots and the Send button (disabled while the text is empty). Enter sends and Shift+Enter
 * inserts a line break; an Enter that confirms an input-method composition (for example
 * Japanese or Chinese input) never sends. While `busy` the button becomes Stop (`onStop`).
 * Controlled (`value` / `onChange`) or uncontrolled (`defaultValue`). After a send, focus returns
 * to the field. It is not a `<form>`, so it also works inside one: only Send and Enter in the
 * field send.
 */
export function ChatComposer({
  onSubmit,
  value,
  defaultValue = "",
  onChange,
  placeholder,
  busy = false,
  onStop,
  disabled = false,
  maxLength,
  leading,
  trailing,
  minRows = 1,
  maxRows = 8,
  variant = "trading",
  divider = true,
  name,
  labels,
  ref,
}: ChatComposerProps) {
  const text: ChatComposerLabels = { ...DEFAULT_CHAT_COMPOSER_LABELS, ...labels };
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const countId = useId();
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : uncontrolledValue;
  const message = current.trim();
  const canSend = message !== "" && !busy && !disabled;
  const count =
    maxLength !== undefined && current.length >= maxLength * COUNT_FROM
      ? { length: current.length, max: maxLength }
      : null;

  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => textareaRef.current,
    [],
  );

  const change = (next: string) => {
    if (!controlled) setUncontrolledValue(next);
    onChange?.(next);
  };

  const submit = () => {
    if (!canSend) return;
    onSubmit(message);
    if (!controlled) change("");
    textareaRef.current?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.altKey) return;
    // An Enter that confirms a composition is the input method's (Safari reports keyCode 229).
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit();
  };

  // The Stop button goes away with `busy`: focus moves back to the field first.
  const stop = (handler: () => void) => {
    textareaRef.current?.focus();
    handler();
  };

  return (
    <div className={chatComposerVariants({ divider })}>
      <TextareaField
        ref={textareaRef}
        name={name}
        aria-label={text.message}
        aria-describedby={count === null ? undefined : countId}
        placeholder={placeholder}
        value={current}
        onChange={(event) => change(event.target.value)}
        onKeyDown={handleKeyDown}
        autoResize={{ minRows, maxRows }}
        maxLength={maxLength}
        disabled={disabled}
        variant={variant}
      />
      <div className={chatComposerBarVariants()}>
        <div className={chatComposerLeadingVariants()}>{leading}</div>
        {count === null ? null : (
          <span
            id={countId}
            className={chatComposerCountVariants({ full: count.length >= count.max })}
          >
            {count.length}/{count.max}
          </span>
        )}
        {trailing ? <div className={chatComposerTrailingVariants()}>{trailing}</div> : null}
        {busy && onStop ? (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="gap-1.5"
            onClick={() => stop(onStop)}
          >
            <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            {text.stop}
          </Button>
        ) : (
          <LoadingButton
            type="button"
            size="sm"
            loading={busy}
            disabled={!canSend}
            onClick={submit}
          >
            <SendHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            {text.send}
          </LoadingButton>
        )}
      </div>
    </div>
  );
}
