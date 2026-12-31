"use client";

import type { KeyboardEvent } from "react";
import {
  floatingPanelResizeOrientation,
  type FloatingPanelResizeEdge,
} from "./floatingPanelGeometry";
import type { FloatingPanelPointerBindings } from "./useFloatingPanelGesture";
import { floatingPanelResizeHandleVariants } from "./floatingPanelVariants";

/** The keyboard side of a handle: a focusable window splitter for one axis. */
export interface FloatingPanelResizeKeyboard {
  label: string;
  /** The current size along the handle's axis, in pixels. */
  value: number;
  min: number;
  max: number;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}

export interface FloatingPanelResizeHandleProps {
  edge: FloatingPanelResizeEdge;
  /** True while this handle is dragged. */
  active: boolean;
  drag: FloatingPanelPointerBindings;
  /** Makes the handle a focusable `separator`; without it the handle is for pointers only. */
  keyboard?: FloatingPanelResizeKeyboard;
}

/**
 * Internal: a `FloatingPanel` resize handle. With `keyboard` it is a focusable `separator` with
 * the size as its value: Left/Right (a side) or Up/Down (top or bottom) resize by 16px, 64px with
 * Shift, and Home/End go to the smallest and largest size.
 */
export function FloatingPanelResizeHandle({
  edge,
  active,
  drag,
  keyboard,
}: FloatingPanelResizeHandleProps) {
  const className = floatingPanelResizeHandleVariants({ edge, active });
  const pointer = {
    onPointerDown: drag.onPointerDown,
    onPointerMove: drag.onPointerMove,
    onPointerUp: drag.onPointerUp,
    onPointerCancel: drag.onPointerCancel,
    onLostPointerCapture: drag.onLostPointerCapture,
  };

  if (keyboard === undefined) {
    return <div aria-hidden="true" className={className} {...pointer} />;
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-label={keyboard.label}
      aria-orientation={floatingPanelResizeOrientation(edge)}
      aria-valuenow={keyboard.value}
      aria-valuemin={keyboard.min}
      aria-valuemax={keyboard.max}
      title={keyboard.label}
      className={className}
      onKeyDown={keyboard.onKeyDown}
      {...pointer}
    />
  );
}
