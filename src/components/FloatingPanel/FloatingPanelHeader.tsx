"use client";

import type { ReactNode, Ref } from "react";
import { ChevronUp, Minus, X } from "lucide-react";
import { Button } from "../Button/Button";
import type { FloatingPanelPointerBindings } from "./useFloatingPanelGesture";
import { floatingPanelHeaderVariants, floatingPanelTitleVariants } from "./floatingPanelVariants";

export interface FloatingPanelHeaderProps {
  title: ReactNode;
  titleId: string;
  actions?: ReactNode;
  /** The position menu, between `actions` and minimize. */
  dockMenu?: ReactNode;
  minimized: boolean;
  moving: boolean;
  /** Id of the panel body the minimize button collapses. */
  bodyId: string;
  minimizeLabel: string;
  restoreLabel: string;
  closeLabel: string;
  onToggleMinimized: () => void;
  onClose: () => void;
  drag: FloatingPanelPointerBindings;
  minimizeButtonRef: Ref<HTMLButtonElement>;
}

/**
 * Internal: the `FloatingPanel` header. The whole bar is the drag handle (its buttons and the
 * caller's `actions` keep their own clicks); the position menu, minimize and close sit at its
 * end.
 */
export function FloatingPanelHeader({
  title,
  titleId,
  actions,
  dockMenu,
  minimized,
  moving,
  bodyId,
  minimizeLabel,
  restoreLabel,
  closeLabel,
  onToggleMinimized,
  onClose,
  drag,
  minimizeButtonRef,
}: FloatingPanelHeaderProps) {
  const toggleLabel = minimized ? restoreLabel : minimizeLabel;
  return (
    <div
      className={floatingPanelHeaderVariants({ minimized, moving })}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
      onLostPointerCapture={drag.onLostPointerCapture}
    >
      <h2 id={titleId} className={floatingPanelTitleVariants()}>
        {title}
      </h2>
      {actions ? <div className="flex shrink-0 items-center gap-0.5">{actions}</div> : null}
      {dockMenu}
      <Button
        ref={minimizeButtonRef}
        type="button"
        variant="icon-ghost"
        size="xs"
        aria-label={toggleLabel}
        title={toggleLabel}
        aria-expanded={!minimized}
        aria-controls={bodyId}
        onClick={onToggleMinimized}
      >
        {minimized ? (
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Minus className="h-4 w-4" aria-hidden="true" />
        )}
      </Button>
      <Button
        type="button"
        variant="icon-ghost"
        size="xs"
        aria-label={closeLabel}
        title={closeLabel}
        onClick={onClose}
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
