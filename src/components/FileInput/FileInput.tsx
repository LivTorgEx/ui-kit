"use client";

import { useRef, type ChangeEvent, type ReactNode, type Ref } from "react";
import { Button, type ButtonSize, type ButtonVariant } from "../Button/Button";

export interface FileInputProps {
  /** File types the picker offers, as the `accept` attribute: ".png,.pdf", "image/*". */
  accept?: string;
  /** Lets the picker select more than one file. */
  multiple?: boolean;
  /** The picked files, in picker order; never called with an empty list. */
  onFiles: (files: readonly File[]) => void;
  disabled?: boolean;
  /** The button text, for example "Attach files". */
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Ref to the `<button>` element, for example to focus it. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * A kit `Button` that opens the native file picker. The file `<input>` is hidden and out of the
 * tab order; the button is the only focus stop. `accept` only filters the picker, so check the
 * files in `onFiles`. Picking the same file again reports it again.
 */
export function FileInput({
  accept,
  multiple = false,
  onFiles,
  disabled = false,
  children,
  variant,
  size,
  ref,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    // Cleared, so choosing the same file again fires `change` again.
    event.currentTarget.value = "";
    if (files.length > 0) onFiles(files);
  };

  return (
    <>
      <Button
        ref={ref}
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {children}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        hidden
        tabIndex={-1}
        onChange={onChange}
      />
    </>
  );
}
