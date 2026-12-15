"use client";

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import type { InputHTMLAttributes } from "react";

import { cn } from "../../utils/cn";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /**
   * Shows the mixed state, for example a "select all" box when only some rows are selected.
   * Sets the native `indeterminate` property and `aria-checked="mixed"`.
   */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, indeterminate = false, "aria-checked": ariaChecked, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle<HTMLInputElement | null, HTMLInputElement | null>(
      ref,
      () => inputRef.current,
      [],
    );

    // `indeterminate` exists only as a DOM property. Sync it after every render, because a click
    // clears it natively even when the prop stays true.
    useLayoutEffect(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminate;
    });

    return (
      <input
        ref={inputRef}
        type="checkbox"
        aria-checked={indeterminate ? "mixed" : ariaChecked}
        className={cn(
          "h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 accent-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/40 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600",
          className,
        )}
        {...props}
      />
    );
  },
);

Checkbox.displayName = "Checkbox";
