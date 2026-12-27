"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";

import { cn } from "../../utils/cn";
import type { FieldVariant } from "./_base";
import { InputGroupContext } from "./input-group-context";

/** Square corners by design (first release): no `rounded-*` on input groups. */
const inputGroupVariants = cva(
  "flex w-full min-w-0 items-center border transition-colors focus-within:border-emerald-400",
  {
    variants: {
      size: {
        xs: "h-9",
        sm: "h-9",
        md: "h-9",
      },
      variant: {
        default: "rounded-none border-gray-700 bg-[#0b0d0f]",
        trading:
          "rounded-none border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-950 dark:focus-within:border-gray-500",
      },
      invalid: {
        true: "border-rose-400 focus-within:border-rose-400",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      variant: "default",
      invalid: false,
    },
  },
);

export type InputGroupSize = NonNullable<VariantProps<typeof inputGroupVariants>["size"]>;

export interface InputGroupProps extends ComponentPropsWithoutRef<"div"> {
  size?: InputGroupSize;
  variant?: FieldVariant;
  invalid?: boolean;
}

export function InputGroup({
  size = "md",
  variant = "default",
  invalid = false,
  className,
  children,
  ...props
}: InputGroupProps) {
  return (
    <InputGroupContext.Provider value={{ size, variant }}>
      <div {...props} className={cn(inputGroupVariants({ size, variant, invalid }), className)}>
        {children}
      </div>
    </InputGroupContext.Provider>
  );
}
