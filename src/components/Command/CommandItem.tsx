"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Check } from "lucide-react";

import { cn } from "../../utils/cn";
import {
  actionMenuCheckVariants,
  actionMenuSwitchThumbVariants,
  actionMenuSwitchTrackVariants,
} from "../ActionMenu/actionMenuVariants";

/** The on/off state of a command row, drawn as the matching `ActionMenu` row draws it. */
export interface CommandItemCheck {
  /**
   * "check": a check mark in a leading column while checked, as a check box or radio row of
   * `ActionMenu` shows it. "switch": a switch at the row's end, as a toggle row.
   */
  kind: "check" | "switch";
  checked: boolean;
}

export interface CommandItemProps extends React.ComponentPropsWithoutRef<
  typeof CommandPrimitive.Item
> {
  /** The row's on/off state; also exposed as `aria-checked`. */
  check?: CommandItemCheck;
  /**
   * Keeps an empty leading check column on a row without a "check" state, so its label lines
   * up with the check rows of its group (as `ActionMenu` does within one menu level).
   */
  checkColumn?: boolean;
}

export const CommandItem = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Item>,
  CommandItemProps
>(({ className, check, checkColumn = false, children, ...props }, ref) => (
  <CommandPrimitive.Item
    ref={ref}
    aria-checked={check?.checked}
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none",
      "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
      "data-[selected=true]:bg-teal-500/10 data-[selected=true]:text-teal-700 dark:data-[selected=true]:text-teal-200",
      className,
    )}
    {...props}
  >
    {check?.kind === "check" || checkColumn ? (
      <Check
        aria-hidden="true"
        size={14}
        className={actionMenuCheckVariants({
          checked: check?.kind === "check" && check.checked,
        })}
      />
    ) : null}
    {children}
    {check?.kind === "switch" ? (
      <span
        aria-hidden="true"
        className={actionMenuSwitchTrackVariants({ checked: check.checked })}
      >
        <span className={actionMenuSwitchThumbVariants({ checked: check.checked })} />
      </span>
    ) : null}
  </CommandPrimitive.Item>
));
CommandItem.displayName = "CommandItem";
