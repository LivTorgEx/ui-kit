"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps, type ButtonSize } from "../Button/Button";
import { tabVariants } from "./tabClasses";
import { useTabsContext } from "./tabsContext";

export interface TabProps extends Omit<
  ButtonProps,
  "children" | "className" | "rounded" | "size" | "variant"
> {
  children: ReactNode;
  selected: boolean;
  size?: ButtonSize;
  /**
   * The tab shows only an icon (give it an `aria-label`). In a row it has no side padding, so a
   * row of icon tabs fits a narrow container (for example a picker's category row on a phone).
   */
  iconOnly?: boolean;
}

/** One tab of a `Tabs` list, laid out for the list's orientation. */
export function Tab({ children, selected, size = "sm", iconOnly = false, ...props }: TabProps) {
  const { orientation } = useTabsContext();

  return (
    <Button
      {...props}
      type="button"
      role="tab"
      aria-selected={selected}
      variant="ghost"
      size={size}
      className={tabVariants({ orientation, selected, iconOnly })}
    >
      {children}
    </Button>
  );
}
