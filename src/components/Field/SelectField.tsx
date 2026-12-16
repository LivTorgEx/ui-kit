"use client";

import { forwardRef } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { SelectControl } from "../Select/SelectControl";
import { FieldWrapper, fieldWrapperClassName, useFieldControlIds } from "./FieldWrapper";
import { inputControlClassName } from "./_base";
import type { FieldSize, FieldVariant } from "./_base";
import { useInputGroupContext } from "./input-group-context";

export interface SelectFieldOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

/**
 * A kit option list over a hidden native select (see `SelectControl`): `ref`, `name`, `value`,
 * `defaultValue`, `required`, `onChange` and `onBlur` work as on a native select. One value only.
 */
export interface SelectFieldProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className" | "multiple" | "size"
> {
  label?: ReactNode;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
  variant?: FieldVariant;
  options?: SelectFieldOption[];
}

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      label,
      error,
      hint,
      fieldSize,
      variant,
      options,
      children,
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
    const labelId = label ? `${field.controlId}-label` : undefined;

    return (
      <FieldWrapper
        label={label}
        labelId={labelId}
        htmlFor={field.controlId}
        error={error}
        errorId={field.errorId}
        hint={hint}
        hintId={field.hintId}
        fieldSize={resolvedSize}
        variant={resolvedVariant}
        className={fieldWrapperClassName(inInputGroup, "select")}
      >
        <SelectControl
          ref={ref}
          id={field.controlId}
          labelId={labelId}
          aria-describedby={field.describedBy}
          aria-invalid={ariaInvalid ?? (error ? true : undefined)}
          triggerClassName={inputControlClassName({
            fieldSize: resolvedSize,
            error,
            variant: resolvedVariant,
            inputGroup: inInputGroup,
            control: "select",
          })}
          inputGroup={inInputGroup}
          options={options}
          {...props}
        >
          {children}
        </SelectControl>
      </FieldWrapper>
    );
  },
);
SelectField.displayName = "SelectField";
