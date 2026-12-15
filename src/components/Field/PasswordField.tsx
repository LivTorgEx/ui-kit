"use client";
import { forwardRef, useState } from "react";
import { EyeIcon } from "../../icons/EyeIcon";
import { EyeOffIcon } from "../../icons/EyeOffIcon";
import { FieldWrapper, useFieldControlIds } from "./FieldWrapper";
import { InputGroup } from "./InputGroup";
import { InputGroupAddon } from "./InputGroupAddon";
import type { TextFieldProps } from "./TextField";
import { TextField } from "./TextField";

export type PasswordFieldProps = Omit<TextFieldProps, "type">;

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      label,
      error,
      hint,
      fieldSize = "md",
      variant = "default",
      id,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const [visible, setVisible] = useState(false);
    const field = useFieldControlIds({ id, error, hint, describedBy: ariaDescribedBy });
    return (
      <FieldWrapper
        label={label}
        htmlFor={field.controlId}
        error={error}
        errorId={field.errorId}
        hint={hint}
        hintId={field.hintId}
        fieldSize={fieldSize}
        variant={variant}
      >
        <InputGroup size={fieldSize} variant={variant} invalid={Boolean(error)}>
          <TextField
            {...props}
            ref={ref}
            id={field.controlId}
            aria-describedby={field.describedBy}
            type={visible ? "text" : "password"}
            fieldSize={fieldSize}
            variant={variant}
            aria-invalid={Boolean(error)}
          />
          <InputGroupAddon
            position="end"
            size={fieldSize}
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((current) => !current)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupAddon>
        </InputGroup>
      </FieldWrapper>
    );
  },
);
PasswordField.displayName = "PasswordField";
