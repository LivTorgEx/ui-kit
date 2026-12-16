import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../../utils/cn";
import { buttonVariants } from "./buttonVariants";

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>["size"]>;
export type ButtonRadius = NonNullable<VariantProps<typeof buttonVariants>["rounded"]>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  rounded?: ButtonRadius;
  /** Render as a full-width, left-aligned, vertically stacked clickable block. */
  block?: boolean;
  children: ReactNode;
  /** Ref to the `<button>` element, for example to focus it. */
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = "primary",
  size = "md",
  rounded = "none",
  block = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={cn(
        buttonVariants({ variant, size: block ? null : size, rounded, block }),
        className,
      )}
    >
      {children}
    </button>
  );
}
