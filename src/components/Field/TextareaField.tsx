import { forwardRef } from "react";
import type { TextareaHTMLAttributes, ReactNode } from "react";
import { AutoResizeTextarea } from "./AutoResizeTextarea";
import { FieldWrapper, useFieldControlIds } from "./FieldWrapper";
import { inputControlClassName } from "./_base";
import type { FieldSize, FieldVariant } from "./_base";

/** Row limits of an auto-resizing `TextareaField`. */
export interface TextareaAutoResize {
  /** Height while empty or short, in lines (the placeholder counts while empty). */
  minRows: number;
  /** Height at which the field stops growing and scrolls, in lines. */
  maxRows: number;
}

export interface TextareaFieldProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "className"
> {
  label?: ReactNode;
  error?: string;
  hint?: string;
  fieldSize?: FieldSize;
  variant?: FieldVariant;
  resize?: "none" | "vertical";
  monospace?: boolean;
  /**
   * Grows with the text from `minRows` to `maxRows` lines, then scrolls. It replaces `rows`,
   * and the field cannot be resized by hand. Controlled and uncontrolled values both work.
   */
  autoResize?: TextareaAutoResize;
}

export const TextareaField = forwardRef<HTMLTextAreaElement, TextareaFieldProps>(
  (
    {
      label,
      error,
      hint,
      fieldSize = "md",
      variant = "default",
      resize = "none",
      monospace = false,
      autoResize,
      rows,
      id,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const field = useFieldControlIds({ id, error, hint, describedBy: ariaDescribedBy });
    const className = inputControlClassName({
      fieldSize,
      error,
      variant,
      control: "textarea",
      resize: autoResize ? "none" : resize,
      monospace,
    });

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
        {autoResize ? (
          <AutoResizeTextarea
            ref={ref}
            id={field.controlId}
            aria-describedby={field.describedBy}
            aria-invalid={ariaInvalid ?? (error ? true : undefined)}
            className={className}
            minRows={autoResize.minRows}
            maxRows={autoResize.maxRows}
            {...props}
          />
        ) : (
          <textarea
            ref={ref}
            id={field.controlId}
            aria-describedby={field.describedBy}
            aria-invalid={ariaInvalid ?? (error ? true : undefined)}
            className={className}
            rows={rows}
            {...props}
          />
        )}
      </FieldWrapper>
    );
  },
);
TextareaField.displayName = "TextareaField";
