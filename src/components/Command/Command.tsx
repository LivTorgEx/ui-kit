"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";

import { cn } from "../../utils/cn";

export const Command = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive>
>(({ className, ...props }, ref) => (
  <CommandPrimitive
    ref={ref}
    className={cn(
      // Square corners by design (first release): no `rounded-*` on the command surface.
      "flex h-full w-full flex-col overflow-hidden bg-transparent text-gray-900 dark:text-gray-100",
      className,
    )}
    {...props}
  />
));
Command.displayName = "Command";
