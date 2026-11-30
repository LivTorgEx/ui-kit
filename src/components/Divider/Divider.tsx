import type { ComponentPropsWithoutRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../utils/cn";

const dividerVariants = cva("border-0 border-gray-200 dark:border-gray-700", {
  variants: {
    orientation: {
      horizontal: "w-full border-t",
      vertical: "h-full w-0 shrink-0 border-l",
    },
    spacing: {
      none: "",
      sm: "",
      md: "",
    },
  },
  compoundVariants: [
    { orientation: "horizontal", spacing: "sm", className: "my-3" },
    { orientation: "horizontal", spacing: "md", className: "my-4" },
    { orientation: "vertical", spacing: "sm", className: "mx-3" },
    { orientation: "vertical", spacing: "md", className: "mx-4" },
  ],
  defaultVariants: {
    orientation: "horizontal",
    spacing: "none",
  },
});

export type DividerOrientation = NonNullable<VariantProps<typeof dividerVariants>["orientation"]>;
export type DividerSpacing = NonNullable<VariantProps<typeof dividerVariants>["spacing"]>;

export interface DividerProps
  extends Omit<ComponentPropsWithoutRef<"hr">, "color">, VariantProps<typeof dividerVariants> {}

export function Divider({
  orientation = "horizontal",
  spacing = "none",
  className,
  ...props
}: DividerProps) {
  const normalizedOrientation = orientation ?? "horizontal";
  const normalizedSpacing = spacing ?? "none";

  return (
    <hr
      {...props}
      role="separator"
      aria-orientation={normalizedOrientation}
      className={cn(
        dividerVariants({
          orientation: normalizedOrientation,
          spacing: normalizedSpacing,
        }),
        className,
      )}
    />
  );
}
