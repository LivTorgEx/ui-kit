"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/cn";
import { useToolbarContext } from "./toolbarContext";
import { toolbarGroupVariants } from "./toolbarVariants";

export interface ToolbarGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-label"
> {
  children: ReactNode;
  /** Accessible name of the group, for example "Chart type". */
  ariaLabel?: string;
}

/**
 * Related items of a `Toolbar` (`role="group"`), laid out in the toolbar's orientation with its
 * density. Arrow keys move across groups as one sequence.
 */
export function ToolbarGroup({ children, ariaLabel, className, ...props }: ToolbarGroupProps) {
  const { orientation, density, wrap } = useToolbarContext();

  return (
    <div
      {...props}
      role="group"
      aria-label={ariaLabel}
      className={cn(toolbarGroupVariants({ orientation, density, wrap }), className)}
    >
      {children}
    </div>
  );
}
