"use client";

import { useState, type ReactNode } from "react";
import { mediaFrameFallbackVariants, mediaFrameVariants } from "./mediaFrameVariants";

export type MediaFrameKind = "video" | "audio";

export interface MediaFrameProps {
  /** `video`: a black stage that fills a parent with a fixed size. `audio`: a full-width panel. */
  kind: MediaFrameKind;
  /**
   * One native player: `<video controls>` or `<audio controls>` with its source, named with
   * `aria-label` or `aria-labelledby`.
   */
  children: ReactNode;
  /**
   * Shown in place of the player once the player or one of its `<source>` elements reports an
   * error, for example "This video can't play in this browser" with a download link. It stays
   * until the frame remounts (change its `key`, for example to a new URL). To retry first without
   * showing it, handle `onError` on the media element and call `event.stopPropagation()`.
   */
  fallback?: ReactNode;
}

/**
 * The kit's neutral frame and sizing around a native video or audio player, so pages add no
 * colours of their own. The native controls stay keyboard operable. Name the player, for example
 * `aria-label` with the file name or `aria-labelledby` pointing at its caption, or screen readers
 * announce only "video" or "audio". User media rarely has captions, so show the file name and
 * duration as text next to it.
 */
export function MediaFrame({ kind, children, fallback }: MediaFrameProps) {
  const [failed, setFailed] = useState(false);
  const hasFallback = fallback !== undefined && fallback !== null;

  return (
    <div
      className={mediaFrameVariants({ kind })}
      // Media `error` events do not bubble in the DOM; React passes them to parent handlers.
      onError={hasFallback ? () => setFailed(true) : undefined}
    >
      {failed && hasFallback ? (
        <div className={mediaFrameFallbackVariants({ kind })}>{fallback}</div>
      ) : (
        children
      )}
    </div>
  );
}
