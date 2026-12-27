"use client";

import type { HTMLAttributes } from "react";
import { cn } from "../../utils/cn";
import { useToolbarContext } from "./toolbarContext";
import { toolbarSeparatorVariants, type ToolbarOrientation } from "./toolbarVariants";

export type ToolbarSeparatorProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "aria-orientation" | "children"
>;

/** The separator line runs across the toolbar, so its orientation is the opposite one. */
const separatorOrientation: Record<ToolbarOrientation, ToolbarOrientation> = {
  horizontal: "vertical",
  vertical: "horizontal",
};

/** A hairline between `Toolbar` items or groups (`role="separator"`, not focusable). */
export function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  const { orientation } = useToolbarContext();

  return (
    <div
      {...props}
      role="separator"
      aria-orientation={separatorOrientation[orientation]}
      className={cn(toolbarSeparatorVariants({ orientation }), className)}
    />
  );
}
