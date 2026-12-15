import { cva } from "class-variance-authority";
import { useId, type ReactNode } from "react";

import { fieldLabelVariants, type FieldSize, type FieldVariant } from "./_base";

const fieldMessageVariants = cva("mt-1.5 text-xs", {
  variants: {
    tone: {
      error: "text-rose-300",
      hint: "text-gray-400",
    },
  },
});

const fieldWrapperVariants = cva("", {
  variants: {
    inputGroup: {
      true: "h-full min-w-0",
      false: "",
    },
    control: {
      input: "",
      select: "",
    },
  },
  compoundVariants: [
    {
      inputGroup: true,
      control: "input",
      className: "flex-1",
    },
    {
      inputGroup: true,
      control: "select",
      className: "w-max shrink-0 flex-none",
    },
  ],
  defaultVariants: {
    inputGroup: false,
    control: "input",
  },
});

type FieldWrapperControl = "input" | "select";

export interface FieldWrapperProps {
  label?: ReactNode;
  labelId?: string;
  /** Id of the labelable control (input, select, textarea) that the label names. */
  htmlFor?: string;
  error?: string;
  /** Id of the error text, for the control's `aria-describedby`. */
  errorId?: string;
  hint?: string;
  /** Id of the hint text, for the control's `aria-describedby`. */
  hintId?: string;
  fieldSize?: FieldSize;
  variant?: FieldVariant;
  children: ReactNode;
  className?: string;
}

export function FieldWrapper({
  label,
  labelId,
  htmlFor,
  error,
  errorId,
  hint,
  hintId,
  fieldSize = "md",
  variant = "default",
  children,
  className,
}: FieldWrapperProps) {
  return (
    <div className={className}>
      {label && (
        <label
          id={labelId}
          htmlFor={htmlFor}
          className={fieldLabelVariants({ fieldSize, variant })}
        >
          {label}
        </label>
      )}
      {children}
      {error && (
        <p id={errorId} className={fieldMessageVariants({ tone: "error" })}>
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={hintId} className={fieldMessageVariants({ tone: "hint" })}>
          {hint}
        </p>
      )}
    </div>
  );
}

interface FieldControlIdsOptions {
  /** The caller's control id. A generated id is used when it is missing. */
  id?: string;
  error?: string;
  hint?: string;
  /** The caller's `aria-describedby`, kept ahead of the field's own message id. */
  describedBy?: string;
}

export interface FieldControlIds {
  controlId: string;
  hintId: string;
  errorId: string;
  /** `aria-describedby` for the control: the caller's ids plus the hint or error FieldWrapper shows. */
  describedBy: string | undefined;
}

/** Ids that link a FieldWrapper label and its hint or error text to the control. */
export function useFieldControlIds({
  id,
  error,
  hint,
  describedBy,
}: FieldControlIdsOptions): FieldControlIds {
  const generatedId = useId();
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;
  // FieldWrapper shows the error, or the hint when there is no error.
  const messageId = error ? errorId : hint ? hintId : undefined;

  return {
    controlId: id ?? generatedId,
    hintId,
    errorId,
    describedBy: [describedBy, messageId].filter(Boolean).join(" ") || undefined,
  };
}

export function fieldWrapperClassName(inputGroup: boolean, control: FieldWrapperControl = "input") {
  return fieldWrapperVariants({ inputGroup, control });
}
