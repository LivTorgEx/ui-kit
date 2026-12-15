"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useHotkey } from "../../hooks/useHotkey";
import { Button } from "../Button/Button";
import { Dialog } from "../Dialog/Dialog";
import { GroupButton, type GroupButtonOption } from "../Field/GroupButton";
import { Spinner } from "../Spinner/Spinner";
import {
  lightboxActionsVariants,
  lightboxBodyVariants,
  lightboxCounterVariants,
  lightboxFooterVariants,
  lightboxNavButtonVariants,
  lightboxNavVariants,
  lightboxStageVariants,
  lightboxTitleVariants,
  lightboxToolbarVariants,
} from "./lightboxVariants";
import type { LightboxItem, LightboxProps, LightboxZoom } from "./types";

export type LightboxPanelProps = Omit<LightboxProps, "open">;

const ZOOM_OPTIONS: readonly GroupButtonOption<LightboxZoom>[] = [
  { value: "fit", label: "Fit" },
  { value: "actual", label: "Actual size" },
];

/** Internal: the open `Lightbox`. It mounts on open, so its state starts fresh each time. */
export function LightboxPanel({
  onOpenChange,
  items,
  index,
  onIndexChange,
  actions,
  footer,
  counterLabel,
  total,
}: LightboxPanelProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<LightboxZoom>("fit");
  /** Read by screen readers after Prev, Next or a key moved to another item. */
  const [announcement, setAnnouncement] = useState("");

  const count = Math.max(total ?? 0, items.length);
  const position = Math.min(Math.max(index, 0), Math.max(count - 1, 0));
  const item: LightboxItem | undefined = items[position];
  const actualSize = item?.zoomable === true && zoom === "actual";
  const atStart = position <= 0;
  const atEnd = position >= count - 1;

  const nameAt = (at: number) => {
    const counter = counterLabel(at, count);
    const atItem: LightboxItem | undefined = items[at];
    return atItem ? `${counter}: ${atItem.label}` : counter;
  };

  const go = (next: number) => {
    if (next < 0 || next >= count || next === position) return;
    onIndexChange(next);
    setAnnouncement(nameAt(next));
  };

  /** Whether a key press in the document should move between items, and claims it if so. */
  const claimNavigationKey = (event: KeyboardEvent) => {
    const dialog = bodyRef.current?.closest("dialog");
    const target = event.target;
    // Only from this dialog, not from another dialog opened over it.
    if (!dialog || !(target instanceof Element) || target.closest("dialog") !== dialog) {
      return false;
    }
    // In a player the arrow keys seek, in a slider they move it, and in the actual-size stage
    // they scroll.
    if (target.closest('video, audio, input[type="range"], [role="slider"]')) return false;
    if (actualSize && stageRef.current?.contains(target)) return false;
    event.preventDefault();
    return true;
  };

  const keysEnabled = count > 1;
  useHotkey(
    "left",
    (event) => {
      if (claimNavigationKey(event)) go(position - 1);
    },
    { enabled: keysEnabled },
  );
  useHotkey(
    "right",
    (event) => {
      if (claimNavigationKey(event)) go(position + 1);
    },
    { enabled: keysEnabled },
  );
  useHotkey(
    "home",
    (event) => {
      if (claimNavigationKey(event)) go(0);
    },
    { enabled: keysEnabled },
  );
  useHotkey(
    "end",
    (event) => {
      if (claimNavigationKey(event)) go(count - 1);
    },
    { enabled: keysEnabled },
  );

  // The stage stays mounted, so focus in it survives a move; its scroll starts over instead.
  const itemId = item?.id;
  useEffect(() => {
    stageRef.current?.scrollTo(0, 0);
  }, [itemId, actualSize]);

  return (
    <Dialog
      open
      onOpenChange={onOpenChange}
      title={
        <span className={lightboxTitleVariants()}>
          <span className={lightboxCounterVariants()}>
            {count > 0 ? counterLabel(position, count) : null}
          </span>
          {item ? (
            <>
              <span className="sr-only">: </span>
              <span className="min-w-0 truncate">{item.label}</span>
            </>
          ) : null}
        </span>
      }
      fullScreen="always"
      // The viewer is dark in both themes, like its media.
      className="dark"
      contentClassName="flex overflow-hidden p-0"
      restoreFocus
      actions={
        <footer className={lightboxToolbarVariants()}>
          {count > 1 ? (
            <div className={lightboxNavVariants()}>
              <Button
                type="button"
                variant="icon"
                size="sm"
                aria-label="Previous"
                aria-disabled={atStart || undefined}
                className={lightboxNavButtonVariants()}
                onClick={() => go(position - 1)}
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="icon"
                size="sm"
                aria-label="Next"
                aria-disabled={atEnd || undefined}
                className={lightboxNavButtonVariants()}
                onClick={() => go(position + 1)}
              >
                <ChevronRight aria-hidden="true" className="h-4 w-4" />
              </Button>
            </div>
          ) : null}
          {item?.zoomable ? (
            <GroupButton
              options={ZOOM_OPTIONS}
              value={zoom}
              onChange={setZoom}
              ariaLabel="Zoom"
              size="xs"
            />
          ) : null}
          <div className={lightboxFooterVariants()}>{footer}</div>
          {actions ? <div className={lightboxActionsVariants()}>{actions}</div> : null}
        </footer>
      }
    >
      <div ref={bodyRef} className={lightboxBodyVariants()}>
        <div
          ref={stageRef}
          // In the tab order only while it scrolls; clicks always focus it, so the keys work.
          tabIndex={actualSize ? 0 : -1}
          role={actualSize ? "region" : undefined}
          aria-label={actualSize ? item?.label : undefined}
          className={lightboxStageVariants({ zoom: actualSize ? "actual" : "fit" })}
        >
          {item ? item.content : <Spinner size="lg" />}
        </div>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </div>
    </Dialog>
  );
}
