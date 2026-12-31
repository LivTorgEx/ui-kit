"use client";

import {
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { Button } from "../Button/Button";
import { registerModalSurface } from "../../context/modalSurfaceStore";
import { PortalContainerContext } from "../../context/PortalContainerContext";
import { cn } from "../../utils/cn";

/** Square corners by design (first release): no `rounded-*` on dialogs. */
const dialogVariants = cva(
  "m-auto flex flex-col overflow-hidden border border-gray-700 bg-gray-950 p-0 text-gray-100 shadow-2xl backdrop:bg-black/70",
  {
    variants: {
      size: {
        sm: "w-[min(92vw,460px)]",
        md: "w-[min(94vw,520px)]",
        lg: "w-[min(94vw,760px)]",
      },
      // `fixed` sets its height in the compound variant below, only where the dialog is not full
      // screen: a full-screen dialog keeps the viewport height.
      height: {
        content: "",
        fixed: "",
      },
      // The height cap is per variant: `always` must not carry an `sm:` cap, which would win over
      // its `max-h-none` from `sm` up.
      fullScreen: {
        false: "max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)]",
        auto: "max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] max-sm:m-0 max-sm:h-[100dvh] max-sm:max-h-none max-sm:w-screen max-sm:max-w-none max-sm:rounded-none max-sm:border-0 max-sm:pt-[env(safe-area-inset-top)] max-sm:pb-[env(safe-area-inset-bottom)]",
        always:
          "m-0 h-[100dvh] max-h-none w-screen max-w-none rounded-none border-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
      },
    },
    compoundVariants: [
      // The symbol picker's panel height (`SymbolPicker`), under the `fullScreen` height cap; below
      // `sm` the `auto` dialog's `max-sm:h-[100dvh]` wins.
      { height: "fixed", fullScreen: [false, "auto"], class: "h-[40rem]" },
    ],
    defaultVariants: {
      size: "sm",
      height: "content",
      fullScreen: false,
    },
  },
);

const dialogHeaderVariants = cva(
  "flex shrink-0 items-start justify-between gap-4 border-b border-gray-800 px-4 py-3",
  {
    variants: {
      draggable: {
        true: "touch-none cursor-move",
        false: "",
      },
    },
    defaultVariants: {
      draggable: false,
    },
  },
);

export type DialogSize = NonNullable<VariantProps<typeof dialogVariants>["size"]>;

export type DialogHeight = NonNullable<VariantProps<typeof dialogVariants>["height"]>;

/** `alertdialog` marks a dialog that interrupts the user to confirm or acknowledge something. */
export type DialogRole = "dialog" | "alertdialog";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  contentClassName?: string;
  headerLeading?: ReactNode;
  draggable?: boolean;
  size?: DialogSize;
  /**
   * `content` (default): the dialog is as tall as its content. `fixed`: the dialog keeps one
   * height (40rem, within the viewport cap) while its content changes, for example on another tab
   * or a filtered list, so it neither resizes nor moves; the body scrolls inside it. Content that
   * keeps a part in place (a tab row) fills the body with `h-full` and scrolls its own rest. A
   * full-screen dialog keeps the viewport height.
   */
  height?: DialogHeight;
  /** Use a viewport-sized dialog always, only on small screens, or never. */
  fullScreen?: "auto" | "always" | false;
  /** Mount the dialog while closed instead of waiting until it opens. */
  mountOnInit?: boolean;
  role?: DialogRole;
  /**
   * Ids of the elements that describe the dialog, for content rendered in `children`. Defaults
   * to the `description` text.
   */
  ariaDescribedBy?: string;
  /** Element focused when the dialog opens. Defaults to the first focusable element. */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** Focus the element that had focus before the dialog opened again when it closes. */
  restoreFocus?: boolean;
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  actions,
  className,
  contentClassName,
  headerLeading,
  draggable = false,
  size = "sm",
  height = "content",
  fullScreen = false,
  mountOnInit = false,
  role = "dialog",
  ariaDescribedBy,
  initialFocusRef,
  restoreFocus = false,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  /**
   * The dialog renders through a portal, so it inherits no text styles (alignment, wrapping,
   * font) from where it is used. Inside another dialog it portals into that dialog, which keeps
   * it out of the inert page; otherwise into `document.body`.
   */
  const parentContainer = useContext(PortalContainerContext);
  const isClient = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  /** Removes the open dialog from the modal surfaces (`modalSurfaceStore`). */
  const leaveSurfacesRef = useRef<(() => void) | null>(null);
  /** The `<dialog>` element: the kit overlays inside the dialog portal into it. */
  const [portalContainer, setPortalContainer] = useState<HTMLDialogElement | null>(null);
  const attachDialog = useCallback((node: HTMLDialogElement | null) => {
    // Detached (closed without `mountOnInit`, or unmounted): React detaches the ref before it
    // removes the element, so the dialog leaves the modal surfaces while it is still in the
    // document and the assistant layer inside moves out with its focus kept.
    if (node === null) {
      leaveSurfacesRef.current?.();
      leaveSurfacesRef.current = null;
    }
    dialogRef.current = node;
    setPortalContainer(node);
  }, []);
  const dragRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    originX: number;
    originY: number;
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  /** The opened dialog and the element `restoreFocus` returns focus to when it closes. */
  const returnFocusRef = useRef<{ dialog: HTMLDialogElement; target: HTMLElement } | null>(null);
  /** Whether the current pointer press started on the backdrop (the `<dialog>` itself). */
  const backdropPressRef = useRef(false);
  const titleId = useId();
  const descriptionId = useId();

  // `portalContainer` is the mounted `<dialog>`: the effect re-runs once the portal attaches it.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open) {
      if (dialog && !dialog.open) {
        // Saved only when the dialog really opens: a StrictMode effect re-run finds it open
        // already and keeps the element that had focus before `showModal` moved it.
        const previous = document.activeElement;
        returnFocusRef.current =
          restoreFocus && previous instanceof HTMLElement ? { dialog, target: previous } : null;
        dialog.showModal();
        initialFocusRef?.current?.focus();
      }
      // The open modal dialog joins the modal surfaces once; a re-run finds it joined.
      if (dialog?.open && leaveSurfacesRef.current === null) {
        leaveSurfacesRef.current = registerModalSurface({ kind: "dialog", element: dialog });
      }
      return;
    }

    // Leave the modal surfaces before closing (with `mountOnInit` the element stays), so the
    // assistant layer inside moves out first.
    leaveSurfacesRef.current?.();
    leaveSurfacesRef.current = null;
    // Closed: the dialog element is closed here, or (without `mountOnInit`) already removed.
    if (dialog?.open) dialog.close();
    const saved = returnFocusRef.current;
    returnFocusRef.current = null;
    if (saved?.target.isConnected) saved.target.focus();
  }, [open, initialFocusRef, restoreFocus, portalContainer]);

  // Unmounted while open: focus returns once the dialog has left the document and the page is
  // no longer inert. StrictMode's simulated unmount leaves the dialog in place and is skipped.
  useEffect(
    () => () => {
      const saved = returnFocusRef.current;
      if (!saved || saved.dialog.isConnected) return;
      returnFocusRef.current = null;
      if (saved.target.isConnected) saved.target.focus();
    },
    [],
  );

  useEffect(() => {
    if (!draggable) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const clampToViewport = () => {
      const bounds = dialog.getBoundingClientRect();
      const correctionX =
        bounds.left < 0
          ? -bounds.left
          : bounds.right > window.innerWidth
            ? window.innerWidth - bounds.right
            : 0;
      const correctionY =
        bounds.top < 0
          ? -bounds.top
          : bounds.bottom > window.innerHeight
            ? window.innerHeight - bounds.bottom
            : 0;
      if (correctionX === 0 && correctionY === 0) return;
      setOffset((current) => ({
        x: current.x + correctionX,
        y: current.y + correctionY,
      }));
    };

    const observer = new ResizeObserver(clampToViewport);
    observer.observe(dialog);
    window.addEventListener("resize", clampToViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", clampToViewport);
    };
  }, [draggable, open, portalContainer]);

  const onDragStart = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggable || event.button !== 0 || (event.target as HTMLElement).closest("button")) {
      return;
    }
    const bounds = dialogRef.current?.getBoundingClientRect();
    if (!bounds) return;
    dragRef.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      originX: offset.x,
      originY: offset.y,
      minX: offset.x - bounds.left,
      maxX: offset.x + window.innerWidth - bounds.right,
      minY: offset.y - bounds.top,
      maxY: offset.y + window.innerHeight - bounds.bottom,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onDragMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!draggable || !drag || drag.pointerId !== event.pointerId) return;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    setOffset({
      x: clamp(drag.originX + event.clientX - drag.clientX, drag.minX, drag.maxX),
      y: clamp(drag.originY + event.clientY - drag.clientY, drag.minY, drag.maxY),
    });
  };

  const onDragEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (!open && !mountOnInit) return null;
  if (!isClient) return null;

  return createPortal(
    <dialog
      ref={attachDialog}
      role={role === "alertdialog" ? role : undefined}
      aria-labelledby={titleId}
      aria-describedby={ariaDescribedBy ?? (description ? descriptionId : undefined)}
      onCancel={(event) => {
        // A file input inside fires a bubbling `cancel` when its picker is dismissed; only the
        // dialog's own cancel (Escape) closes it.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => onOpenChange(false)}
      onPointerDown={(event) => {
        backdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        // Only a press that starts and ends on the backdrop closes the dialog. A text selection
        // dragged from a field out onto the backdrop also ends with a click on the dialog.
        const pressedBackdrop = backdropPressRef.current;
        backdropPressRef.current = false;
        if (pressedBackdrop && event.target === event.currentTarget) onOpenChange(false);
      }}
      // A drag shifts the insets the `m-auto` box centres in, by the same amount on both sides.
      // A transform would move it the same but make it the containing block of fixed
      // descendants, such as the assistant layer that moves into the open dialog.
      style={{
        display: open ? "flex" : "none",
        ...(draggable
          ? { top: offset.y, bottom: -offset.y, left: offset.x, right: -offset.x }
          : undefined),
      }}
      className={cn(dialogVariants({ size, height, fullScreen }), className)}
    >
      <PortalContainerContext.Provider value={portalContainer}>
        <div
          className={dialogHeaderVariants({ draggable })}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <div className="flex min-w-0 items-start gap-2">
            {headerLeading}
            <div className="min-w-0">
              <h2 id={titleId} className="text-sm font-semibold">
                {title}
              </h2>
              {description ? (
                <p id={descriptionId} className="mt-1 text-xs text-gray-400">
                  {description}
                </p>
              ) : null}
            </div>
          </div>
          <Button
            type="button"
            variant="icon-ghost"
            aria-label="Close dialog"
            onClick={() => onOpenChange(false)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto p-4", contentClassName)}>{children}</div>
        {actions}
      </PortalContainerContext.Provider>
    </dialog>,
    parentContainer ?? document.body,
  );
}

/** `useSyncExternalStore` subscription for a value that never changes after hydration. */
function subscribeToNothing() {
  return () => {};
}
