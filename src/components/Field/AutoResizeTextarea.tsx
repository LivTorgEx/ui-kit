"use client";

import {
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ChangeEvent,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import { cn } from "../../utils/cn";
import {
  autoResizeMeasureVariants,
  autoResizeTextareaVariants,
} from "./autoResizeTextareaVariants";

export interface AutoResizeTextareaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "rows"
> {
  /** The field's classes; the measuring copy uses them too. */
  className: string;
  minRows: number;
  maxRows: number;
  ref?: Ref<HTMLTextAreaElement>;
}

function toPixels(value: string): number {
  const pixels = Number.parseFloat(value);
  return Number.isFinite(pixels) ? pixels : 0;
}

/** Sets the field's height to its text, between `minRows` and `maxRows` lines. */
function fitHeight(
  textarea: HTMLTextAreaElement,
  measure: HTMLTextAreaElement,
  minRows: number,
  maxRows: number,
) {
  const style = window.getComputedStyle(textarea);
  // `normal` line height has no pixel value; browsers use about 1.2 times the font size.
  const lineHeight = toPixels(style.lineHeight) || toPixels(style.fontSize) * 1.2;
  const padding = toPixels(style.paddingTop) + toPixels(style.paddingBottom);
  const border = toPixels(style.borderTopWidth) + toPixels(style.borderBottomWidth);
  const lowest = Math.max(1, minRows);
  const min = lowest * lineHeight + padding + border;
  const max = Math.max(lowest, maxRows) * lineHeight + padding + border;

  // Measured on the copy, so the field never collapses and the page never jumps while typing.
  measure.value = textarea.value || textarea.placeholder;
  const content = measure.scrollHeight + border;
  textarea.style.height = `${Math.min(max, Math.max(min, content))}px`;
  textarea.style.overflowY = content > max ? "auto" : "hidden";
}

/**
 * Internal: the `TextareaField` control with `autoResize`. It grows with its text from `minRows`
 * to `maxRows` lines and then scrolls. Works controlled and uncontrolled.
 */
export function AutoResizeTextarea({
  className,
  minRows,
  maxRows,
  ref,
  onChange,
  value,
  placeholder,
  ...props
}: AutoResizeTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const measureRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle<HTMLTextAreaElement | null, HTMLTextAreaElement | null>(
    ref,
    () => textareaRef.current,
    [],
  );

  const fit = useCallback(() => {
    const textarea = textareaRef.current;
    const measure = measureRef.current;
    if (textarea && measure) fitHeight(textarea, measure, minRows, maxRows);
  }, [minRows, maxRows]);

  // A new controlled value (for example cleared after sending), placeholder or row limits.
  useLayoutEffect(() => {
    fit();
  }, [fit, value, placeholder]);

  // A new width rewraps the text; height changes, including the field's own, are skipped.
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    let width: number | null = null;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width === width) return;
      width = entry.contentRect.width;
      fit();
    });
    observer.observe(textarea);
    return () => observer.disconnect();
  }, [fit]);

  return (
    <div className={autoResizeTextareaVariants()}>
      <textarea
        {...props}
        ref={textareaRef}
        rows={minRows}
        value={value}
        placeholder={placeholder}
        className={className}
        onChange={(event: ChangeEvent<HTMLTextAreaElement>) => {
          onChange?.(event);
          fit();
        }}
      />
      <textarea
        ref={measureRef}
        aria-hidden="true"
        tabIndex={-1}
        readOnly
        rows={1}
        className={cn(className, autoResizeMeasureVariants())}
      />
    </div>
  );
}
