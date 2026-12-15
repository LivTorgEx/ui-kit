"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type ReactNode,
} from "react";
import { Upload } from "lucide-react";
import {
  fileDropzoneLabelAreaVariants,
  fileDropzoneLabelVariants,
  fileDropzoneOverlayVariants,
  fileDropzoneVariants,
} from "./fileDropzoneVariants";

/** How files reached a `FileDropzone`. */
export type FileDropzoneSource = "drop" | "paste";

export interface FileDropzoneProps {
  /** Files dropped on the region, or pasted with `acceptPaste`; never called with an empty list. */
  onFiles: (files: readonly File[], source: FileDropzoneSource) => void;
  /**
   * Ignores dropped and pasted files and shows no overlay. A file dropped on the region still
   * never opens in the browser.
   */
  disabled?: boolean;
  /** Text of the overlay while files are dragged over the region, for example "Drop to attach". */
  overlayLabel: ReactNode;
  /**
   * Takes files pasted anywhere in the region, for example a screenshot pasted into a text field,
   * and files pasted while nothing on the page has focus. With a modal dialog open, only a region
   * inside that dialog takes the latter, and a region inside another one takes them first. A
   * paste with files does not insert text; a paste without files is left alone.
   */
  acceptPaste?: boolean;
  children: ReactNode;
}

/** Whether a drag carries files (not text or a link dragged from the page). */
function carriesFiles(dataTransfer: DataTransfer): boolean {
  return dataTransfer.types.includes("Files");
}

/**
 * A region that takes files dropped on it, and optionally files pasted (`acceptPaste`). It can wrap a
 * whole page. While files are dragged over it, an overlay (`aria-hidden`) shows `overlayLabel`.
 * It adds no focus stop and no keyboard behaviour: pair it with a `FileInput`, because drag and
 * drop is never the only way to add files. A dropzone inside another one takes the files first.
 */
export function FileDropzone({
  onFiles,
  disabled = false,
  overlayLabel,
  acceptPaste = false,
  children,
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const regionRef = useRef<HTMLDivElement>(null);
  const takesPaste = acceptPaste && !disabled;

  // A paste with nothing focused targets the body, outside every region.
  useEffect(() => {
    if (!takesPaste) return;
    const onDocumentPaste = (event: globalThis.ClipboardEvent) => {
      const region = regionRef.current;
      if (event.defaultPrevented || event.target !== document.body || region === null) return;
      const dialogs = document.querySelectorAll("dialog:modal");
      const topDialog = dialogs.item(dialogs.length - 1);
      if (topDialog !== null && !topDialog.contains(region)) return;
      // A region inside this one takes the paste.
      if (region.querySelector("[data-file-paste]") !== null) return;
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length === 0) return;
      event.preventDefault();
      onFiles(files, "paste");
    };
    document.addEventListener("paste", onDocumentPaste);
    return () => document.removeEventListener("paste", onDocumentPaste);
  }, [takesPaste, onFiles]);

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!carriesFiles(event.dataTransfer)) return;
    // A dropzone inside this one handles the drag.
    if (event.defaultPrevented) {
      setDragging(false);
      return;
    }
    // Makes the region a drop target, so the browser never opens the file instead.
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    setDragging(!disabled);
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    // Moving onto a child element also leaves the previous one.
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setDragging(false);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    setDragging(false);
    if (!carriesFiles(event.dataTransfer) || event.defaultPrevented) return;
    event.preventDefault();
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(files, "drop");
  };

  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (!acceptPaste || disabled || event.defaultPrevented) return;
    const files = Array.from(event.clipboardData.files);
    if (files.length === 0) return;
    event.preventDefault();
    onFiles(files, "paste");
  };

  return (
    <div
      ref={regionRef}
      data-file-paste={takesPaste ? "" : undefined}
      className={fileDropzoneVariants()}
      onDragEnter={onDragOver}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onPaste={onPaste}
    >
      {children}
      {dragging && !disabled ? (
        <div aria-hidden="true" className={fileDropzoneOverlayVariants()}>
          <div className={fileDropzoneLabelAreaVariants()}>
            <div className={fileDropzoneLabelVariants()}>
              <Upload />
              {overlayLabel}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
