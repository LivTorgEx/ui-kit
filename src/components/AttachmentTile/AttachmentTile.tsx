"use client";

import { useId, type ReactNode } from "react";
import { CircleAlert, File, LoaderCircle, X } from "lucide-react";
import { Button } from "../Button/Button";
import { ProgressBar } from "../ProgressBar/ProgressBar";
import {
  attachmentTileActionsVariants,
  attachmentTileBadgeVariants,
  attachmentTileBodyVariants,
  attachmentTileCaptionVariants,
  attachmentTileIconVariants,
  attachmentTileImageVariants,
  attachmentTileMediaVariants,
  attachmentTileMessageVariants,
  attachmentTileMetaVariants,
  attachmentTileNameVariants,
  attachmentTileRemoveVariants,
  attachmentTileSpinnerVariants,
  attachmentTileVariants,
} from "./attachmentTileVariants";

/**
 * - `ready`: the file is available.
 * - `uploading`: a progress bar shows `progress`.
 * - `finishing`: a spinning icon before `message`, for work after the upload.
 * - `error`: an alert icon before `message`, and a red border. Pass a `message` that says what
 *   failed; without one, only screen readers get a plain "Failed".
 * - `removed`: the file is gone; no preview, open or remove. `message` says why.
 */
export type AttachmentTileStatus = "ready" | "uploading" | "finishing" | "error" | "removed";

/** A preview image, for example a thumbnail. */
export interface AttachmentTilePreview {
  src: string;
  /** Text alternative, for example "Image: shot.png". It also names the open button. */
  alt: string;
  /** The image failed to load, for example because its URL expired. */
  onError?: () => void;
}

export interface AttachmentTileProps {
  /** File name; one line, cut with an ellipsis, the full name on hover. */
  name: string;
  /** Facts under the name, such as the size. */
  meta?: ReactNode;
  /** Preview image, cropped to fill the area. Without it the tile shows `icon`. */
  preview?: AttachmentTilePreview;
  /** Decorative type icon when there is no preview. Defaults to a file icon. */
  icon?: ReactNode;
  /** Over the preview, bottom left, for example a `Badge` with a play icon and the duration. */
  badge?: ReactNode;
  status?: AttachmentTileStatus;
  /** Upload progress in percent (0–100), shown while `status` is `uploading`. */
  progress?: number;
  /** One line under the name: what is happening, what failed, or why the file is gone. */
  message?: ReactNode;
  /** Makes the preview area a button that opens the file, for example in a `Lightbox`. */
  onOpen?: () => void;
  /** Shows a remove button over the preview, for example to cancel an upload. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to "Remove {name}". */
  removeLabel?: string;
  /** Buttons under the caption, for example Retry or Download. */
  actions?: ReactNode;
  /**
   * Makes the open button show and hide `children` (`aria-expanded`): `children` render while it
   * is true. Leave it out to always render `children`.
   */
  expanded?: boolean;
  /** Content under the caption, for example an inline audio player in a `MediaFrame`. */
  children?: ReactNode;
}

/**
 * A file as a card: a fixed-ratio (16:9) preview area with a preview image or type icon, then the
 * name, facts, upload progress, a status message and actions. With `onOpen` the preview area is
 * a real button; the remove button and actions are separate buttons, never nested in it. The
 * card fills its container's width: lay tiles out in a grid.
 */
export function AttachmentTile({
  name,
  meta,
  preview,
  icon,
  badge,
  status = "ready",
  progress = 0,
  message,
  onOpen,
  onRemove,
  removeLabel,
  actions,
  expanded,
  children,
}: AttachmentTileProps) {
  const bodyId = useId();
  const removed = status === "removed";
  const openable = onOpen !== undefined && !removed;
  const removable = onRemove !== undefined && !removed;
  const showPreview = preview !== undefined && !removed;
  const dimmed = status === "uploading" || status === "finishing" || removed;
  const showBody = children !== undefined && children !== null && expanded !== false;

  const visual = showPreview ? (
    <img
      src={preview.src}
      alt={preview.alt}
      loading="lazy"
      decoding="async"
      onError={preview.onError}
      className={attachmentTileImageVariants()}
    />
  ) : (
    <>
      <span aria-hidden="true" className={attachmentTileIconVariants()}>
        {icon ?? <File />}
      </span>
      {/* Names the open button when there is no image to name it. */}
      {openable ? <span className="sr-only">{name}</span> : null}
    </>
  );

  const statusIcon =
    status === "error" ? (
      <CircleAlert aria-hidden="true" />
    ) : status === "finishing" ? (
      <LoaderCircle aria-hidden="true" className={attachmentTileSpinnerVariants()} />
    ) : null;

  return (
    <div
      className={attachmentTileVariants({
        tone: status === "error" ? "error" : "default",
        interactive: openable,
      })}
    >
      <div className="relative">
        {openable ? (
          <button
            type="button"
            onClick={onOpen}
            aria-expanded={expanded}
            aria-controls={expanded && showBody ? bodyId : undefined}
            className={attachmentTileMediaVariants({ interactive: true, dimmed })}
          >
            {visual}
          </button>
        ) : (
          <div className={attachmentTileMediaVariants({ dimmed })}>{visual}</div>
        )}
        {badge ? <div className={attachmentTileBadgeVariants()}>{badge}</div> : null}
        {removable ? (
          <div className={attachmentTileRemoveVariants()}>
            <Button
              type="button"
              variant="icon"
              size="xs"
              aria-label={removeLabel ?? `Remove ${name}`}
              onClick={onRemove}
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : null}
      </div>
      <div className={attachmentTileCaptionVariants()}>
        <p title={name} className={attachmentTileNameVariants({ removed })}>
          {name}
        </p>
        {meta ? <div className={attachmentTileMetaVariants()}>{meta}</div> : null}
        {status === "uploading" ? (
          <div className="mt-1.5">
            <ProgressBar ariaLabel={name} value={progress} max={100} />
          </div>
        ) : null}
        {message || statusIcon ? (
          <div
            className={attachmentTileMessageVariants({
              tone: status === "error" ? "error" : "muted",
            })}
          >
            {statusIcon}
            {message ? (
              <span className="min-w-0">{message}</span>
            ) : status === "error" ? (
              // The border and icon show the failure only visually.
              <span className="sr-only">Failed</span>
            ) : null}
          </div>
        ) : null}
        {actions ? <div className={attachmentTileActionsVariants()}>{actions}</div> : null}
      </div>
      {showBody ? (
        <div id={bodyId} className={attachmentTileBodyVariants()}>
          {children}
        </div>
      ) : null}
    </div>
  );
}
