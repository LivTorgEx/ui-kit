"use client";

import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";

export const CommandEmpty = React.forwardRef<
  React.ElementRef<typeof CommandPrimitive.Empty>,
  React.ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>((props, ref) => (
  <CommandPrimitive.Empty ref={ref} className="py-6 text-center text-xs text-gray-500" {...props} />
));
CommandEmpty.displayName = "CommandEmpty";
