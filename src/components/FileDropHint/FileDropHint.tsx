"use client";

import type { ReactNode } from "react";
import { Upload } from "lucide-react";
import { FileInput } from "../FileInput/FileInput";
import { fileDropHintVariants } from "./fileDropHintVariants";

export interface FileDropHintProps {
  /** The text before the picker button, for example "Drop files, paste with Ctrl+V, or". */
  hint: ReactNode;
  /** The picker button's text, for example "choose files". */
  chooseLabel: ReactNode;
  /** The picked files, in picker order; never called with an empty list. */
  onFiles: (files: readonly File[]) => void;
  /** File types the picker offers, as the `accept` attribute: ".png,.pdf", "image/*". */
  accept?: string;
  /** Lets the picker select more than one file. */
  multiple?: boolean;
  /** Disables the picker button. */
  disabled?: boolean;
}

/**
 * A slim dashed bar that shows where files go: `hint` (how to drop or paste them) and an inline
 * `FileInput` that opens the native file picker. The bar takes no files itself: put it inside a
 * `FileDropzone`, which takes the dropped and pasted ones.
 */
export function FileDropHint({
  hint,
  chooseLabel,
  onFiles,
  accept,
  multiple = false,
  disabled = false,
}: FileDropHintProps) {
  return (
    <div className={fileDropHintVariants()}>
      <Upload aria-hidden="true" />
      <span>
        {hint}{" "}
        <FileInput
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          variant="link"
          size="xs"
          onFiles={onFiles}
        >
          {chooseLabel}
        </FileInput>
      </span>
    </div>
  );
}
