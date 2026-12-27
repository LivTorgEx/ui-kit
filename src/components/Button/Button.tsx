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
  /**
   * Makes the button a toggle button: sets `aria-pressed` and, while `true`, the emerald pressed
   * look on `ghost`, `icon-ghost`, `secondary` and `icon` (other variants only get the attribute).
   * Leave it unset for a plain button. For an armed tool, an active mode or a shown layer.
   */
  pressed?: boolean;
  children: ReactNode;
  /** Ref to the `<button>` element, for example to focus it. */
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = "primary",
  size = "md",
  rounded = "none",
  block = false,
  pressed,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      aria-pressed={pressed ?? props["aria-pressed"]}
      className={cn(
        buttonVariants({
          variant,
          size: block ? null : size,
          rounded,
          block,
          pressed: pressed ?? false,
        }),
        className,
      )}
    >
      {children}
    </button>
  );
}
