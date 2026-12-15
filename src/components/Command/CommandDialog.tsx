"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Dialog } from "../Dialog/Dialog";
import { Command } from "./Command";
import { commandDialogCommandVariants, commandDialogFooterVariants } from "./commandDialogVariants";

export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Title of the dialog and accessible name of the command menu, for example "Search". */
  label: string;
  /** Row under the results, for example keyboard hints with `Kbd`. */
  footer?: ReactNode;
  /** A `CommandInput`, then a `CommandList` with its `CommandEmpty`, groups and items. */
  children: ReactNode;
  /**
   * Filters and sorts the items by the typed text. Defaults to true; turn it off when the items
   * are already matched, for example by a server search.
   */
  shouldFilter?: boolean;
}

/**
 * A command menu (the kit `Command*` on cmdk) in the kit `Dialog`: a native modal `<dialog>`
 * that keeps focus inside and returns it to the element focused before it opened. Focus starts
 * in the search field. Arrow keys move through the items, Enter selects, Esc closes. It always
 * renders dark, like `Dialog`: the dialog sets `.dark`, so the `Command*` parts use their dark
 * styles in both themes.
 */
export function CommandDialog({
  open,
  onOpenChange,
  label,
  footer,
  children,
  shouldFilter,
}: CommandDialogProps) {
  const commandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    // The dialog has opened (its effect runs first) and focused its first control, the close
    // button; the search field goes first instead.
    const input = commandRef.current?.querySelector("[cmdk-input]");
    if (input instanceof HTMLElement) input.focus();
  }, [open]);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={label}
      size="lg"
      // The dialog surface is dark in both themes; the `Command*` parts follow `.dark`.
      className="dark"
      contentClassName="p-0"
      restoreFocus
      actions={footer ? <footer className={commandDialogFooterVariants()}>{footer}</footer> : null}
    >
      <Command
        ref={commandRef}
        label={label}
        shouldFilter={shouldFilter}
        className={commandDialogCommandVariants()}
      >
        {children}
      </Command>
    </Dialog>
  );
}
