"use client";

import { forwardRef } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { FieldWrapper, fieldWrapperClassName, useFieldControlIds } from "./FieldWrapper";
import { inputControlClassName } from "./_base";
import type { FieldSize, FieldVariant } from "./_base";
import { useInputGroupContext } from "./input-group-context";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "className"> {
  label?: ReactNode;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
  variant?: FieldVariant;
  /** Monospace text, for expressions, codes and identifiers. */
  monospace?: boolean;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  (
    {
      label,
      error,
      hint,
      fieldSize,
      variant,
      monospace = false,
      id,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const inputGroup = useInputGroupContext();
    const resolvedSize = fieldSize ?? inputGroup?.size ?? "md";
    const resolvedVariant = variant ?? inputGroup?.variant ?? "default";
    const inInputGroup = inputGroup !== null;
    const field = useFieldControlIds({ id, error, hint, describedBy: ariaDescribedBy });

    return (
      <FieldWrapper
        label={label}
        htmlFor={field.controlId}
        error={error}
        errorId={field.errorId}
        hint={hint}
        hintId={field.hintId}
        fieldSize={resolvedSize}
        variant={resolvedVariant}
        className={fieldWrapperClassName(inInputGroup)}
      >
        <input
          ref={ref}
          id={field.controlId}
          aria-describedby={field.describedBy}
          aria-invalid={ariaInvalid ?? (error ? true : undefined)}
          className={inputControlClassName({
            fieldSize: resolvedSize,
            error,
            variant: resolvedVariant,
            inputGroup: inInputGroup,
            numeric: inInputGroup && props.type === "number",
            monospace,
            verificationCode:
              props.autoComplete === "one-time-code" && props.inputMode === "numeric",
          })}
          {...props}
        />
      </FieldWrapper>
    );
  },
);
TextField.displayName = "TextField";
