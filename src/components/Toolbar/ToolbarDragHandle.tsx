"use client";

import { GripHorizontal, GripVertical } from "lucide-react";
import { useToolbarContext, useToolbarDragContext } from "./toolbarContext";
import { toolbarDragHandleVariants } from "./toolbarVariants";

export interface ToolbarDragHandleProps {
  /** Tooltip of the grip. */
  title?: string;
}

/**
 * The grip at the start of a draggable floating `Toolbar` (one with `onOffsetChange`). Dragging
 * it with a mouse, pen or finger moves the bar inside the element it is positioned in, and the
 * toolbar reports the new offset when the drag ends. It is a pointer control, not a toolbar item:
 * Tab and the arrow keys skip it. In a toolbar that cannot be dragged it renders nothing.
 */
export function ToolbarDragHandle({ title }: ToolbarDragHandleProps) {
  const { orientation } = useToolbarContext();
  const drag = useToolbarDragContext();
  if (drag === null) return null;

  return (
    <div
      aria-hidden="true"
      title={title}
      className={toolbarDragHandleVariants({ orientation, dragging: drag.dragging })}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
      onLostPointerCapture={drag.onLostPointerCapture}
    >
      {orientation === "horizontal" ? (
        <GripVertical className="h-4 w-4" />
      ) : (
        <GripHorizontal className="h-4 w-4" />
      )}
    </div>
  );
}
